// Main Cannon Crest browser controller: title/setup UI, live physics loop, hybrid PC & touch controls.
import {el, lang, language} from '../../assets/language.mjs'
import {box as statsBox} from '../../assets/stats.mjs'
import {TANKS, ITEMS, getTank} from './tanks.mjs'
import {STAGES, getStage} from './stages.mjs'
import {WORLD_W, WORLD_H} from './terrain.mjs'
import {FIXED_DT, launchVector} from './physics.mjs'
import {
  createMatch, getActiveTank, getTurnPreview, canReverseTurn,
  moveActiveTank, setTankFacing, adjustAngle, setAngle, selectWeapon,
  toggleItem, fireShot, passTurn, advanceProjectileStep, computeBattleScore,
} from './rules.mjs'
import {chooseAiMove, chooseAiShot} from './ai.mjs'
import {aimGuide, widestBand} from './guide.mjs'
import {createRenderer} from './render.mjs'
import {createSound} from './sound.mjs'
import {loadState, saveState} from './save.mjs'
import {WORDS} from './words.mjs'

const CHARGE_RATE = 0.5 // gauge share per second; a typical range band stays under the needle for about 0.16s

const W = key => (WORDS[key] ? WORDS[key][lang] : key)
const tankName = tk => (lang === 'ko' ? tk.nameKo : tk.nameEn)
const tankRole = tk => (lang === 'ko' ? tk.roleKo : tk.roleEn)
const tankDesc = tk => (lang === 'ko' ? tk.descKo : tk.descEn)
const wpnShort = w => (lang === 'ko' ? w.shortKo : w.shortEn)
const wpnName = w => (lang === 'ko' ? w.nameKo : w.nameEn)
const stageName = st => (lang === 'ko' ? st.nameKo : st.nameEn)
const itemName = it => (lang === 'ko' ? it.nameKo : it.nameEn)
const itemBadge = it => (lang === 'ko' ? it.badge : (it.badgeEn || it.badge))

const params = new URLSearchParams(location.search)
const urlSeed = Number(params.get('seed')) || null

const saved = loadState()
const prefersReduced = Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
if (prefersReduced) saved.reducedMotion = true

const sound = createSound(saved.sound)
const canvas = el('view')
const renderer = createRenderer(canvas)

const ui = {
  screen: 'title', // 'title' | 'setup' | 'battle'
  setupMode: 'skirmish', // 'skirmish' | 'versus'
  selectedTank: getTank(saved.selectedTank).id,
  enemyTank: 'striker',
  selectedStage: 'sky-bridge',
  aiDifficulty: 2,
  campaignStageIndex: Math.min(STAGES.length - 1, saved.clearedStages.length),
  campaignStageScores: {},
  campaignScore: 0,
  paused: false,
  charging: false,
  chargeCancelling: false,
  chargePower: 0,
  chargeDir: 1,
  aiPending: null,
  statusFn: null,
  statusTimer: 0,
  deckMode: 'desktop', // 'desktop' | 'mobile' | 'landscape'
}

// Create live Sky Bridge demo backdrop match right away so Title Screen feels alive!
let match = createMatch({
  mode: 'campaign',
  stageId: 'sky-bridge',
  playerTankId: ui.selectedTank,
  enemyTankId: 'striker',
  seed: urlSeed || 20261231,
})
// Pre-carve two scenic craters on title backdrop for instant iconic Fortress atmosphere
match.terrain.carveCircle(610, 422, 34)
match.terrain.carveCircle(910, 412, 28)

function persist() {
  saved.selectedTank = ui.selectedTank
  saveState(undefined, saved)
}

function setStatus(fnOrText, sec = 2.0) {
  ui.statusFn = typeof fnOrText === 'function' ? fnOrText : () => fnOrText
  ui.statusTimer = sec
  el('banner-status').textContent = ui.statusFn()
}

function computeDeckMode() {
  if (window.innerHeight <= 520 && window.innerWidth >= 560) return 'landscape'
  if (window.innerWidth <= 980) return 'mobile'
  return 'desktop'
}

function isHumanAiming() {
  if (ui.screen !== 'battle' || match.phase !== 'aim') return false
  if (getActiveTank(match)?.falling) return false
  if (match.mode === 'versus') return true
  return match.activeIndex === 0
}
const isHumanTurn = () => !ui.paused && isHumanAiming()

// Sweeping every power is only needed when something that bends the shot changes
const idleGuide = { key: null, value: null }
function currentGuide() {
  if (!saved.guide || !isHumanAiming()) return null
  const tank = getActiveTank(match)
  const foe = match.tanks[1 - match.activeIndex]
  const key = [
    match.stage.id, match.terrain.revision, match.wind, match.armed.teleport, match.armed.power,
    tank.spec.id, tank.weaponIndex, tank.angle, tank.facing, tank.x, tank.y, tank.slope, tank.lastPower, foe.x, foe.y,
  ].join()
  if (key !== idleGuide.key) {
    idleGuide.key = key
    idleGuide.value = aimGuide(match)
  }
  return ui.charging ? aimGuide(match, ui.chargePower, idleGuide.value.bands) : idleGuide.value
}

let shownRange = null
function updateRangeUi(guide) {
  const track = el('range-bands'), read = el('range-read')
  if (!track || !read) return
  track.classList.toggle('on-target', Boolean(guide && ui.charging && guide.onTarget))
  const usable = guide && !match.armed.teleport
  const key = usable ? guide.bands.map(b => `${b.from}:${b.to}`).join() || 'none' : ''
  if (key === shownRange) return
  shownRange = key
  const best = usable ? widestBand(guide.bands) : null
  track.innerHTML = usable ? guide.bands.map(b => `<i style="left:${b.from * 100}%;width:${(b.to - b.from) * 100}%"></i>`).join('') : ''
  read.textContent = best ? `${W('range')} ${(best.from * 4).toFixed(1)}–${(best.to * 4).toFixed(1)}` : usable ? W('outOfReach') : ''
  read.classList.toggle('none', !best)
}

function resumeBattle() {
  ui.paused = false
  if (el('modal').open) el('modal').close()
  updateHud()
  canvas.focus({ preventScroll: true })
}

function updateAriaLabels() {
  el('view').setAttribute('aria-label', W('arenaLabel'))
  el('deck').setAttribute('aria-label', W('deckLabel'))
  el('scout-btn').title = W('scout')
  el('scout-btn').setAttribute('aria-label', W('scout'))
  el('pause-btn').title = W('menu')
  el('pause-btn').setAttribute('aria-label', W('menu'))
  el('minimap').setAttribute('aria-label', W('minimapLabel'))
}

function focusActiveTank() {
  renderer.resetPan()
  el('scout-btn').setAttribute('aria-pressed', 'false')
}

function nextSeed() {
  if (urlSeed) return urlSeed + match.stageIndex * 97 + match.turnNumber
  return ((Date.now() ^ (Math.random() * 1e9)) >>> 0) || 1
}

