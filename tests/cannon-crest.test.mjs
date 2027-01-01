import {test} from 'node:test'
import assert from 'node:assert/strict'
import {TANKS, ITEMS, getTank} from '../src/cannon-crest/tanks.mjs'
import {STAGES, getStage} from '../src/cannon-crest/stages.mjs'
import {WORLD_W, WORLD_H, createTerrain} from '../src/cannon-crest/terrain.mjs'
import {createRng, simulateShot} from '../src/cannon-crest/physics.mjs'
import {createMatch, moveActiveTank, adjustAngle, selectWeapon, toggleItem, fireShot, advanceProjectileStep, getTurnPreview, computeBattleScore} from '../src/cannon-crest/rules.mjs'
import {chooseAiAction, solveAiShot, aimError} from '../src/cannon-crest/ai.mjs'
import {aimGuide, powerBands, predictVolley} from '../src/cannon-crest/guide.mjs'
import {loadState, saveState, DEFAULT_STATE} from '../src/cannon-crest/save.mjs'
import {WORDS} from '../src/cannon-crest/words.mjs'

test('tanks & items catalog: 6 tanks with 2 distinct weapons each and 4 items', () => {
  assert.equal(TANKS.length, 6)
  assert.equal(ITEMS.length, 4)
  const ids = new Set()
  const specials = new Set()
  for (const tk of TANKS) {
    assert.ok(!ids.has(tk.id), `duplicate tank ${tk.id}`)
    ids.add(tk.id)
    assert.equal(tk.weapons.length, 2)
    assert.ok(tk.hp >= 800 && tk.hp <= 1200)
    assert.ok(tk.fuel >= 60 && tk.fuel <= 130)
    assert.ok(tk.minAngle >= 0 && tk.maxAngle <= 90 && tk.maxAngle > tk.minAngle)
    assert.ok(tk.baseDelay >= 450 && tk.baseDelay <= 600)
    assert.ok(tk.weapons[1].delayAdd > 0)
    specials.add(tk.weapons[1].kind)
  }
  assert.equal(specials.size, 6, 'every tank has a unique weapon 2 kind')
  assert.deepEqual(ITEMS.map(i => i.id), ['double', 'power', 'teleport', 'repair'])
})

test('stages & 2D pixel terrain: 5 distinct maps with real floating sky bridge & destructible craters', () => {
  assert.equal(STAGES.length, 5)
  for (const st of STAGES) {
    const t = createTerrain(st.id)
    assert.equal(t.width, WORLD_W)
    assert.equal(t.height, WORLD_H)
    // Both spawn points must stand on solid ground
    for (const sx of st.spawns) {
      const gy = t.findSurfaceY(sx)
      assert.ok(gy > 80 && gy < WORLD_H - 40, `${st.id} spawn ${sx} gy=${gy}`)
    }
  }
  // Sky Bridge must have actual empty air underneath its center arch!
  const bridge = createTerrain('sky-bridge')
  const midX = Math.floor(WORLD_W / 2)
  const topY = bridge.findSurfaceY(midX)
  assert.ok(topY > 150 && topY < WORLD_H - 120)
  assert.equal(bridge.isSolid(midX, WORLD_H - 20), false, 'sky bridge has open abyss below')

  // Carving a circle removes pixels and increases surface Y
  const beforeSolid = bridge.isSolid(midX, topY + 8)
  assert.equal(beforeSolid, true)
  bridge.carveCircle(midX, topY + 4, 42)
  assert.equal(bridge.isSolid(midX, topY + 8), false, 'crater must excavate terrain')
})

