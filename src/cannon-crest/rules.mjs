// Pure deterministic match state machine: delay turn order, movement, items, weapons, craters, bungee KO.
import {TANKS, ITEM_MAP, getTank} from './tanks.mjs'
import {getStage, STAGES} from './stages.mjs'
import {WORLD_W, WORLD_H, createTerrain} from './terrain.mjs'
import {
  GRAVITY, WIND_ACCEL, FIXED_DT, MAX_FLIGHT_SECONDS,
  HIGH_ANGLE_DEG, HIGH_ANGLE_AIR_SEC,
  createRng, launchVector, estimateTerrainNormal,
} from './physics.mjs'

export const TURN_IMPACT_HOLD_STEPS = 42 // ~0.7s visual beat after impact settles

function makeTankActor(spec, x, terrain, teamIndex, facing, hpScale = 1, champion = false, exactHp = null) {
  const y = terrain.findSurfaceY(x)
  const slope = terrain.getSlopeAngle(x, y)
  const maxHp = exactHp ?? Math.round(spec.hp * hpScale)
  return {
    id: `${teamIndex}-${spec.id}`,
    teamIndex,
    spec,
    champion,
    x,
    y,
    vx: 0,
    vy: 0,
    slope,
    facing,
    angle: Math.max(spec.minAngle, Math.min(spec.maxAngle, 48)),
    weaponIndex: 0,
    hp: maxHp,
    maxHp,
    fuel: spec.fuel,
    maxFuel: spec.fuel,
    delay: teamIndex === 0 ? 0 : 10, // Player acts first cleanly at turn 1
    alive: true,
    bungeed: false,
    falling: false,
    recoil: 0,
    lastPower: null,
    lastAngle: null,
    items: { double: true, power: true, teleport: true, repair: true },
  }
}

// The wind heads for a target strength by 1..2 per turn and picks a new target on arrival,
// so a breeze builds up, fades, and turns over several turns.
const rollWind = (max, rng) => Math.round((rng() * 2 - 1) * max)

function driftWind(match) {
  const { stage, rng } = match
  if (match.wind === match.windTarget) match.windTarget = rollWind(stage.windMax, rng)
  const gap = match.windTarget - match.wind
  const step = rng() * stage.windMax < 8 ? 1 : 2
  match.wind += Math.sign(gap) * Math.min(Math.abs(gap), step)
}

export function createMatch({
  mode = 'campaign',
  stageId = 'twin-hills',
  playerTankId = 'ironclad',
  enemyTankId = null,
  aiLevel = null,
  seed = 12345,
} = {}) {
  const stage = getStage(stageId)
  const terrain = createTerrain(stage.id)
  const rng = createRng(seed)
  const pSpec = getTank(playerTankId)
  const eSpec = getTank(enemyTankId || stage.enemyTankId)
  const hpScale = mode === 'campaign' ? stage.enemyHpScale : 1.0
  const isChamp = mode === 'campaign' && Boolean(stage.champion)

  const p0 = makeTankActor(pSpec, stage.spawns[0], terrain, 0, 1, 1.0, false)
  const p1 = makeTankActor(eSpec, stage.spawns[1], terrain, 1, -1, hpScale, isChamp, mode === 'campaign' ? (stage.enemyHp ?? null) : null)

  const match = {
    mode, // 'campaign' | 'skirmish' | 'versus'
    stage,
    stageIndex: stage.index,
    aiLevel: aiLevel ?? stage.aiLevel,
    seed,
    rng,
    terrain,
    tanks: [p0, p1],
    activeIndex: 0,
    turnNumber: 1,
    wind: rollWind(stage.windMax * 0.6, rng),
    windTarget: rollWind(stage.windMax, rng),
    phase: 'aim', // 'aim' | 'flight' | 'impact' | 'ended'
    projectiles: [],
    pendingShots: [],
    explosions: [],
    callouts: [],
    events: [],
    armed: { double: false, power: false, teleport: false },
    turnDelaySpent: 0,
    lastTurnWasDouble: false,
    impactTimer: 0,
    winnerIndex: null,
    endReason: null, // 'hp' | 'bungee' | 'draw'
    cameraFocus: { x: p0.x, y: p0.y - 30 },
    stats: {
      shotsFired: [0, 0],
      shotsHit: [0, 0],
      directHits: [0, 0],
      highAngleHits: [0, 0],
      bungeeKills: [0, 0],
      damageDealt: [0, 0],
    },
    shotHadHit: false,
    firstActionTaken: false,
  }
  return match
}