function startBattle({ mode, stageId, playerTankId, enemyTankId, aiLevel, resetCampaignScore = false }) {
  sound.unlock()
  if (resetCampaignScore) {
    ui.campaignStageScores = {}
    ui.campaignScore = 0
  }
  ui.screen = 'battle'
  ui.paused = false
  ui.charging = false
  ui.chargeCancelling = false
  ui.chargePower = 0
  ui.aiPending = null
  renderer.resetCamera()

  match = createMatch({
    mode,
    stageId,
    playerTankId,
    enemyTankId,
    aiLevel,
    seed: nextSeed(),
  })
  el('title-screen').hidden = true
  el('top-hud').hidden = false
  el('deck').hidden = false
  el('minimap-wrap').hidden = false
  el('scout-btn').setAttribute('aria-pressed', 'false')
  el('modal').close()
  buildDeckLayout()
  updateHud()
  setStatus(() => (mode === 'versus' ? W('p1Turn') : `${stageName(match.stage)} · ${W('myTurn')}`), 2.2)
  handleResize()
  renderer.resetCamera(match)
  canvas.focus({ preventScroll: true })
}

function renderTitlePanel() {
  const panel = el('title-panel')
  const how = el('how-bar')
  how.textContent = `${W('howMove')}  ·  ${W('howTouch')}`

  if (ui.screen === 'setup') {
    const is2P = ui.setupMode === 'versus'
    const p1 = getTank(ui.selectedTank)
    const p2 = getTank(ui.enemyTank)
    panel.innerHTML = `
      <div class="section-head">
        <h2>${is2P ? W('versus') : W('skirmish')}</h2>
        <button class="choice-pill" type="button" id="btn-back-title">‹ ${W('back')}</button>
      </div>
      <div class="setup-grid">
        <div>
          <div class="section-head"><h2>${is2P ? W('pickP1') : W('pickTank')}: ${tankName(p1)}</h2></div>
          <div class="tank-grid" data-pick="p1">
            ${TANKS.map((tk, idx) => `
              <button type="button" class="tank-card ${tk.id === ui.selectedTank ? 'selected' : ''}" data-tank="${tk.id}">
                <span class="tank-thumb" style="--ti:${idx}" aria-hidden="true"></span>
                <b>${tankName(tk)}</b>
                <span>${tankRole(tk)}</span>
              </button>`).join('')}
          </div>
        </div>
        <div>
          <div class="section-head"><h2>${is2P ? W('pickP2') : W('pickEnemy')}: ${tankName(p2)}</h2></div>
          <div class="pill-row" data-pick="p2">
            ${TANKS.map(tk => `<button type="button" class="choice-pill ${tk.id === ui.enemyTank ? 'selected' : ''}" data-enemy="${tk.id}">${tankName(tk)}</button>`).join('')}
          </div>
        </div>
        <div>
          <div class="section-head"><h2>${W('pickStage')}</h2></div>
          <div class="pill-row" data-pick="stage">
            ${STAGES.map(st => `<button type="button" class="choice-pill ${st.id === ui.selectedStage ? 'selected' : ''}" data-stage="${st.id}">${st.index + 1}. ${stageName(st)}</button>`).join('')}
          </div>
        </div>
        ${is2P ? '' : `
        <div>
          <div class="section-head"><h2>${W('pickDifficulty')}</h2></div>
          <div class="pill-row" data-pick="diff">
            ${[[1, W('diffEasy')], [2, W('diffNormal')], [3, W('diffHard')]].map(([lvl, label]) =>
              `<button type="button" class="choice-pill ${ui.aiDifficulty === lvl ? 'selected' : ''}" data-diff="${lvl}">${label}</button>`
            ).join('')}
          </div>
        </div>`}
        <button type="button" class="cta-primary" id="btn-deploy">${W('launchBattle')} →</button>
      </div>`

    panel.querySelector('#btn-back-title').onclick = () => { sound.click(); ui.screen = 'title'; renderTitlePanel() }
    panel.querySelectorAll('[data-tank]').forEach(b => b.onclick = () => {
      sound.click(); ui.selectedTank = b.dataset.tank; persist(); renderTitlePanel()
    })
    panel.querySelectorAll('[data-enemy]').forEach(b => b.onclick = () => {
      sound.click(); ui.enemyTank = b.dataset.enemy; renderTitlePanel()
    })
    panel.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => {
      sound.click(); ui.selectedStage = b.dataset.stage; renderTitlePanel()
    })
    panel.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => {
      sound.click(); ui.aiDifficulty = Number(b.dataset.diff); renderTitlePanel()
    })
    panel.querySelector('#btn-deploy').onclick = () => {
      sound.click()
      startBattle({
        mode: ui.setupMode,
        stageId: ui.selectedStage,
        playerTankId: ui.selectedTank,
        enemyTankId: ui.enemyTank,
        aiLevel: ui.aiDifficulty,
      })
    }
    return
  }

  // Main Title Screen
  const tk = getTank(ui.selectedTank)
  const hasProgress = saved.clearedStages.length > 0 && saved.clearedStages.length < STAGES.length
  const nextCampIdx = hasProgress ? saved.clearedStages.length : 0
  const recText = saved.bestCampaignScore > 0
    ? `${W('bestRecord')} ${saved.bestCampaignScore} · ${saved.clearedStages.length}/${STAGES.length}`
    : `${W('clearedCount')} ${saved.clearedStages.length}/${STAGES.length}`

  panel.innerHTML = `
    <div class="section-head">
      <h2>${W('pickTank')}</h2>
      <span class="record-pill">${recText}</span>
    </div>
    <div class="tank-grid">
      ${TANKS.map((t, idx) => `
        <button type="button" class="tank-card ${t.id === ui.selectedTank ? 'selected' : ''}" data-tank="${t.id}" aria-pressed="${t.id === ui.selectedTank}">
          <span class="tank-thumb" style="--ti:${idx}" aria-hidden="true"></span>
          <b>${tankName(t)}</b>
          <span>${tankRole(t)}</span>
        </button>`).join('')}
    </div>
    <div class="tank-detail">
      <div>
        <strong>${tankName(tk)} · ${tankRole(tk)}</strong>
        <p>${tankDesc(tk)}</p>
        <div class="tank-wpns">
          <span class="wpn-tag">1 ${wpnName(tk.weapons[0])}</span>
          <span class="wpn-tag">2 ${wpnName(tk.weapons[1])}</span>
          <span class="wpn-tag">${tk.minAngle}°–${tk.maxAngle}°</span>
        </div>
      </div>
      <div class="stat-bars">
        <div class="stat-line"><span>${W('statFirepower')}</span><div class="sbar"><i style="width:${tk.stats.power}%;background:#ea580c"></i></div><span>${tk.stats.power}</span></div>
        <div class="stat-line"><span>${W('statArmor')}</span><div class="sbar"><i style="width:${tk.stats.armor}%;background:#1f7a8c"></i></div><span>${tk.stats.armor}</span></div>
        <div class="stat-line"><span>${W('statSpeed')}</span><div class="sbar"><i style="width:${tk.stats.speed}%;background:#2e8b57"></i></div><span>${tk.stats.speed}</span></div>
      </div>
    </div>
    <div class="mode-row">
      <button type="button" class="cta-primary" id="btn-campaign">${hasProgress ? `${W('campaignContinue')} (${nextCampIdx + 1}/${STAGES.length})` : W('campaignStart')} →</button>
      <button type="button" class="cta-secondary" id="btn-skirmish">${W('skirmish')}</button>
      <button type="button" class="cta-secondary" id="btn-versus">${W('versus')}</button>
    </div>`

  panel.querySelectorAll('[data-tank]').forEach(b => b.onclick = () => {
    sound.click()
    ui.selectedTank = b.dataset.tank
    persist()
    renderTitlePanel()
  })
  panel.querySelector('#btn-campaign').onclick = () => {
    sound.click()
    ui.campaignStageIndex = nextCampIdx
    startBattle({
      mode: 'campaign',
      stageId: STAGES[nextCampIdx].id,
      playerTankId: ui.selectedTank,
      resetCampaignScore: nextCampIdx === 0,
    })
  }
  panel.querySelector('#btn-skirmish').onclick = () => {
    sound.click(); ui.setupMode = 'skirmish'; ui.screen = 'setup'; renderTitlePanel()
  }
  panel.querySelector('#btn-versus').onclick = () => {
    sound.click(); ui.setupMode = 'versus'; ui.screen = 'setup'; renderTitlePanel()
  }
}