test('physics: wind bends trajectory horizontally and high-angle flag triggers on high arc', () => {
  const terrain = createTerrain('twin-hills')
  const left = simulateShot({
    terrain, x: 260, y: terrain.findSurfaceY(260) - 18,
    angleDeg: 55, power: 0.72, facing: 1, wind: -20, weapon: getTank('ironclad').weapons[0],
  })
  const right = simulateShot({
    terrain, x: 260, y: terrain.findSurfaceY(260) - 18,
    angleDeg: 55, power: 0.72, facing: 1, wind: 20, weapon: getTank('ironclad').weapons[0],
  })
  assert.ok(right.impactX - left.impactX > 120, `tailwind must push shell much farther (${left.impactX} vs ${right.impactX})`)

  const highShot = simulateShot({
    terrain, x: 260, y: terrain.findSurfaceY(260) - 18,
    angleDeg: 72, power: 0.75, facing: 1, wind: 0, weapon: getTank('bowshot').weapons[0],
  })
  assert.equal(highShot.highAngle, true)
  assert.ok(highShot.airTime > 2.0)
})

test('special weapons: cluster3 splits into 3, bounce3 rebounds once then splits, skydrop plunges vertically', () => {
  const terrain = createTerrain('twin-hills')
  // Cluster 3 (Striker W2)
  const m1 = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: 'striker', enemyTankId: 'ironclad', seed: 101 })
  selectWeapon(m1, 1)
  adjustAngle(m1, 60 - m1.tanks[0].angle)
  fireShot(m1, 0.7)
  let maxActive = 0
  for (let i = 0; i < 600 && m1.phase === 'flight'; i++) {
    advanceProjectileStep(m1)
    if (m1.projectiles.length > maxActive) maxActive = m1.projectiles.length
  }
  assert.ok(maxActive >= 3, `cluster3 must split into 3 warheads, saw ${maxActive}`)

  // Bounce 3 (Bowshot W2)
  const m2 = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: 'bowshot', enemyTankId: 'ironclad', seed: 102 })
  selectWeapon(m2, 1)
  adjustAngle(m2, 48 - m2.tanks[0].angle)
  fireShot(m2, 0.55)
  let sawBounce = false
  let maxB = 0
  for (let i = 0; i < 700 && m2.phase === 'flight'; i++) {
    advanceProjectileStep(m2)
    if (m2.projectiles.some(p => p.bounces > 0)) sawBounce = true
    if (m2.projectiles.length > maxB) maxB = m2.projectiles.length
  }
  assert.equal(sawBounce, true, 'bounce3 must bounce at least once')
  assert.ok(maxB >= 3, `bounce3 must split into 3 after bouncing, saw ${maxB}`)

  // Sky Drop (Zephyr W2)
  const m3 = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: 'zephyr', enemyTankId: 'ironclad', seed: 103 })
  selectWeapon(m3, 1)
  adjustAngle(m3, 62 - m3.tanks[0].angle)
  fireShot(m3, 0.65)
  let sawDrop = false
  for (let i = 0; i < 600 && m3.phase === 'flight'; i++) {
    advanceProjectileStep(m3)
    if (m3.projectiles.some(p => p.dropped && Math.abs(p.vx) < 25 && p.vy > 320)) sawDrop = true
  }
  assert.equal(sawDrop, true, 'skydrop must stall and plunge vertically')
})

test('delay turn system: lighter action enables reverse turn (double turn) and preview matches', () => {
  const m = createMatch({ mode: 'versus', stageId: 'twin-hills', playerTankId: 'arcbolt', enemyTankId: 'ironclad', seed: 7 })
  assert.equal(m.activeIndex, 0)
  // Player fires quick W1 (low delay 470)
  fireShot(m, 0.25)
  while (m.phase === 'flight' || m.phase === 'impact') advanceProjectileStep(m)
  // Now enemy (delay 0) acts, arms double + power + W2 (massive delay!)
  assert.equal(m.activeIndex, 1)
  selectWeapon(m, 1)
  toggleItem(m, 'double')
  toggleItem(m, 'power')
  fireShot(m, 0.25)
  while (m.phase === 'flight' || m.phase === 'impact') advanceProjectileStep(m)
  // Enemy now has huge delay (>1100), player has 470 -> player gets consecutive turns!
  assert.equal(m.activeIndex, 0)
  const preview = getTurnPreview(m, 3)
  assert.equal(preview[0].tankIndex, 0)
  assert.equal(preview[1].tankIndex, 0, 'player should be previewed for reverse/double turn')
  fireShot(m, 0.25)
  while (m.phase === 'flight' || m.phase === 'impact') advanceProjectileStep(m)
  assert.equal(m.activeIndex, 0, 'player must actually receive consecutive double turn')
  assert.equal(m.lastTurnWasDouble, true)
})