export function getActiveTank(match) {
  return match.tanks[match.activeIndex]
}

export function getTurnPreview(match, count = 4) {
  const active = getActiveTank(match)
  const wpn = active.spec.weapons[active.weaponIndex]
  const estAction = estimateShotDelay(match, active, wpn)
  const simDelays = match.tanks.map(t => (t.alive ? t.delay : Infinity))
  const list = []
  // Current turn is index 0
  list.push({ tankIndex: match.activeIndex, delta: 0, isCurrent: true })
  simDelays[match.activeIndex] += estAction
  for (let i = 1; i < count; i++) {
    let best = 0
    if (simDelays[1] < simDelays[0]) best = 1
    const baseMin = Math.min(simDelays[0], simDelays[1])
    list.push({
      tankIndex: best,
      delta: Math.max(0, Math.round(simDelays[best] - baseMin)),
      isCurrent: false,
    })
    const tk = match.tanks[best]
    simDelays[best] += tk.spec.baseDelay
  }
  return list
}

export function estimateShotDelay(match, tank, weapon) {
  let d = tank.spec.baseDelay + (weapon?.delayAdd ?? 0) + match.turnDelaySpent
  if (match.armed.double) d += ITEM_MAP.double.delayAdd
  if (match.armed.power) d += ITEM_MAP.power.delayAdd
  if (match.armed.teleport) d += ITEM_MAP.teleport.delayAdd
  return d
}

export function canReverseTurn(match) {
  const preview = getTurnPreview(match, 2)
  return preview.length >= 2 && preview[0].tankIndex === preview[1].tankIndex
}

export function moveActiveTank(match, dir, distance = 4) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  if (!tank.alive || tank.falling || tank.fuel <= 0 || dir === 0) return false
  const stepDir = dir > 0 ? 1 : -1
  tank.facing = stepDir
  match.firstActionTaken = true

  let moved = 0
  const steps = Math.max(1, Math.round(Math.abs(distance)))
  for (let i = 0; i < steps; i++) {
    if (tank.fuel <= 0 || tank.falling) break
    const nx = tank.x + stepDir * 1.4
    if (nx < 24 || nx > WORLD_W - 24) break
    const gy = match.terrain.findGroundNear(nx, tank.y, 14)
    if (gy === null) break // wall too steep
    tank.x = nx
    tank.fuel = Math.max(0, tank.fuel - 1.4)
    match.turnDelaySpent += 1.1
    moved++

    if (gy <= tank.y + 8) {
      tank.y = gy
      tank.slope = match.terrain.getSlopeAngle(tank.x, tank.y)
    } else {
      // Stepped off a cliff, ledge, or crater lip — hand off immediately to real falling gravity!
      tank.falling = true
      tank.vx = stepDir * 24
      tank.vy = Math.max(tank.vy, 20)
      break
    }
  }
  match.cameraFocus = { x: tank.x, y: tank.y - 30 }
  return moved > 0
}

export function setTankFacing(match, dir) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  const f = dir >= 0 ? 1 : -1
  if (tank.facing === f) return false
  tank.facing = f
  match.firstActionTaken = true
  return true
}

export function adjustAngle(match, deltaDeg) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  const next = Math.max(tank.spec.minAngle, Math.min(tank.spec.maxAngle, Math.round(tank.angle + deltaDeg)))
  match.firstActionTaken = true
  if (next === tank.angle) return false
  tank.angle = next
  return true
}

export function setAngle(match, deg) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  const next = Math.max(tank.spec.minAngle, Math.min(tank.spec.maxAngle, Math.round(deg)))
  match.firstActionTaken = true
  tank.angle = next
  return true
}

export function selectWeapon(match, index) {
  if (match.phase !== 'aim') return false
  if (index !== 0 && index !== 1) return false
  const tank = getActiveTank(match)
  tank.weaponIndex = index
  match.firstActionTaken = true
  return true
}