function buildDeckLayout() {
  const deck = el('deck')
  const mode = computeDeckMode()
  ui.deckMode = mode
  deck.dataset.layout = mode

  const itemsHtml = ITEMS.map(it =>
    `<button type="button" class="btn-card item-btn deck-interactive" data-item="${it.id}" aria-pressed="false" title="${lang === 'ko' ? it.descKo : it.descEn}">
      <span>${itemBadge(it)}</span><small>${itemName(it)}</small>
    </button>`
  ).join('')

  const powerHtml = `
    <div class="col-power">
      <div class="power-head">
        <span>${W('power')} <b id="power-read">0.0 / 4.0</b></span>
        <span id="range-read"></span>
        <span id="prev-read"></span>
      </div>
      <div class="power-track" aria-hidden="true">
        <div id="power-fill"></div>
        <div id="range-bands"></div>
        <div class="tick" style="left:25%"></div>
        <div class="tick" style="left:50%"></div>
        <div class="tick" style="left:75%"></div>
        <div id="prev-mark" hidden></div>
      </div>
      <div class="power-scale"><span>0</span><span>1.0</span><span>2.0</span><span>3.0</span><span>4.0</span></div>
    </div>`

  if (mode === 'landscape') {
    deck.innerHTML = `
      <div class="land-top">
        <div class="weapons">
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="0"></button>
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="1"></button>
        </div>
        ${powerHtml}
        <div class="col-items">${itemsHtml}</div>
      </div>
      <div class="land-bot">
        <div class="ctrl-row">
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-left" aria-label="${W('moveLeft')}">◀</button>
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-right" aria-label="${W('moveRight')}">▶</button>
        </div>
        <div class="fuel-wrap land-fuel">
          <div class="fuel-meta"><span>${W('fuel')}</span><span id="fuel-pct">100%</span></div>
          <div class="fuel-bar"><div id="fuel-fill"></div></div>
        </div>
        <div class="col-angle">
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-down" aria-label="${W('angleDown')}">−</button>
          <div class="angle-read"><span id="angle-num">48°</span><small id="slope-num"></small></div>
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-up" aria-label="${W('angleUp')}">＋</button>
        </div>
        <button type="button" id="fire-btn" class="deck-interactive"><span id="fire-lbl">${W('fire')}</span><small id="fire-sub">${W('holdFire')}</small></button>
      </div>`
  } else if (mode === 'mobile') {
    deck.innerHTML = `
      <div class="deck-row-top">
        <div class="weapons">
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="0"></button>
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="1"></button>
        </div>
        <div class="col-items">${itemsHtml}</div>
      </div>
      ${powerHtml}
      <div class="fuel-meta"><span>${W('fuel')}</span><div class="fuel-bar" style="flex:1;margin:0 8px"><div id="fuel-fill"></div></div><span id="fuel-pct">100%</span></div>
      <div class="deck-row-bot">
        <div class="ctrl-row">
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-left" aria-label="${W('moveLeft')}">◀</button>
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-right" aria-label="${W('moveRight')}">▶</button>
        </div>
        <div class="col-angle">
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-down" aria-label="${W('angleDown')}">−</button>
          <div class="angle-read"><span id="angle-num">48°</span><small id="slope-num"></small></div>
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-up" aria-label="${W('angleUp')}">＋</button>
        </div>
        <button type="button" id="fire-btn" class="deck-interactive"><span id="fire-lbl">${W('fire')}</span><small id="fire-sub">${W('holdFire')}</small></button>
      </div>`
  } else {
    deck.innerHTML = `
      <div class="col-move">
        <div class="ctrl-row">
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-left" aria-label="${W('moveLeft')}">◀</button>
          <button type="button" class="btn-card btn-sq deck-interactive" id="btn-right" aria-label="${W('moveRight')}">▶</button>
          <div class="fuel-wrap">
            <div class="fuel-meta"><span>${W('fuel')}</span><span id="fuel-pct">100%</span></div>
            <div class="fuel-bar"><div id="fuel-fill"></div></div>
          </div>
        </div>
        <div class="weapons">
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="0"></button>
          <button type="button" class="btn-card wpn-btn deck-interactive" data-wpn="1"></button>
        </div>
      </div>
      <div class="col-angle">
        <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-down" aria-label="${W('angleDown')}">−</button>
        <div class="angle-read"><span id="angle-num">48°</span><small id="slope-num"></small></div>
        <button type="button" class="btn-card btn-sq deck-interactive" id="btn-ang-up" aria-label="${W('angleUp')}">＋</button>
      </div>
      ${powerHtml}
      <div class="col-items">${itemsHtml}</div>
      <button type="button" id="fire-btn" class="deck-interactive"><span id="fire-lbl">${W('fire')}</span><small id="fire-sub">SPACE</small></button>`
  }

  shownRange = null
  wireDeckEvents()
  updateHud()
}

// Continuous hold helper for move & angle buttons
const heldButtons = new Set()
const HOLD_INITIAL_DELAY = -0.135 // 180ms before repeat (0.135 + 0.045) guarantees exact 1-step taps
let holdTimer = 0
function bindHoldButton(btn, id, onTap) {
  if (!btn) return
  btn.onpointerdown = e => {
    if (!isHumanTurn() || ui.charging) return
    e.preventDefault()
    sound.unlock()
    btn.setPointerCapture?.(e.pointerId)
    heldButtons.add(id)
    holdTimer = HOLD_INITIAL_DELAY
    onTap()
  }
  const end = () => heldButtons.delete(id)
  btn.onpointerup = end
  btn.onpointercancel = end
  btn.onlostpointercapture = end
}

