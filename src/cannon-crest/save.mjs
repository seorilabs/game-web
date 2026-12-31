// Safe localStorage persistence for Cannon Crest (seori:cannon-crest:v1).
import {STAGES} from './stages.mjs'
import {TANKS} from './tanks.mjs'

export const STORAGE_KEY = 'seori:cannon-crest:v1'
const VALID_STAGE_IDS = new Set(STAGES.map(s => s.id))
const VALID_TANK_IDS = new Set(TANKS.map(t => t.id))

export const DEFAULT_STATE = Object.freeze({
  version: 1,
  selectedTank: 'ironclad',
  clearedStages: [],
  bestCampaignScore: 0,
  bestStageScores: {},
  sound: true,
  guide: true,
  reducedMotion: false,
})

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

function sanitize(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_STATE, clearedStages: [], bestStageScores: {} }
  const cleared = Array.isArray(raw.clearedStages)
    ? [...new Set(raw.clearedStages.filter(s => typeof s === 'string' && VALID_STAGE_IDS.has(s)))].slice(0, STAGES.length)
    : []
  const bestStageScores = {}
  if (raw.bestStageScores && typeof raw.bestStageScores === 'object') {
    for (const [k, v] of Object.entries(raw.bestStageScores)) {
      if (typeof k === 'string' && VALID_STAGE_IDS.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        bestStageScores[k] = Math.round(v)
      }
    }
  }
  return {
    version: 1,
    selectedTank: typeof raw.selectedTank === 'string' && VALID_TANK_IDS.has(raw.selectedTank) ? raw.selectedTank : DEFAULT_STATE.selectedTank,
    clearedStages: cleared,
    bestCampaignScore: typeof raw.bestCampaignScore === 'number' && Number.isFinite(raw.bestCampaignScore) && raw.bestCampaignScore >= 0
      ? Math.round(raw.bestCampaignScore)
      : 0,
    bestStageScores,
    sound: typeof raw.sound === 'boolean' ? raw.sound : true,
    guide: typeof raw.guide === 'boolean' ? raw.guide : true,
    reducedMotion: typeof raw.reducedMotion === 'boolean' ? raw.reducedMotion : false,
  }
}

export function loadState(storage) {
  try {
    const store = resolveStorage(storage)
    const text = store?.getItem?.(STORAGE_KEY)
    if (!text) return sanitize(null)
    return sanitize(JSON.parse(text))
  } catch {
    return sanitize(null)
  }
}

export function saveState(storage, state) {
  try {
    const store = resolveStorage(storage)
    if (!store?.setItem) return false
    store.setItem(STORAGE_KEY, JSON.stringify(sanitize(state)))
    return true
  } catch {
    return false
  }
}