export function toggleItem(match, itemId) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  if (!tank.items[itemId]) return false
  match.firstActionTaken = true

  if (itemId === 'repair') {
    if (tank.hp >= tank.maxHp) return false
    const heal = Math.round(tank.maxHp * 0.25)
    tank.hp = Math.min(tank.maxHp, tank.hp + heal)
    tank.items.repair = false
    match.turnDelaySpent += ITEM_MAP.repair.delayAdd
    match.callouts.push({ kind: 'repair', x: tank.x, y: tank.y - 104, value: `+${heal}`, life: 1.4 })
    match.events.push({ type: 'repair', tankIndex: tank.teamIndex, amount: heal })
    return true
  }

  if (itemId === 'teleport') {
    const next = !match.armed.teleport
    match.armed.teleport = next
    if (next) {
      match.armed.double = false
      match.armed.power = false
    }
    return true
  }

  if (itemId === 'double' || itemId === 'power') {
    const next = !match.armed[itemId]
    match.armed[itemId] = next
    if (next) match.armed.teleport = false
    return true
  }

  return false
}

export function passTurn(match) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  match.firstActionTaken = true
  const passDelay = Math.round(tank.spec.baseDelay * 0.52 + match.turnDelaySpent)
  tank.delay += passDelay
  match.armed = { double: false, power: false, teleport: false }
  match.turnDelaySpent = 0
  advanceTurn(match)
  return true
}

function makeProjectile(match, tank, power, weapon, opts = {}) {
  const angleOffset = opts.angleOffset ?? 0
  const effAngle = tank.angle + angleOffset
  const v = launchVector(tank, effAngle, power, weapon)
  const powerBoost = opts.powerBoost ? 1.35 : 1.0
  return {
    ownerIndex: tank.teamIndex,
    x: v.x,
    y: v.y,
    vx: v.vx,
    vy: v.vy,
    launchDeg: tank.angle,
    airTime: 0,
    weapon,
    powerBoost,
    isTeleport: Boolean(opts.isTeleport),
    splitDone: false,
    dropped: false,
    bounces: 0,
    pierceSteps: weapon.kind === 'pierce' && !opts.isTeleport ? 2 : 0,
    trail: [{ x: v.x, y: v.y }],
    alive: true,
    isSub: false,
  }
}

export function fireShot(match, power) {
  if (match.phase !== 'aim') return false
  const tank = getActiveTank(match)
  if (!tank.alive || tank.falling) return false
  const clampedPower = Math.max(0.08, Math.min(1.0, power))
  const isTeleport = match.armed.teleport
  const isDouble = match.armed.double && !isTeleport
  const isPower = match.armed.power && !isTeleport
  const weapon = tank.spec.weapons[tank.weaponIndex]

  match.firstActionTaken = true
  tank.lastPower = clampedPower
  tank.lastAngle = tank.angle
  tank.recoil = 1.0

  // Consume armed single-use items & accumulate turn delay
  let totalDelay = tank.spec.baseDelay + (isTeleport ? 0 : weapon.delayAdd) + Math.round(match.turnDelaySpent)
  if (isTeleport) {
    tank.items.teleport = false
    totalDelay += ITEM_MAP.teleport.delayAdd
  }
  if (isDouble) {
    tank.items.double = false
    totalDelay += ITEM_MAP.double.delayAdd
  }
  if (isPower) {
    tank.items.power = false
    totalDelay += ITEM_MAP.power.delayAdd
  }
  tank.delay += totalDelay

  match.armed = { double: false, power: false, teleport: false }
  match.turnDelaySpent = 0
  match.shotHadHit = false
  match.projectiles = []
  match.pendingShots = []

  const first = makeProjectile(match, tank, clampedPower, weapon, {
    powerBoost: isPower,
    isTeleport,
  })
  match.projectiles.push(first)
  if (isDouble) {
    match.pendingShots.push({
      delaySteps: 14,
      tankIndex: tank.teamIndex,
      power: clampedPower,
      weapon,
      powerBoost: isPower,
      angleOffset: 1.5,
    })
  }
  if (!isTeleport) match.stats.shotsFired[tank.teamIndex]++

  match.events.push({
    type: 'fire',
    tankIndex: tank.teamIndex,
    weaponId: isTeleport ? 'teleport' : weapon.id,
    kind: isTeleport ? 'teleport' : weapon.kind,
    power: clampedPower,
    angle: tank.angle,
  })
  match.phase = 'flight'
  match.cameraFocus = { x: first.x, y: first.y }
  return true
}