test('items: repair heals immediately, teleport moves tank, double+power stack and each is single-use', () => {
  const m = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: 'ironclad', enemyTankId: 'striker', seed: 42 })
  const p = m.tanks[0]
  p.hp = 500
  const okRepair = toggleItem(m, 'repair')
  assert.equal(okRepair, true)
  assert.equal(p.hp, 750, 'repair heals 25% of 1000 maxHp')
  assert.equal(p.items.repair, false)
  assert.equal(toggleItem(m, 'repair'), false, 'cannot reuse spent item')

  // Double + Power can stack, then Teleport cancels them
  assert.equal(toggleItem(m, 'double'), true)
  assert.equal(toggleItem(m, 'power'), true)
  assert.equal(m.armed.double, true)
  assert.equal(m.armed.power, true)
  assert.equal(toggleItem(m, 'teleport'), true)
  assert.equal(m.armed.teleport, true)
  assert.equal(m.armed.double, false)
  assert.equal(m.armed.power, false)

  const startX = p.x
  adjustAngle(m, 50 - p.angle)
  fireShot(m, 0.45)
  while (m.phase === 'flight' || m.phase === 'impact') advanceProjectileStep(m)
  assert.ok(Math.abs(p.x - startX) > 120, `teleport must relocate tank (${startX} -> ${p.x})`)
  assert.equal(p.items.teleport, false)
})

test('bungee KO: excavating floating bridge beneath tank causes fall into abyss and instant KO', () => {
  const m = createMatch({ mode: 'versus', stageId: 'sky-bridge', playerTankId: 'ironclad', enemyTankId: 'striker', seed: 12 })
  const enemy = m.tanks[1]
  // Position enemy over thin center arch of Sky Bridge and blow out a wide crater right underneath
  enemy.x = Math.floor(WORLD_W * 0.5)
  enemy.y = m.terrain.findSurfaceY(enemy.x)
  m.terrain.carveCircle(enemy.x, enemy.y + 10, 95)
  // Trigger physics settle via a tiny shot away from enemy
  fireShot(m, 0.05)
  for (let i = 0; i < 900 && m.phase !== 'ended'; i++) advanceProjectileStep(m)
  assert.equal(m.phase, 'ended')
  assert.equal(m.winnerIndex, 0)
  assert.equal(enemy.alive, false)
  assert.equal(enemy.bungeed, true)
})

test('movement, angle limits, and previous shot power memory', () => {
  const m = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: 'ironclad', enemyTankId: 'striker', seed: 5 })
  const p = m.tanks[0]
  const x0 = p.x
  moveActiveTank(m, 1, 20)
  assert.ok(p.x > x0)
  assert.ok(p.fuel < p.maxFuel)
  adjustAngle(m, 999)
  assert.equal(p.angle, p.spec.maxAngle)
  adjustAngle(m, -999)
  assert.equal(p.angle, p.spec.minAngle)
  fireShot(m, 0.63)
  assert.ok(Math.abs(p.lastPower - 0.63) < 0.001)
})

test('AI solver produces valid accurate shots across all 5 stages and tanks', () => {
  for (const st of STAGES) {
    const m = createMatch({ mode: 'campaign', stageId: st.id, playerTankId: 'ironclad', seed: 88 })
    // Make it enemy turn
    m.activeIndex = 1
    m.tanks[1].fuel = m.tanks[1].maxFuel
    const action = chooseAiAction(m, st.aiLevel, createRng(777))
    assert.ok(action.power >= 0.12 && action.power <= 1.0)
    assert.ok(action.angle >= m.tanks[1].spec.minAngle && action.angle <= m.tanks[1].spec.maxAngle)
    assert.ok(action.weaponIndex === 0 || action.weaponIndex === 1)
  }
})