function wireDeckEvents() {
  bindHoldButton(el('btn-left'), 'left', () => { focusActiveTank(); if (moveActiveTank(match, -1, 3)) { sound.move(); updateHud() } else { setTankFacing(match, -1); updateHud() } })
  bindHoldButton(el('btn-right'), 'right', () => { focusActiveTank(); if (moveActiveTank(match, 1, 3)) { sound.move(); updateHud() } else { setTankFacing(match, 1); updateHud() } })
  bindHoldButton(el('btn-ang-down'), 'angDown', () => { focusActiveTank(); if (adjustAngle(match, -1)) { sound.tick(0.2); updateHud() } })
  bindHoldButton(el('btn-ang-up'), 'angUp', () => { focusActiveTank(); if (adjustAngle(match, 1)) { sound.tick(0.7); updateHud() } })

  el('deck').querySelectorAll('[data-wpn]').forEach(btn => {
    btn.onclick = () => {
      if (!isHumanTurn()) return
      sound.click()
      selectWeapon(match, Number(btn.dataset.wpn))
      updateHud()
    }
  })

  el('deck').querySelectorAll('[data-item]').forEach(btn => {
    btn.onclick = () => {
      if (!isHumanTurn()) return
      const id = btn.dataset.item
      if (toggleItem(match, id)) {
        if (id === 'repair') sound.repair()
        else sound.click()
        updateHud()
      }
    }
  })

  // Hold-to-charge Fire button with drag-outside cancel safety!
  const fireBtn = el('fire-btn')
  let firePointerId = null
  fireBtn.onpointerdown = e => {
    if (!isHumanTurn()) return
    e.preventDefault()
    sound.unlock()
    firePointerId = e.pointerId
    fireBtn.setPointerCapture?.(e.pointerId)
    beginCharge()
  }
  fireBtn.onpointermove = e => {
    if (!ui.charging || e.pointerId !== firePointerId) return
    const rect = fireBtn.getBoundingClientRect()
    const outside = e.clientX < rect.left - 54 || e.clientX > rect.right + 54 || e.clientY < rect.top - 54 || e.clientY > rect.bottom + 54
    ui.chargeCancelling = outside
    updateChargeUi()
  }
  fireBtn.onpointerup = e => {
    if (!ui.charging || e.pointerId !== firePointerId) return
    firePointerId = null
    if (ui.chargeCancelling) cancelCharge()
    else releaseCharge()
  }
  fireBtn.onpointercancel = () => {
    if (ui.charging) cancelCharge()
    firePointerId = null
  }
}

function beginCharge() {
  if (!isHumanTurn() || ui.charging) return
  focusActiveTank()
  ui.charging = true
  ui.chargeCancelling = false
  ui.chargePower = 0.08
  ui.chargeDir = 1
  updateChargeUi()
}

function cancelCharge() {
  ui.charging = false
  ui.chargeCancelling = false
  ui.chargePower = 0
  updateChargeUi()
  setStatus(() => W('cancelled'), 1.2)
}

function releaseCharge() {
  if (!ui.charging) return
  const p = Math.max(0.08, Math.min(1.0, ui.chargePower))
  ui.charging = false
  ui.chargeCancelling = false
  ui.chargePower = 0
  const tk = getActiveTank(match)
  const wpn = tk.spec.weapons[tk.weaponIndex]
  const lv = launchVector(tk, tk.angle, p, wpn)
  if (fireShot(match, p)) {
    renderer.spawnMuzzleFlash(lv.x, lv.y, lv.worldRad, wpn.trail)
    updateHud()
  }
  updateChargeUi()
}

function updateChargeUi() {
  const fill = el('power-fill')
  const read = el('power-read')
  const fireBtn = el('fire-btn')
  if (!fill || !read || !fireBtn) return
  const shown = ui.charging ? ui.chargePower : 0
  fill.style.width = `${Math.round(shown * 100)}%`
  read.textContent = `${(shown * 4).toFixed(1)} / 4.0`
  fireBtn.classList.toggle('charging', ui.charging && !ui.chargeCancelling)
  fireBtn.classList.toggle('cancelling', ui.charging && ui.chargeCancelling)
  const lbl = el('fire-lbl'), sub = el('fire-sub')
  if (lbl && sub) {
    if (ui.charging && ui.chargeCancelling) {
      lbl.textContent = W('cancelled')
      sub.textContent = W('cancelSlide')
    } else if (ui.charging) {
      lbl.textContent = W('releaseFire')
      sub.textContent = W('cancelSlide')
    } else {
      lbl.textContent = W('fire')
      sub.textContent = ui.deckMode === 'desktop' ? 'SPACE' : W('holdFire')
    }
  }
}

function updateHud() {
  if (ui.screen !== 'battle') return
  const active = getActiveTank(match)
  const human = isHumanTurn()
  const deck = el('deck')
  deck.classList.toggle('locked', !human)

  // Top Turn Delay strip
  const preview = getTurnPreview(match, 2)
  const labelFor = idx => (match.mode === 'versus' ? (idx === 0 ? W('p1Short') : W('p2Short')) : (idx === 0 ? W('meShort') : W('foeShort')))
  const d0 = Math.round(match.tanks[0].delay)
  const d1 = Math.round(match.tanks[1].delay)
  const rev = canReverseTurn(match)
  const revLabel = window.innerWidth <= 420 ? W('doubleShort') : W('doubleReady')
  el('turn-strip').innerHTML = `
    <span class="pip p0 ${match.activeIndex === 0 ? 'now' : ''}">${labelFor(0)} ${d0 > 0 ? `+${d0}` : '0'}</span>
    <span class="pip p1 ${match.activeIndex === 1 ? 'now' : ''}">${labelFor(1)} ${d1 > 0 ? `+${d1}` : '0'}</span>
    ${rev ? `<span class="turn-tag">${revLabel}</span>` : ''}`

  // Top Wind box
  const w = match.wind
  el('wind-arrow').textContent = w === 0 ? '•' : (w > 0 ? '→' : '←')
  el('wind-num').textContent = w === 0 ? W('calm') : String(Math.abs(w))
  const wPct = Math.min(50, (Math.abs(w) / 20) * 50)
  const wf = el('wind-fill')
  wf.style.width = `${wPct}%`
  wf.style.left = w >= 0 ? '50%' : `${50 - wPct}%`

  // Top Stage & Turn box
  el('stage-name').textContent = stageName(match.stage)
  el('stage-meta').textContent = match.mode === 'campaign'
    ? `${match.stageIndex + 1}/${STAGES.length} · ${match.turnNumber}${W('turn')}`
    : `${match.turnNumber}${W('turn')}`

  // Angle & Slope
  const angEl = el('angle-num'), slpEl = el('slope-num')
  if (angEl) angEl.textContent = `${active.angle}°`
  if (slpEl) {
    const slpDeg = Math.round((active.slope * 180) / Math.PI) * (active.facing > 0 ? -1 : 1)
    slpEl.textContent = `${W('slope')} ${slpDeg >= 0 ? '+' : ''}${slpDeg}°`
  }

  // Fuel
  const fuelPct = Math.round((active.fuel / active.maxFuel) * 100)
  const ff = el('fuel-fill'), fp = el('fuel-pct')
  if (ff) ff.style.width = `${fuelPct}%`
  if (fp) fp.textContent = `${fuelPct}%`

  // Previous shot notch
  const pm = el('prev-mark'), pr = el('prev-read')
  if (pm && pr) {
    if (active.lastPower !== null) {
      pm.hidden = false
      pm.style.left = `${Math.round(active.lastPower * 100)}%`
      pr.textContent = `${W('prevMark')} ${(active.lastPower * 4).toFixed(1)}`
    } else {
      pm.hidden = true
      pr.textContent = ''
    }
  }

  // Weapons 1 & 2
  deck.querySelectorAll('[data-wpn]').forEach(btn => {
    const idx = Number(btn.dataset.wpn)
    const wpn = active.spec.weapons[idx]
    btn.classList.toggle('active', active.weaponIndex === idx && !match.armed.teleport)
    btn.setAttribute('aria-pressed', String(active.weaponIndex === idx && !match.armed.teleport))
    btn.innerHTML = `<span>${idx + 1} ${wpnShort(wpn)}</span><small>+${active.spec.baseDelay + wpn.delayAdd}</small>`
  })

  // Items 4
  deck.querySelectorAll('[data-item]').forEach(btn => {
    const id = btn.dataset.item
    const avail = Boolean(active.items[id])
    const armed = Boolean(match.armed[id])
    const healFull = id === 'repair' && active.hp >= active.maxHp
    btn.disabled = !human || !avail || healFull
    btn.classList.toggle('active', armed)
    btn.setAttribute('aria-pressed', String(armed))
  })

  const fireBtn = el('fire-btn')
  if (fireBtn) fireBtn.disabled = !human
  updateChargeUi()
}