function applyExplosion(match, proj, ix, iy) {
  const wpn = proj.weapon
  if (proj.isTeleport) {
    const owner = match.tanks[proj.ownerIndex]
    const tx = Math.max(36, Math.min(WORLD_W - 36, ix))
    let ty = match.terrain.findGroundNear(tx, Math.max(10, iy - 10), 40)
    if (ty === null) ty = match.terrain.findSurfaceY(tx)
    owner.x = tx
    owner.y = Math.min(WORLD_H - 12, ty)
    owner.slope = match.terrain.getSlopeAngle(owner.x, owner.y)
    owner.falling = false
    match.explosions.push({ x: owner.x, y: owner.y - 16, r: 44, kind: 'teleport', age: 0, maxAge: 0.55 })
    match.callouts.push({ kind: 'warp', x: owner.x, y: owner.y - 104, life: 1.3 })
    match.events.push({ type: 'teleport', tankIndex: owner.teamIndex, x: owner.x, y: owner.y })
    return
  }

  const boost = proj.powerBoost ?? 1.0
  const craterR = Math.round(wpn.crater * boost)
  const blastR = Math.round(wpn.radius * boost)
  match.terrain.carveCircle(ix, iy, craterR)

  const highAngle = proj.launchDeg >= HIGH_ANGLE_DEG || proj.airTime >= HIGH_ANGLE_AIR_SEC
  const highMult = highAngle ? (1.15 + (wpn.highBonusExtra ?? 0)) : 1.0

  match.explosions.push({
    x: ix,
    y: iy,
    r: blastR,
    craterR,
    kind: wpn.kind,
    color: wpn.trail || '#ff9f43',
    age: 0,
    maxAge: wpn.kind === 'quake' ? 0.65 : 0.48,
  })
  match.events.push({ type: 'explode', x: ix, y: iy, r: blastR, kind: wpn.kind })

  for (const tank of match.tanks) {
    if (!tank.alive) continue
    const cx = tank.x
    const cy = tank.y - 16
    const dist = Math.hypot(cx - ix, cy - iy)
    const hitRange = blastR + 20
    if (dist <= hitRange) {
      const falloff = dist <= 16 ? 1.0 : Math.max(0.24, 1 - ((dist - 16) / (hitRange - 16)) * 0.76)
      const directBonus = dist <= 16 && wpn.kind === 'pierce' ? 1.2 : 1.0
      const dmg = Math.max(12, Math.round(wpn.damage * boost * falloff * highMult * directBonus))
      tank.hp = Math.max(0, tank.hp - dmg)
      match.callouts.push({ kind: 'damage', x: tank.x, y: tank.y - 100, value: `-${dmg}`, direct: dist <= 16, life: 1.25 })

      if (tank.teamIndex !== proj.ownerIndex) {
        match.stats.damageDealt[proj.ownerIndex] += dmg
        if (!match.shotHadHit) {
          match.shotHadHit = true
          match.stats.shotsHit[proj.ownerIndex]++
        }
        if (dist <= 16) {
          match.stats.directHits[proj.ownerIndex]++
          match.callouts.push({ kind: 'direct', x: tank.x, y: tank.y - 126, life: 1.3 })
        }
        if (highAngle) {
          match.stats.highAngleHits[proj.ownerIndex]++
          match.callouts.push({ kind: 'high', x: tank.x, y: tank.y - 150, life: 1.5 })
        }
      }

      // Knockback impulse pushes tanks across craters and off ledges!
      const kbMag = wpn.knockback * boost * falloff
      const dirX = cx >= ix ? 1 : -1
      const dx = cx - ix
      const horiz = Math.abs(dx) < 5 ? dirX * 0.35 : dx / Math.max(10, dist)
      tank.vx += horiz * kbMag * 0.72
      tank.vy -= Math.min(260, kbMag * 0.52)
      tank.falling = true

      if (tank.hp <= 0) {
        tank.alive = false
        match.explosions.push({ x: tank.x, y: tank.y - 16, r: 74, kind: 'ko', color: '#ff5252', age: 0, maxAge: 0.75 })
        match.events.push({ type: 'ko', tankIndex: tank.teamIndex, reason: 'hp' })
      }
    }
  }
}