test('save & restore handles blocked or corrupted storage gracefully', () => {
  const broken = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  const loaded = loadState(broken)
  assert.deepEqual(loaded, DEFAULT_STATE)
  assert.equal(saveState(broken, loaded), false)

  const mem = new Map([['seori:cannon-crest:v1', '{bad json']])
  const store = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }
  assert.deepEqual(loadState(store), DEFAULT_STATE)

  const custom = { ...DEFAULT_STATE, bestCampaignScore: 4200, clearedStages: ['twin-hills', 'sky-bridge'], sound: false }
  assert.equal(saveState(store, custom), true)
  const again = loadState(store)
  assert.equal(again.bestCampaignScore, 4200)
  assert.deepEqual(again.clearedStages, ['twin-hills', 'sky-bridge'])
  assert.equal(again.sound, false)

  // Invalid stage/tank ids in corrupted storage are filtered out cleanly
  const dirty = new Map([['seori:cannon-crest:v1', JSON.stringify({
    selectedTank: 'fake-tank',
    clearedStages: ['x', 'twin-hills', 'y', 'twin-hills'],
    bestStageScores: { bogus: 9999, 'sky-bridge': 1500 },
  })]])
  const cleaned = loadState({ getItem: k => dirty.get(k) ?? null, setItem() {} })
  assert.equal(cleaned.selectedTank, 'ironclad')
  assert.deepEqual(cleaned.clearedStages, ['twin-hills'])
  assert.deepEqual(cleaned.bestStageScores, { 'sky-bridge': 1500 })
})

test('words dictionary: every entry has both Korean and English strings with no empty values', () => {
  for (const [k, v] of Object.entries(WORDS)) {
    assert.ok(typeof v.ko === 'string' && v.ko.length > 0, `missing ko for ${k}`)
    assert.ok(typeof v.en === 'string' && v.en.length > 0, `missing en for ${k}`)
    assert.doesNotMatch(v.en, /[가-힣]/, `hangul leaked into en for ${k}`)
  }
})

test('balance simulation: all 6 tanks complete full AI-vs-AI battles cleanly without hanging', () => {
  for (let i = 0; i < TANKS.length; i++) {
    const tk = TANKS[i]
    const st = STAGES[i % STAGES.length]
    const m = createMatch({ mode: 'skirmish', stageId: st.id, playerTankId: tk.id, enemyTankId: st.enemyTankId, seed: 500 + i })
    const rng = createRng(900 + i)
    let turns = 0
    while (m.phase !== 'ended' && turns < 30) {
      const act = chooseAiAction(m, 3, rng)
      const active = m.tanks[m.activeIndex]
      active.facing = act.facing
      selectWeapon(m, act.weaponIndex)
      adjustAngle(m, act.angle - active.angle)
      for (const it of act.items) toggleItem(m, it)
      fireShot(m, act.power)
      for (let s = 0; s < 1200 && (m.phase === 'flight' || m.phase === 'impact'); s++) {
        advanceProjectileStep(m)
      }
      turns++
    }
    assert.equal(m.phase, 'ended', `${tk.id} on ${st.id} must resolve within 30 turns (ended at turn ${turns}, hp ${m.tanks[0].hp}/${m.tanks[1].hp})`)
    assert.ok(m.winnerIndex === 0 || m.winnerIndex === 1)
  }
})