function openPauseModal() {
  if (ui.screen !== 'battle') return
  ui.paused = true
  if (ui.charging) cancelCharge()
  const modal = el('modal')
  const body = el('modal-body')
  body.innerHTML = `
    <h2 id="modal-title">${W('pauseTitle')}</h2>
    <div class="toggle-row">
      <button type="button" class="toggle-btn" id="opt-sound"><span>${saved.sound ? W('soundOn') : W('soundOff')}</span><span>${saved.sound ? '🔊' : '🔇'}</span></button>
      <button type="button" class="toggle-btn" id="opt-guide"><span>${saved.guide ? W('guideOn') : W('guideOff')}</span><span>${saved.guide ? 'ON' : 'OFF'}</span></button>
      <button type="button" class="toggle-btn" id="opt-motion"><span>${saved.reducedMotion ? W('motionReduced') : W('motionNormal')}</span><span>${saved.reducedMotion ? 'OFF' : 'ON'}</span></button>
      <button type="button" class="toggle-btn" id="opt-lang"><span>${lang === 'ko' ? 'English' : '한국어'}</span><span>🌐</span></button>
    </div>
    <div class="modal-actions">
      <button type="button" class="cta-primary" id="btn-resume">${W('resume')}</button>
      <button type="button" class="cta-secondary" id="btn-pass">${W('passTurn')}</button>
      <button type="button" class="cta-secondary" id="btn-restart">${W('restart')}</button>
      <button type="button" class="cta-secondary" id="btn-title">${W('toTitle')}</button>
    </div>`

  const priv = el('privacy')
  priv.append(statsBox)

  body.querySelector('#opt-sound').onclick = () => {
    saved.sound = !saved.sound; sound.setEnabled(saved.sound); sound.click(); persist(); openPauseModal()
  }
  body.querySelector('#opt-guide').onclick = () => {
    saved.guide = !saved.guide; sound.click(); persist(); openPauseModal()
  }
  body.querySelector('#opt-motion').onclick = () => {
    saved.reducedMotion = !saved.reducedMotion; sound.click(); persist(); openPauseModal()
  }
  body.querySelector('#opt-lang').onclick = () => {
    el('language').click()
    openPauseModal()
  }
  body.querySelector('#btn-resume').onclick = () => {
    sound.click(); resumeBattle()
  }
  body.querySelector('#btn-pass').onclick = () => {
    sound.click(); resumeBattle()
    if (isHumanTurn()) { passTurn(match); updateHud() }
  }
  body.querySelector('#btn-restart').onclick = () => {
    sound.click()
    startBattle({
      mode: match.mode,
      stageId: match.stage.id,
      playerTankId: match.tanks[0].spec.id,
      enemyTankId: match.tanks[1].spec.id,
      aiLevel: match.aiLevel,
    })
  }
  body.querySelector('#btn-title').onclick = () => {
    sound.click(); goTitle()
  }
  if (!modal.open) modal.showModal()
}

function goTitle() {
  ui.screen = 'title'
  ui.paused = false
  ui.charging = false
  el('modal').close()
  el('top-hud').hidden = true
  el('deck').hidden = true
  el('minimap-wrap').hidden = true
  el('jump-p0').hidden = true
  el('jump-p1').hidden = true
  el('title-screen').hidden = false
  el('banner-status').textContent = ''
  renderTitlePanel()
  handleResize()
}

function showResultModal() {
  const won = match.winnerIndex === 0
  const statIdx = match.mode === 'versus' ? (match.winnerIndex ?? 0) : 0
  const score = computeBattleScore(match, statIdx)
  const isCampaign = match.mode === 'campaign'
  const isLastStage = isCampaign && match.stageIndex >= STAGES.length - 1

  if (isCampaign && won) {
    ui.campaignStageScores[match.stage.id] = score
    ui.campaignScore = Object.values(ui.campaignStageScores).reduce((sum, v) => sum + v, 0)
    if (!saved.clearedStages.includes(match.stage.id)) saved.clearedStages.push(match.stage.id)
    saved.bestStageScores[match.stage.id] = Math.max(saved.bestStageScores[match.stage.id] || 0, score)
    if (ui.campaignScore > saved.bestCampaignScore) saved.bestCampaignScore = ui.campaignScore
    persist()
  } else if (won && match.mode === 'skirmish') {
    saved.bestStageScores[match.stage.id] = Math.max(saved.bestStageScores[match.stage.id] || 0, score)
    persist()
  }

  let heading = won ? (isLastStage ? W('campaignVictory') : W('stageClear')) : W('defeat')
  if (match.mode === 'versus') heading = won ? W('p1Wins') : W('p2Wins')

  const fired = match.stats.shotsFired[statIdx] || 1
  const acc = Math.min(100, Math.round((match.stats.shotsHit[statIdx] / fired) * 100))
  const modal = el('modal')
  const body = el('modal-body')

  body.innerHTML = `
    <h2 id="modal-title">${heading}</h2>
    <p class="modal-sub">${stageName(match.stage)} · ${match.endReason === 'bungee' ? W('bungeeCall') : `${match.turnNumber}${W('turn')}`}</p>
    <div class="modal-grid">
      <div class="stat-box"><span>${W('statScore')}</span><strong>${isCampaign ? ui.campaignScore : score}</strong></div>
      <div class="stat-box"><span>${W('statHits')}</span><strong>${acc}%</strong></div>
      <div class="stat-box"><span>${W('statHigh')}</span><strong>${match.stats.highAngleHits[statIdx]}</strong></div>
      <div class="stat-box"><span>${W('statBungee')}</span><strong>${match.stats.bungeeKills[statIdx] > 0 ? W('yes') : W('no')}</strong></div>
    </div>
    <div class="modal-actions">
      ${isCampaign && won && !isLastStage ? `<button type="button" class="cta-primary" id="btn-next-stage">${W('nextStage')} (${match.stageIndex + 2}/${STAGES.length}) →</button>` : ''}
      <button type="button" class="${isCampaign && won && !isLastStage ? 'cta-secondary' : 'cta-primary'}" id="btn-rematch">${W('playAgain')}</button>
      <button type="button" class="cta-secondary" id="btn-res-title">${W('toTitle')}</button>
    </div>`

  el('privacy').append(statsBox)

  body.querySelector('#btn-next-stage')?.addEventListener('click', () => {
    sound.click()
    const nextIdx = match.stageIndex + 1
    ui.campaignStageIndex = nextIdx
    startBattle({
      mode: 'campaign',
      stageId: STAGES[nextIdx].id,
      playerTankId: match.tanks[0].spec.id,
    })
  })
  body.querySelector('#btn-rematch').onclick = () => {
    sound.click()
    startBattle({
      mode: match.mode,
      stageId: match.stage.id,
      playerTankId: match.tanks[0].spec.id,
      enemyTankId: match.tanks[1].spec.id,
      aiLevel: match.aiLevel,
      resetCampaignScore: isCampaign && isLastStage,
    })
  }
  body.querySelector('#btn-res-title').onclick = () => { sound.click(); goTitle() }
  if (!modal.open) modal.showModal()
}