function settleFallingTank(match, tank) {
  if (!tank.alive) return false
  // Check if ground underneath is gone
  const solidBelow = match.terrain.isSolid(tank.x, tank.y + 2) ||
    match.terrain.isSolid(tank.x - 10, tank.y + 2) ||
    match.terrain.isSolid(tank.x + 10, tank.y + 2)
  if (!solidBelow) tank.falling = true
  if (!tank.falling) return false

  tank.vy += GRAVITY * FIXED_DT
  tank.vx *= 0.96
  const nx = Math.max(18, Math.min(WORLD_W - 18, tank.x + tank.vx * FIXED_DT))
  const ny = tank.y + tank.vy * FIXED_DT

  if (ny > WORLD_H + 38) {
    // BUNGEE KO!!
    tank.y = WORLD_H + 45
    tank.hp = 0
    tank.alive = false
    tank.bungeed = true
    tank.falling = false
    const scorer = 1 - tank.teamIndex
    match.stats.bungeeKills[scorer]++
    match.callouts.push({ kind: 'bungee', x: Math.max(140, Math.min(WORLD_W - 140, tank.x)), y: WORLD_H - 90, life: 2.0 })
    match.events.push({ type: 'bungee', tankIndex: tank.teamIndex })
    return false
  }

  // Stop horizontal move if hitting wall
  if (!match.terrain.isSolid(nx, Math.max(0, tank.y - 8))) {
    tank.x = nx
  } else {
    tank.vx *= -0.25
  }

  if (tank.vy >= 0 && match.terrain.isSolid(tank.x, ny)) {
    // Snap cleanly onto the surface pixel
    let sy = Math.floor(ny)
    while (sy > 0 && match.terrain.isSolid(tank.x, sy - 1)) sy--
    tank.y = sy
    tank.vx = 0
    tank.vy = 0
    tank.falling = false
    tank.slope = match.terrain.getSlopeAngle(tank.x, tank.y)
    match.events.push({ type: 'landed', tankIndex: tank.teamIndex })
    return false
  }
  tank.y = ny
  return true
}

function finishIfEnded(match) {
  const alive0 = match.tanks[0].alive
  const alive1 = match.tanks[1].alive
  if (alive0 && alive1) return false
  match.phase = 'ended'
  if (alive0 && !alive1) {
    match.winnerIndex = 0
    match.endReason = match.tanks[1].bungeed ? 'bungee' : 'hp'
  } else if (!alive0 && alive1) {
    match.winnerIndex = 1
    match.endReason = match.tanks[0].bungeed ? 'bungee' : 'hp'
  } else {
    // Both eliminated simultaneously (e.g. point-blank blast): non-firing or higher-HP wins, else draw -> favor defender
    match.winnerIndex = 1 - match.activeIndex
    match.endReason = 'draw'
  }
  match.events.push({ type: 'ended', winnerIndex: match.winnerIndex, reason: match.endReason })
  return true
}

function advanceTurn(match) {
  if (finishIfEnded(match)) return
  const prevActive = match.activeIndex
  const nextIndex = match.tanks[0].delay <= match.tanks[1].delay ? 0 : 1
  // Normalize delays so numbers stay readable (lowest tank = 0)
  const minD = Math.min(match.tanks[0].delay, match.tanks[1].delay)
  match.tanks[0].delay -= minD
  match.tanks[1].delay -= minD

  match.activeIndex = nextIndex
  match.turnNumber++
  match.lastTurnWasDouble = prevActive === nextIndex
  const active = getActiveTank(match)
  active.fuel = active.maxFuel
  // Face opponent automatically if opponent is alive
  const foe = match.tanks[1 - nextIndex]
  if (foe.alive) active.facing = foe.x >= active.x ? 1 : -1

  driftWind(match)
  match.phase = 'aim'
  match.cameraFocus = { x: active.x, y: active.y - 30 }

  if (match.lastTurnWasDouble) {
    match.callouts.push({ kind: 'double', x: active.x, y: active.y - 110, life: 1.5 })
    match.events.push({ type: 'double-turn', tankIndex: nextIndex })
  }
  match.events.push({ type: 'turn', tankIndex: nextIndex, turnNumber: match.turnNumber, wind: match.wind })
}