test('review R1 fixes: walking off ledges settles by gravity or bungees, champion HP is 1300, P2 score works, blocked localStorage getter is safe', () => {
  // C3a: walking off upper platform on tempest-crown settles smoothly onto lower platform during aim phase
  const mPlat = createMatch({ mode: 'skirmish', stageId: 'tempest-crown', playerTankId: 'arcbolt', seed: 11 })
  const t0 = mPlat.tanks[0]
  t0.x = 924
  t0.y = mPlat.terrain.findSurfaceY(924, 260)
  t0.fuel = 100
  for (let i = 0; i < 12 && !t0.falling; i++) moveActiveTank(mPlat, 1, 2)
  assert.equal(t0.falling, true, 'walking past upper ledge must trigger falling')
  assert.equal(fireShot(mPlat, 0.5), false, 'cannot fire mid-fall')
  for (let s = 0; s < 180 && t0.falling; s++) advanceProjectileStep(mPlat)
  assert.equal(t0.falling, false, 'tank must settle onto lower platform')
  assert.equal(mPlat.events.some(e => e.type === 'landed'), true, 'landing must emit landed event to unlock HUD')
  assert.equal(mPlat.terrain.isSolid(t0.x, t0.y + 1), true, 'tank must stand on solid ground after settling')

  // C3b: walking off spire into abyss on needle-canyon results in bungee KO during aim phase
  const mAbyss = createMatch({ mode: 'skirmish', stageId: 'needle-canyon', playerTankId: 'arcbolt', seed: 12 })
  const tA = mAbyss.tanks[0]
  tA.x = 352
  tA.y = mAbyss.terrain.findSurfaceY(352)
  tA.fuel = 100
  for (let i = 0; i < 20 && !tA.falling; i++) moveActiveTank(mAbyss, 1, 2)
  assert.equal(tA.falling, true)
  for (let s = 0; s < 300 && mAbyss.phase !== 'ended'; s++) advanceProjectileStep(mAbyss)
  assert.equal(mAbyss.phase, 'ended')
  assert.equal(tA.bungeed, true)
  assert.equal(mAbyss.winnerIndex, 1)
  // M4: P2 score should reflect P2 win & bungee kill
  assert.ok(computeBattleScore(mAbyss, 1) >= 1000)

  // m6: Stage 5 Champion spawns with exact 1300 HP
  const mChamp = createMatch({ mode: 'campaign', stageId: 'tempest-crown', playerTankId: 'ironclad', seed: 13 })
  assert.equal(mChamp.tanks[1].maxHp, 1300)
  assert.equal(mChamp.tanks[1].hp, 1300)

  // C2: throwing globalThis.localStorage getter does not crash loadState/saveState
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('SecurityError: blocked') },
  })
  try {
    assert.deepEqual(loadState(), DEFAULT_STATE)
    assert.equal(saveState(undefined, DEFAULT_STATE), false)
  } finally {
    if (desc) Object.defineProperty(globalThis, 'localStorage', desc)
    else delete globalThis.localStorage
  }
})



// Copies a match without rebuilding its terrain (building one takes longer than a whole shot).
const pristine = new WeakMap()
function fork(base) {
  if (!pristine.has(base)) pristine.set(base, base.terrain.mask.slice())
  base.terrain.mask.set(pristine.get(base))
  return {
    ...base,
    tanks: base.tanks.map(t => ({ ...t, items: { ...t.items } })),
    stats: structuredClone(base.stats),
    armed: { ...base.armed },
    projectiles: [], pendingShots: [], explosions: [], callouts: [], events: [],
  }
}

test('wind drifts: each turn moves at most 2 and keeps its course instead of jumping across the range', () => {
  for (const st of STAGES) {
    let turns = 0, turned = 0, low = Infinity, high = -Infinity
    for (let seed = 1; seed <= 30; seed++) {
      const m = createMatch({ mode: 'versus', stageId: st.id, seed })
      let prev = m.wind, lastDir = 0
      for (let t = 0; t < 40; t++) {
        // Skip the shot and hand the turn over, so only the wind changes
        m.phase = 'impact'
        m.impactTimer = 1
        advanceProjectileStep(m)
        const step = m.wind - prev
        assert.ok(Number.isInteger(m.wind) && Math.abs(m.wind) <= st.windMax, `${st.id} wind ${m.wind}`)
        assert.ok(Math.abs(step) <= 2, `${st.id} wind jumped ${prev} -> ${m.wind}`)
        const dir = Math.sign(step)
        if (dir && lastDir && dir !== lastDir) turned++
        if (dir) lastDir = dir
        low = Math.min(low, m.wind); high = Math.max(high, m.wind)
        prev = m.wind
        turns++
      }
    }
    assert.ok(turned / turns < 0.25, `${st.id} wind keeps reversing (${turned}/${turns})`)
    assert.ok(low < 0 && high > 0, `${st.id} wind must still visit both sides (${low}..${high})`)
  }
})