// Process domain events from rules.mjs for SFX, shake, and status callouts
function consumeEvents() {
  while (match.events.length > 0) {
    const ev = match.events.shift()
    if (ev.type === 'fire') {
      renderer.resetPan()
      el('scout-btn').setAttribute('aria-pressed', 'false')
      sound.fire(ev.kind)
    } else if (ev.type === 'explode') {
      sound.explode(ev.r)
      renderer.triggerShake(ev.r >= 56 ? 13 : 7, saved.reducedMotion)
    } else if (ev.type === 'split') {
      sound.split()
    } else if (ev.type === 'bounce') {
      sound.bounce()
    } else if (ev.type === 'skydrop') {
      sound.skydrop()
    } else if (ev.type === 'teleport') {
      sound.teleport()
    } else if (ev.type === 'bungee') {
      sound.bungee()
      renderer.triggerShake(14, saved.reducedMotion)
    } else if (ev.type === 'double-turn') {
      sound.highAngle()
    } else if (ev.type === 'landed') {
      updateHud()
    } else if (ev.type === 'turn') {
      focusActiveTank()
      updateHud()
      const idx = ev.tankIndex
      if (match.mode === 'versus') {
        setStatus(() => (idx === 0 ? W('p1Turn') : W('p2Turn')), 1.8)
      } else {
        setStatus(() => (idx === 0 ? W('myTurn') : W('enemyTurn')), 1.8)
      }
      if (match.mode !== 'versus' && idx === 1) {
        scheduleAiTurn()
      }
    } else if (ev.type === 'ended') {
      updateHud()
      if (ev.winnerIndex === 0) sound.victory()
      else sound.defeat()
      setTimeout(() => {
        if (ui.screen === 'battle' && match.phase === 'ended') showResultModal()
      }, 650)
    }
  }
}

function scheduleAiTurn() {
  const movePlan = chooseAiMove(match, match.rng)
  ui.aiPending = {
    movePlan,
    shotPlan: null,
    stage: 'think', // 'think' -> 'move' -> 'solve' -> 'aim' -> 'fire'
    timer: 0.42,
    movedLeft: movePlan.moveDist,
  }
}

function stepAi(dt) {
  if (!ui.aiPending || ui.screen !== 'battle' || ui.paused || match.phase !== 'aim' || match.activeIndex !== 1) return
  const tk = getActiveTank(match)
  if (tk.falling) return
  const ai = ui.aiPending
  ai.timer -= dt
  if (ai.timer > 0) return

  if (ai.stage === 'think') {
    setTankFacing(match, ai.movePlan.facing)
    ai.stage = ai.movedLeft > 0 ? 'move' : 'solve'
    ai.timer = 0.08
    updateHud()
  } else if (ai.stage === 'move') {
    const step = Math.min(4, ai.movedLeft)
    if (step > 0 && moveActiveTank(match, ai.movePlan.moveDir, step)) {
      ai.movedLeft -= step
      ai.timer = 0.05
      updateHud()
    } else {
      ai.stage = 'solve'
      ai.timer = 0.1
    }
  } else if (ai.stage === 'solve') {
    // Solve ballistics AFTER movement using exact post-move tank position and slope!
    ai.shotPlan = chooseAiShot(match, match.aiLevel, match.rng)
    setTankFacing(match, ai.shotPlan.facing)
    selectWeapon(match, ai.shotPlan.weaponIndex)
    for (const itemId of ai.shotPlan.items) {
      if (toggleItem(match, itemId) && itemId === 'repair') sound.repair()
    }
    ai.stage = 'aim'
    ai.timer = 0.1
    updateHud()
  } else if (ai.stage === 'aim') {
    setTankFacing(match, ai.shotPlan.facing)
    const diff = ai.shotPlan.angle - tk.angle
    if (Math.abs(diff) <= 3) {
      setAngle(match, ai.shotPlan.angle)
      ai.stage = 'fire'
      ai.timer = 0.24
    } else {
      adjustAngle(match, diff > 0 ? 3 : -3)
      ai.timer = 0.03
    }
    updateHud()
  } else if (ai.stage === 'fire') {
    const wpn = tk.spec.weapons[tk.weaponIndex]
    const lv = launchVector(tk, tk.angle, ai.shotPlan.power, wpn)
    if (fireShot(match, ai.shotPlan.power)) {
      renderer.spawnMuzzleFlash(lv.x, lv.y, lv.worldRad, wpn.trail)
    }
    ui.aiPending = null
    updateHud()
  }
}

// 100% conflict-free touch & mouse drag-to-pan across the ENTIRE battlefield canvas!
// (Aiming uses the dedicated bottom console -/+ buttons and keyboard arrows, so dragging never misfires or twists aim.)
let canvasDrag = null
canvas.onpointerdown = e => {
  if (ui.screen !== 'battle' || ui.paused) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  sound.unlock()
  const rect = canvas.getBoundingClientRect()
  const sx = e.clientX - rect.left
  const sy = e.clientY - rect.top
  canvas.setPointerCapture?.(e.pointerId)
  canvas.classList.add('dragging')
  renderer.setDragging(true)
  canvasDrag = { id: e.pointerId, lastX: sx, lastY: sy, lastT: performance.now(), vx: 0, vy: 0 }
}
canvas.onpointermove = e => {
  if (!canvasDrag || e.pointerId !== canvasDrag.id) return
  const rect = canvas.getBoundingClientRect()
  const sx = e.clientX - rect.left
  const sy = e.clientY - rect.top
  const now = performance.now()
  const dx = sx - canvasDrag.lastX
  const dy = sy - canvasDrag.lastY
  const dtSec = Math.max(0.008, (now - canvasDrag.lastT) / 1000)
  canvasDrag.vx = canvasDrag.vx * 0.45 + (dx / dtSec) * 0.55
  canvasDrag.vy = canvasDrag.vy * 0.45 + (dy / dtSec) * 0.55
  canvasDrag.lastX = sx
  canvasDrag.lastY = sy
  canvasDrag.lastT = now
  if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
    renderer.panBy(dx, dy)
    el('scout-btn').setAttribute('aria-pressed', 'false')
  }
}
const endCanvasDrag = e => {
  if (!canvasDrag || (e && e.pointerId !== canvasDrag.id)) return
  const stale = performance.now() - canvasDrag.lastT > 90
  const vx = (stale || saved.reducedMotion) ? 0 : canvasDrag.vx
  const vy = (stale || saved.reducedMotion) ? 0 : canvasDrag.vy
  canvasDrag = null
  canvas.classList.remove('dragging')
  renderer.setDragging(false, vx, vy)
}
canvas.onpointerup = endCanvasDrag
canvas.onpointercancel = endCanvasDrag
canvas.addEventListener('wheel', e => {
  if (ui.screen !== 'battle' || ui.paused) return
  e.preventDefault()
  renderer.zoomBy(e.deltaY < 0 ? 1.09 : 0.92)
  el('scout-btn').setAttribute('aria-pressed', 'false')
}, { passive: false })