export function advanceProjectileStep(match) {
  // Decay visual timers
  for (const tk of match.tanks) {
    if (tk.recoil > 0) tk.recoil = Math.max(0, tk.recoil - FIXED_DT * 3.5)
  }
  for (let i = match.explosions.length - 1; i >= 0; i--) {
    match.explosions[i].age += FIXED_DT
    if (match.explosions[i].age >= match.explosions[i].maxAge) match.explosions.splice(i, 1)
  }
  for (let i = match.callouts.length - 1; i >= 0; i--) {
    match.callouts[i].life -= FIXED_DT
    if (match.callouts[i].life <= 0) match.callouts.splice(i, 1)
  }

  if (match.phase === 'ended') return

  if (match.phase === 'aim') {
    let anyFalling = false
    for (const tk of match.tanks) {
      if (tk.falling && settleFallingTank(match, tk)) anyFalling = true
    }
    if (anyFalling) {
      const f = match.tanks.find(t => t.falling)
      if (f) match.cameraFocus = { x: f.x, y: f.y - 20 }
    } else {
      finishIfEnded(match)
    }
    return
  }

  if (match.phase === 'flight') {
    // Spawn queued double-shot shells
    for (let i = match.pendingShots.length - 1; i >= 0; i--) {
      const q = match.pendingShots[i]
      q.delaySteps--
      if (q.delaySteps <= 0) {
        const tk = match.tanks[q.tankIndex]
        if (tk.alive) {
          tk.recoil = 1.0
          match.projectiles.push(makeProjectile(match, tk, q.power, q.weapon, {
            powerBoost: q.powerBoost,
            angleOffset: q.angleOffset,
          }))
          match.events.push({ type: 'fire', tankIndex: tk.teamIndex, weaponId: q.weapon.id, kind: q.weapon.kind, power: q.power, angle: tk.angle })
        }
        match.pendingShots.splice(i, 1)
      }
    }

    const spawned = []
    for (const p of match.projectiles) {
      if (!p.alive) continue
      p.airTime += FIXED_DT

      // Special mid-flight Weapon 2 triggers!
      if (!p.isTeleport && !p.isSub && !p.splitDone && p.weapon.kind === 'cluster3' && p.vy > 15 && p.airTime > 0.25) {
        p.splitDone = true
        for (const dvx of [-92, 92]) {
          spawned.push({
            ...p,
            vx: p.vx + dvx,
            vy: p.vy - 36,
            isSub: true,
            trail: [{ x: p.x, y: p.y }],
          })
        }
        match.events.push({ type: 'split', x: p.x, y: p.y })
      }

      if (!p.isTeleport && !p.dropped && p.weapon.kind === 'skydrop' && p.vy > 35 && p.airTime > 0.35) {
        p.dropped = true
        p.vx *= 0.05
        p.vy = 435
        match.events.push({ type: 'skydrop', x: p.x, y: p.y })
      }

      const windAx = match.wind * WIND_ACCEL * (p.weapon.windFactor ?? 1.0)
      p.vx += (p.dropped ? windAx * 0.15 : windAx) * FIXED_DT
      p.vy += GRAVITY * FIXED_DT

      // Sub-stepping prevents tunneling through thin bridges or tank hulls!
      const speed = Math.hypot(p.vx, p.vy)
      const subSteps = Math.max(2, Math.ceil((speed * FIXED_DT) / 4))
      const subDt = FIXED_DT / subSteps
      let impacted = false

      for (let s = 0; s < subSteps; s++) {
        p.x += p.vx * subDt
        p.y += p.vy * subDt

        if (p.x < -70 || p.x > WORLD_W + 70 || p.y > WORLD_H + 60 || p.airTime > MAX_FLIGHT_SECONDS) {
          p.alive = false
          impacted = true
          break
        }

        // Direct collision with enemy tank (or any tank after 0.15s)
        if (!p.isTeleport) {
          let hitTank = null
          for (const tk of match.tanks) {
            if (!tk.alive) continue
            if (tk.teamIndex === p.ownerIndex && p.airTime < 0.2) continue
            const dist = Math.hypot(p.x - tk.x, p.y - (tk.y - 16))
            if (dist <= 22) {
              hitTank = tk
              break
            }
          }
          if (hitTank) {
            p.alive = false
            applyExplosion(match, p, p.x, p.y)
            impacted = true
            break
          }
        }

        // Terrain collision
        if (p.y >= 0 && match.terrain.isSolid(p.x, p.y)) {
          // Bowshot W2: Bounce once on terrain then split into 3 mini-bombs!
          if (!p.isTeleport && p.weapon.kind === 'bounce3' && !p.isSub && p.bounces === 0) {
            const { nx, ny } = estimateTerrainNormal(match.terrain, p.x, p.y)
            const dot = p.vx * nx + p.vy * ny
            const rx = (p.vx - 2 * dot * nx) * 0.62
            const ry = Math.min(-150, (p.vy - 2 * dot * ny) * 0.62)
            p.x += nx * 6
            p.y += ny * 6
            p.vx = rx
            p.vy = ry
            p.bounces = 1
            for (const spread of [-82, 82]) {
              spawned.push({
                ...p,
                vx: rx + spread,
                vy: ry - 28,
                isSub: true,
                bounces: 1,
                trail: [{ x: p.x, y: p.y }],
              })
            }
            match.events.push({ type: 'bounce', x: p.x, y: p.y })
            break
          }

          // Arcbolt W2: Pierce drills deeper in 2 quick bursts!
          if (!p.isTeleport && p.pierceSteps > 1) {
            p.pierceSteps--
            match.terrain.carveCircle(p.x, p.y, Math.round(p.weapon.crater * 0.72 * (p.powerBoost ?? 1)))
            match.explosions.push({ x: p.x, y: p.y, r: 28, kind: 'pierce', color: '#38f8ff', age: 0, maxAge: 0.35 })
            // Continue inward along velocity vector slightly
            const vLen = Math.max(1, Math.hypot(p.vx, p.vy))
            p.x += (p.vx / vLen) * 16
            p.y += (p.vy / vLen) * 16
            continue
          }

          p.alive = false
          applyExplosion(match, p, p.x, p.y)
          impacted = true
          break
        }
      }

      if (!impacted) {
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 44) p.trail.shift()
      }
    }

    if (spawned.length) match.projectiles.push(...spawned)
    match.projectiles = match.projectiles.filter(p => p.alive)

    if (match.projectiles.length > 0) {
      const lead = match.projectiles[0]
      match.cameraFocus = { x: lead.x, y: lead.y }
    }

    // Settle any falling/knocked-back tanks simultaneously
    for (const tk of match.tanks) settleFallingTank(match, tk)

    if (match.projectiles.length === 0 && match.pendingShots.length === 0) {
      match.phase = 'impact'
      match.impactTimer = TURN_IMPACT_HOLD_STEPS
    }
    return
  }

  if (match.phase === 'impact') {
    let anyFalling = false
    for (const tk of match.tanks) {
      if (settleFallingTank(match, tk)) anyFalling = true
    }
    if (anyFalling) {
      const fallingTank = match.tanks.find(t => t.falling)
      if (fallingTank) match.cameraFocus = { x: fallingTank.x, y: fallingTank.y }
      return
    }
    if (finishIfEnded(match)) return
    match.impactTimer--
    if (match.impactTimer <= 0) {
      advanceTurn(match)
    }
  }
}

export function computeBattleScore(match, playerIdx = 0) {
  const won = match.winnerIndex === playerIdx
  const p = match.tanks[playerIdx]
  const hpBonus = won && p ? Math.round((p.hp / p.maxHp) * 500) : 0
  const dmgScore = Math.round(match.stats.damageDealt[playerIdx] * 0.6)
  const highBonus = match.stats.highAngleHits[playerIdx] * 180
  const bungeeBonus = match.stats.bungeeKills[playerIdx] * 450
  const directBonus = match.stats.directHits[playerIdx] * 120
  const winBonus = won ? 600 + match.stageIndex * 150 : 0
  return winBonus + hpBonus + dmgScore + highBonus + bungeeBonus + directBonus
}