test('every tank can still reach the rival from its spawn in the strongest headwind', () => {
  for (const st of STAGES) for (const tk of TANKS) {
    const m = createMatch({ mode: 'versus', stageId: st.id, playerTankId: tk.id, seed: 3 })
    m.wind = -st.windMax
    let reached = false
    for (let a = tk.minAngle; a <= tk.maxAngle && !reached; a += 3) {
      m.tanks[0].angle = a
      reached = powerBands(m).length > 0
    }
    assert.ok(reached, `${tk.id} cannot reach on ${st.id} at wind ${m.wind}`)
  }
})

test('aim guide: predicted impact matches the real shell for all 12 weapons', () => {
  const rng = createRng(4321)
  for (const tk of TANKS) for (const weaponIndex of [0, 1]) {
    let close = 0, total = 0
    for (let i = 0; i < 24; i++) {
      const m = createMatch({ mode: 'versus', stageId: STAGES[i % STAGES.length].id, playerTankId: tk.id, seed: 60 + i })
      m.wind = Math.round((rng() * 2 - 1) * m.stage.windMax)
      selectWeapon(m, weaponIndex)
      adjustAngle(m, Math.round(tk.minAngle + rng() * (tk.maxAngle - tk.minAngle)) - m.tanks[0].angle)
      const power = 0.3 + rng() * 0.6
      const shot = predictVolley(m, power)
      fireShot(m, power)
      const blasts = []
      for (let s = 0; s < 900 && m.phase === 'flight'; s++) {
        advanceProjectileStep(m)
        for (const ev of m.events.splice(0)) if (ev.type === 'explode') blasts.push(ev)
      }
      total++
      const main = shot.impacts[0]
      if (!main || main.out) { if (blasts.length < 3) close++; continue }
      if (blasts.some(b => Math.hypot(b.x - main.x, b.y - main.y) <= 10)) close++
    }
    assert.ok(close / total >= 0.9, `${tk.id} weapon ${weaponIndex + 1}: ${close}/${total} predictions close`)
  }
})

test('aim guide: firing inside a marked power band damages the rival, well outside it does not', () => {
  let inside = 0, insideHits = 0, outside = 0, outsideHits = 0
  for (const st of STAGES) for (const tk of TANKS) {
    const base = createMatch({ mode: 'versus', stageId: st.id, playerTankId: tk.id, seed: 9 })
    for (const [weaponIndex, angle] of [[0, 40], [0, 52], [0, 64], [1, 40], [1, 52], [1, 64]]) {
      const setup = () => {
        const m = fork(base)
        selectWeapon(m, weaponIndex)
        adjustAngle(m, angle - m.tanks[0].angle)
        return m
      }
      const bands = powerBands(setup())
      const fire = power => {
        const m = setup()
        fireShot(m, power)
        for (let s = 0; s < 900 && m.phase === 'flight'; s++) advanceProjectileStep(m)
        return m.stats.damageDealt[0] > 0
      }
      for (const b of bands) {
        assert.ok(b.from >= 0.06 && b.to <= 1 && b.to > b.from, JSON.stringify(b))
        inside++
        if (fire((b.from + b.to) / 2)) insideHits++
      }
      for (const power of [0.15, 0.95]) {
        if (bands.some(b => power > b.from - 0.06 && power < b.to + 0.06)) continue
        outside++
        if (fire(power)) outsideHits++
      }
    }
  }
  assert.ok(inside > 100, `too few bands to judge: ${inside}`)
  assert.ok(insideHits / inside >= 0.93, `band centre hit ${insideHits}/${inside}`)
  assert.ok(outsideHits / outside <= 0.03, `outside hit ${outsideHits}/${outside}`)
})