// Interactive real-time minimap: tap or drag anywhere to pan camera immediately
const miniCanvas = el('minimap')
let miniDragId = null
function scrubMinimap(e) {
  const rect = miniCanvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
  renderer.panToWorld(match, nx * WORLD_W, ny * WORLD_H)
  el('scout-btn').setAttribute('aria-pressed', 'false')
}
miniCanvas.onpointerdown = e => {
  if (ui.screen !== 'battle' || ui.paused) return
  e.stopPropagation()
  e.preventDefault()
  sound.unlock()
  miniDragId = e.pointerId
  miniCanvas.setPointerCapture?.(e.pointerId)
  scrubMinimap(e)
}
miniCanvas.onpointermove = e => {
  if (miniDragId === null || e.pointerId !== miniDragId) return
  e.stopPropagation()
  scrubMinimap(e)
}
const endMiniDrag = e => {
  if (miniDragId === null || (e && e.pointerId !== miniDragId)) return
  miniDragId = null
}
miniCanvas.onpointerup = endMiniDrag
miniCanvas.onpointercancel = endMiniDrag
miniCanvas.onkeydown = e => {
  if (ui.screen !== 'battle' || ui.paused) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    e.stopPropagation()
    sound.click()
    const foe = match.tanks[1 - match.activeIndex]
    if (foe && foe.alive) {
      renderer.panToWorld(match, foe.x, foe.y - 24)
      el('scout-btn').setAttribute('aria-pressed', 'false')
    }
  }
}

// Clickable off-screen tank jump pills (tap to glide straight to enemy or back to your tank!)
const jumpPills = [el('jump-p0'), el('jump-p1')]
jumpPills.forEach((btn, idx) => {
  btn.onclick = e => {
    e.stopPropagation()
    if (ui.screen !== 'battle' || ui.paused) return
    sound.click()
    const tk = match.tanks[idx]
    if (!tk || !tk.alive) return
    if (idx === match.activeIndex) {
      focusActiveTank()
    } else {
      renderer.panToWorld(match, tk.x, tk.y - 24)
      el('scout-btn').setAttribute('aria-pressed', 'false')
    }
    canvas.focus({ preventScroll: true })
  }
})

function updateJumpPills() {
  if (ui.screen !== 'battle' || match.phase !== 'aim') {
    jumpPills[0].hidden = true
    jumpPills[1].hidden = true
    return
  }
  const states = renderer.getTankScreenStates(match)
  const arenaRect = canvas.parentElement?.getBoundingClientRect()
  const arenaH = arenaRect?.height || 400
  const arenaTop = arenaRect?.top || 0
  const hudEl = el('top-hud')
  const bannerEl = el('banner-status')
  const miniWrap = el('minimap-wrap')
  const hudBottom = hudEl && !hudEl.hidden ? Math.max(0, hudEl.getBoundingClientRect().bottom - arenaTop) : 64
  const bannerBottom = bannerEl && bannerEl.textContent
    ? Math.max(0, bannerEl.getBoundingClientRect().bottom - arenaTop)
    : 0
  const miniTop = miniWrap && !miniWrap.hidden
    ? miniWrap.getBoundingClientRect().top - arenaTop
    : arenaH - 10
  // Keep pills clear of #top-hud (and #banner-status on narrow viewports where center banner can reach edges)
  const narrowBannerClear = (arenaRect?.width || 800) <= 520 && bannerBottom > 0 ? bannerBottom + 6 : 0
  const topMin = Math.max(72, Math.ceil(Math.max(hudBottom + 8, narrowBannerClear)))

  const placed = []
  for (let i = 0; i < 2; i++) {
    const st = states[i]
    const btn = jumpPills[i]
    if (!st || !st.alive || !st.offscreen) {
      btn.hidden = true
      continue
    }
    const tag = match.mode === 'versus'
      ? (i === 0 ? W('p1Short') : W('p2Short'))
      : (i === 0 ? W('meShort') : W('foeShort'))
    const distPart = st.distM > 0 ? ` ${st.distM}m` : ''
    const text = st.side === 'right' ? `${tag}${distPart} ▶` : `◀ ${tag}${distPart}`
    if (btn.textContent !== text) btn.textContent = text
    btn.setAttribute('aria-label', `${tag} ${W('jumpFocus')}`)
    btn.classList.toggle('right', st.side === 'right')
    btn.classList.toggle('left', st.side === 'left')
    const maxBottom = st.side === 'right' ? miniTop - 52 : arenaH - 52
    const maxTop = Math.max(topMin, Math.floor(maxBottom))
    let y = Math.max(topMin, Math.min(maxTop, Math.round(st.y - 22)))
    // Prevent two off-screen pills on the same edge from colliding vertically
    for (const prev of placed) {
      if (prev.side === st.side && Math.abs(y - prev.y) < 50) {
        y = prev.y + 50 <= maxTop ? prev.y + 50 : Math.max(topMin, prev.y - 50)
      }
    }
    btn.style.top = `${y}px`
    btn.hidden = false
    placed.push({ side: st.side, y })
  }
}

// Top HUD buttons
el('scout-btn').onclick = () => {
  sound.click()
  const on = renderer.toggleScout()
  el('scout-btn').setAttribute('aria-pressed', String(on))
  canvas.focus({ preventScroll: true })
}
el('pause-btn').onclick = () => {
  sound.click()
  openPauseModal()
}
el('modal').addEventListener('cancel', e => {
  e.preventDefault()
  if (ui.screen === 'battle' && match.phase !== 'ended') {
    resumeBattle()
  }
})

window.addEventListener('blur', () => {
  keysDown.clear()
  heldButtons.clear()
  canvasDrag = null
  miniDragId = null
  canvas.classList.remove('dragging')
  renderer.setDragging(false, 0, 0)
  if (ui.charging) cancelCharge()
})

// Keyboard controls (Classic Fortress!)
const keysDown = new Set()
window.addEventListener('keydown', e => {
  if (ui.screen !== 'battle') return
  const k = e.key
  if (k === 'Escape') {
    if (ui.charging) { e.preventDefault(); cancelCharge(); return }
    if (ui.paused) { e.preventDefault(); resumeBattle(); return }
    if (match.phase !== 'ended') { e.preventDefault(); openPauseModal(); return }
  }
  if ((k === 'p' || k === 'P') && match.phase !== 'ended') {
    e.preventDefault()
    if (ui.paused) resumeBattle()
    else openPauseModal()
    return
  }
  if (ui.paused) return
  if (k === 'Tab') {
    e.preventDefault()
    const on = renderer.toggleScout()
    el('scout-btn').setAttribute('aria-pressed', String(on))
    return
  }
  if (!isHumanTurn()) return

  if (k === ' ' || e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat && !ui.charging) { sound.unlock(); beginCharge() }
    return
  }
  if (k === '1') { sound.click(); selectWeapon(match, 0); updateHud(); return }
  if (k === '2') { sound.click(); selectWeapon(match, 1); updateHud(); return }
  if (k === 'q' || k === 'Q') { if (toggleItem(match, 'double')) { sound.click(); updateHud() } return }
  if (k === 'e' || k === 'E') { if (toggleItem(match, 'power')) { sound.click(); updateHud() } return }
  if (k === 'r' || k === 'R') { if (toggleItem(match, 'teleport')) { sound.click(); updateHud() } return }
  if (k === 't' || k === 'T') { if (toggleItem(match, 'repair')) { sound.repair(); updateHud() } return }

  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S'].includes(k)) {
    e.preventDefault()
    const lk = k.toLowerCase()
    const isFresh = !keysDown.has(lk)
    keysDown.add(lk)
    if (isFresh && !ui.charging) {
      focusActiveTank()
      holdTimer = HOLD_INITIAL_DELAY
      let changed = false
      if (lk === 'arrowleft' || lk === 'a') {
        if (moveActiveTank(match, -1, 2.5)) { sound.move(); changed = true }
        else if (setTankFacing(match, -1)) changed = true
      } else if (lk === 'arrowright' || lk === 'd') {
        if (moveActiveTank(match, 1, 2.5)) { sound.move(); changed = true }
        else if (setTankFacing(match, 1)) changed = true
      } else if (lk === 'arrowup' || lk === 'w') {
        if (adjustAngle(match, 1)) { sound.tick(0.7); changed = true }
      } else if (lk === 'arrowdown' || lk === 's') {
        if (adjustAngle(match, -1)) { sound.tick(0.2); changed = true }
      }
      if (changed) updateHud()
    }
  }
})

window.addEventListener('keyup', e => {
  keysDown.delete(e.key.toLowerCase())
  if ((e.key === ' ' || e.code === 'Space') && ui.charging) {
    e.preventDefault()
    releaseCharge()
  }
})

// Resize handling
function handleResize() {
  const arena = canvas.parentElement
  if (!arena) return
  renderer.resize(arena.clientWidth, arena.clientHeight)
  const wantMode = computeDeckMode()
  if (ui.screen === 'battle' && wantMode !== ui.deckMode) {
    buildDeckLayout()
  } else if (ui.screen === 'battle') {
    updateHud()
  }
}
window.addEventListener('resize', handleResize)

// Main animation loop
let lastTs = performance.now()
let acc = 0
let simTime = 0

function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000)
  lastTs = ts

  if (!ui.paused) {
    simTime += dt
    if (ui.statusTimer > 0) {
      ui.statusTimer -= dt
      if (ui.statusTimer <= 0) {
        ui.statusFn = null
        el('banner-status').textContent = ''
      }
    }
  }

  if (ui.screen === 'battle' && !ui.paused) {
    // Continuous keyboard / hold-button movement & angle stepping
    const anyHeld = keysDown.size > 0 || heldButtons.size > 0
    if (isHumanTurn() && !ui.charging && anyHeld) {
      holdTimer += dt
      if (holdTimer >= 0.045) {
        holdTimer = 0
        let acted = false
        let changed = false
        if (keysDown.has('arrowleft') || keysDown.has('a') || heldButtons.has('left')) {
          acted = true
          changed = moveActiveTank(match, -1, 2.5) || setTankFacing(match, -1) || changed
        }
        if (keysDown.has('arrowright') || keysDown.has('d') || heldButtons.has('right')) {
          acted = true
          changed = moveActiveTank(match, 1, 2.5) || setTankFacing(match, 1) || changed
        }
        if (keysDown.has('arrowup') || keysDown.has('w') || heldButtons.has('angUp')) {
          acted = true
          changed = adjustAngle(match, 1) || changed
        }
        if (keysDown.has('arrowdown') || keysDown.has('s') || heldButtons.has('angDown')) {
          acted = true
          changed = adjustAngle(match, -1) || changed
        }
        if (acted) focusActiveTank()
        if (changed) updateHud()
      }
    } else if (!anyHeld) {
      holdTimer = 0
    }

    // Power gauge smooth oscillation while charging
    if (ui.charging) {
      ui.chargePower += ui.chargeDir * dt * CHARGE_RATE
      if (ui.chargePower >= 1.0) { ui.chargePower = 1.0; ui.chargeDir = -1 }
      if (ui.chargePower <= 0.08) { ui.chargePower = 0.08; ui.chargeDir = 1 }
      updateChargeUi()
    }

    stepAi(dt)

    acc += dt
    while (acc >= FIXED_DT) {
      advanceProjectileStep(match)
      acc -= FIXED_DT
    }
    consumeEvents()
  }

  const guide = currentGuide()
  updateRangeUi(guide)
  renderer.render(match, {
    dt: ui.paused ? 0 : dt,
    guide,
    charging: ui.charging,
    lang,
    words: WORDS,
    tSec: simTime,
    isBackdrop: ui.screen !== 'battle',
    reducedMotion: saved.reducedMotion,
  })
  if (ui.screen === 'battle') {
    renderer.renderMinimap(miniCanvas, match, simTime, guide)
    updateJumpPills()
  }
  requestAnimationFrame(loop)
}

// Language switching integration (preserves active battle state & translates live banners!)
language(() => {
  updateAriaLabels()
  if (ui.statusTimer > 0 && ui.statusFn) {
    el('banner-status').textContent = ui.statusFn()
  }
  if (ui.screen === 'title' || ui.screen === 'setup') {
    renderTitlePanel()
  } else {
    buildDeckLayout()
    updateHud()
    if (el('modal').open && ui.paused) openPauseModal()
    if (el('modal').open && match.phase === 'ended') showResultModal()
  }
})
// Keep privacy consent widget inside the dialog so it never sits orphaned behind #board
el('privacy').append(statsBox)

// Expose clean diagnostic hook for automated browser verification
globalThis.__cannonCrest = {
  get match() { return match },
  get ui() { return ui },
  get saved() { return saved },
  get cam() { return renderer.cam },
  get sheetReady() { return Boolean(renderer.sheet.complete && renderer.sheet.naturalWidth > 0) },
  startBattle,
  panToWorld: (x, y) => renderer.panToWorld(match, x, y),
  resetPan: () => focusActiveTank(),
  fire: p => fireShot(match, p),
  step: n => { for (let i = 0; i < n; i++) advanceProjectileStep(match); consumeEvents(); updateHud() },
}

handleResize()
renderTitlePanel()
requestAnimationFrame(loop)