test('aim guide: shows the landing zone while charging, falls back when out of reach, and has no band for warp shots', () => {
  const m = createMatch({ mode: 'versus', stageId: 'twin-hills', playerTankId: 'ironclad', seed: 2 })
  m.wind = 0
  const idle = aimGuide(m, 0)
  assert.ok(idle.bands.length >= 1)
  assert.equal(idle.onTarget, true, 'idle guide previews the shot that reaches the rival')
  assert.ok(Math.abs(idle.zones[0].x - m.tanks[1].x) < 90)
  const weak = aimGuide(m, 0.2)
  assert.equal(weak.onTarget, false)
  assert.ok(weak.zones[0].x < idle.zones[0].x - 300, 'less power lands much shorter')
  assert.ok(weak.points.length > 4)

  m.tanks[0].angle = m.tanks[0].spec.minAngle
  m.wind = -25
  const blocked = aimGuide(m, 0)
  assert.deepEqual(blocked.bands, [])
  assert.equal(blocked.onTarget, false)

  m.wind = 0
  m.tanks[0].angle = 48
  toggleItem(m, 'teleport')
  const warp = aimGuide(m, 0.5)
  assert.deepEqual(warp.bands, [], 'a warp beacon never damages, so no power is recommended')
  assert.equal(warp.zones.length, 1)
  assert.equal(warp.onTarget, false)

  // Split shots show every warhead, and the one that reaches the rival is labelled first
  const split = createMatch({ mode: 'versus', stageId: 'twin-hills', playerTankId: 'striker', seed: 2 })
  split.wind = 0
  selectWeapon(split, 1)
  const volley = aimGuide(split, 0)
  assert.equal(volley.zones.length, 3)
  assert.equal(volley.zones[0].hit, true)
})

test('AI skill: rookies miss often, veterans stay sharp, and the opening shot is the least accurate', () => {
  const duels = TANKS.map((tk, i) => {
    const m = createMatch({ mode: 'skirmish', stageId: 'twin-hills', playerTankId: TANKS[(i + 2) % 6].id, enemyTankId: tk.id, seed: 300 + i })
    m.activeIndex = 1
    return m
  })
  const rate = (level, shotsFired) => {
    const rng = createRng(7000)
    let hits = 0, total = 0
    for (const m of duels) {
      const plan = solveAiShot(m, level)
      const ai = m.tanks[1]
      ai.weaponIndex = plan.weaponIndex
      ai.facing = plan.facing
      for (let i = 0; i < 60; i++) {
        const err = aimError(level, shotsFired, rng)
        ai.angle = Math.max(ai.spec.minAngle, Math.min(ai.spec.maxAngle, Math.round(plan.angle + err.angle)))
        const { impacts } = predictVolley(m, Math.max(0.12, Math.min(1, plan.power + err.power)))
        const range = ai.spec.weapons[ai.weaponIndex].radius + 20
        if (impacts.some(p => !p.out && Math.hypot(p.x - m.tanks[0].x, p.y - m.tanks[0].y + 16) <= range)) hits++
        total++
      }
    }
    return hits / total
  }
  const settled = [1, 2, 3, 4].map(level => rate(level, 5))
  const opening = [1, 2, 3, 4].map(level => rate(level, 0))
  const seen = `settled ${settled.map(x => x.toFixed(2))} opening ${opening.map(x => x.toFixed(2))}`
  assert.ok(settled[0] >= 0.3 && settled[0] <= 0.5, `rookie accuracy out of range: ${seen}`)
  assert.ok(settled[3] >= 0.65, `champion too weak: ${seen}`)
  for (let i = 0; i < 3; i++) assert.ok(settled[i + 1] > settled[i] + 0.05, `levels must be distinct: ${seen}`)
  for (let i = 0; i < 4; i++) assert.ok(opening[i] < settled[i] - 0.05, `opening shot must be a ranging shot: ${seen}`)
})
