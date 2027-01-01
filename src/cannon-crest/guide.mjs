// Aim guide: predicts where the armed shot lands and which power range reaches the rival.
import {WORLD_W, WORLD_H} from './terrain.mjs'
import {GRAVITY, WIND_ACCEL, FIXED_DT, MAX_FLIGHT_SECONDS, launchVector, estimateTerrainNormal} from './physics.mjs'

const MIN_POWER = 0.08
const SWEEP_STEP = 0.04
const EDGE_STEP = 0.01
const TANK_HIT_SQ = 22 * 22
const PATH_EVERY = 4 // one guide dot candidate per 4 physics steps

// Flies the armed shot with the same rules as rules.mjs, without touching the match.
// impacts[0] belongs to the main shell; split warheads follow.
const distSq = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by)

export function predictVolley(match, power) {
  const tank = match.tanks[match.activeIndex]
  const weapon = tank.spec.weapons[tank.weaponIndex]
  const warp = match.armed.teleport
  const v = launchVector(tank, tank.angle, power, weapon)
  const shells = [{ x: v.x, y: v.y, vx: v.vx, vy: v.vy, t: 0, sub: false, split: false, dropped: false, bounced: false }]
  const points = []
  const impacts = []

  for (let n = 0; n < shells.length; n++) {
    const p = shells[n]
    let impact = null
    for (let step = 1; !impact; step++) {
      p.t += FIXED_DT
      if (!warp && weapon.kind === 'cluster3' && !p.sub && !p.split && p.vy > 15 && p.t > 0.25) {
        p.split = true
        for (const dvx of [-92, 92]) shells.push({ ...p, vx: p.vx + dvx, vy: p.vy - 36, sub: true })
      }
      if (!warp && weapon.kind === 'skydrop' && !p.dropped && p.vy > 35 && p.t > 0.35) {
        p.dropped = true
        p.vx *= 0.05
        p.vy = 435
      }
      const windAx = match.wind * WIND_ACCEL * (weapon.windFactor ?? 1)
      p.vx += (p.dropped ? windAx * 0.15 : windAx) * FIXED_DT
      p.vy += GRAVITY * FIXED_DT

      const subSteps = Math.max(2, Math.ceil((Math.sqrt(p.vx * p.vx + p.vy * p.vy) * FIXED_DT) / 4))
      const dt = FIXED_DT / subSteps
      for (let s = 0; s < subSteps; s++) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.x < -70 || p.x > WORLD_W + 70 || p.y > WORLD_H + 60 || p.t > MAX_FLIGHT_SECONDS) {
          impact = { x: p.x, y: p.y, out: true }
          break
        }
        if (!warp && match.tanks.some(tk => tk.alive && (tk !== tank || p.t >= 0.2) && distSq(p.x, p.y, tk.x, tk.y - 16) <= TANK_HIT_SQ)) {
          impact = { x: p.x, y: p.y, out: false }
          break
        }
        if (p.y >= 0 && match.terrain.isSolid(p.x, p.y) && !(p.hole && distSq(p.x, p.y, p.hole.x, p.hole.y) <= p.hole.rSq)) {
          if (!warp && weapon.kind === 'bounce3' && !p.sub && !p.bounced) {
            const { nx, ny } = estimateTerrainNormal(match.terrain, p.x, p.y)
            const dot = p.vx * nx + p.vy * ny
            p.vx = (p.vx - 2 * dot * nx) * 0.62
            p.vy = Math.min(-150, (p.vy - 2 * dot * ny) * 0.62)
            p.x += nx * 6
            p.y += ny * 6
            p.bounced = true
            for (const spread of [-82, 82]) shells.push({ ...p, vx: p.vx + spread, vy: p.vy - 28, sub: true })
            break
          }
          // The first contact only drills a hole; the shell goes on through it
          if (!warp && weapon.kind === 'pierce' && !p.hole) {
            p.hole = { x: p.x, y: p.y, rSq: Math.round(weapon.crater * 0.72 * (match.armed.power ? 1.35 : 1)) ** 2 }
            const v = Math.max(1, Math.sqrt(p.vx * p.vx + p.vy * p.vy))
            p.x += (p.vx / v) * 16
            p.y += (p.vy / v) * 16
            continue
          }
          impact = { x: p.x, y: p.y, out: false }
          break
        }
      }
      if (n === 0 && !impact && step % PATH_EVERY === 0) points.push({ x: p.x, y: p.y })
    }
    impacts.push(impact)
  }
  return { points, impacts }
}

function blastRadius(match) {
  const tank = match.tanks[match.activeIndex]
  return tank.spec.weapons[tank.weaponIndex].radius * (match.armed.power ? 1.35 : 1)
}

// Landing zones of every warhead that stays on the map. A zone that damages the rival comes first.
function landingZones(match, impacts) {
  const foe = match.tanks[1 - match.activeIndex]
  const warp = match.armed.teleport
  const r = warp ? 30 : blastRadius(match)
  return impacts.filter(i => !i.out)
    .map(i => ({ x: i.x, y: i.y, r, hit: !warp && distSq(i.x, i.y, foe.x, foe.y - 16) <= (r + 20) ** 2 }))
    .sort((p, q) => q.hit - p.hit)
}

// Power ranges (0..1) that damage the rival at the current angle, weapon, and wind.
export function powerBands(match) {
  if (match.armed.teleport) return []
  const hits = p => Boolean(landingZones(match, predictVolley(match, p).impacts)[0]?.hit)
  // Walks from a hit towards a miss and returns the last power that still hits
  const edge = (from, dir) => {
    let p = from
    for (let i = 1; i < SWEEP_STEP / EDGE_STEP; i++) {
      const next = from + dir * i * EDGE_STEP
      if (next < MIN_POWER || next > 1 || !hits(next)) break
      p = next
    }
    return p
  }
  const bands = []
  let open = null
  for (let p = MIN_POWER; p <= 1.0001; p += SWEEP_STEP) {
    if (hits(p)) {
      if (!open) bands.push(open = { from: edge(p, -1), to: p })
      open.to = p
    } else if (open) {
      open.to = edge(open.to, 1)
      open = null
    }
  }
  return bands.map(b => ({ from: Math.max(0.07, b.from - EDGE_STEP / 2), to: Math.min(1, b.to + EDGE_STEP / 2) }))
}

export const widestBand = bands => bands.reduce((best, b) => (!best || b.to - b.from > best.to - best.from ? b : best), null)

// Everything the HUD and renderer need. Without a charge it previews the shot that reaches the rival,
// or full power when this angle cannot reach.
export function aimGuide(match, chargePower = 0, bands = powerBands(match)) {
  const tank = match.tanks[match.activeIndex]
  const best = widestBand(bands)
  const idlePower = best ? (best.from + best.to) / 2 : match.armed.teleport ? (tank.lastPower ?? 0.62) : 1
  const power = chargePower > 0 ? chargePower : idlePower
  const { points, impacts } = predictVolley(match, power)
  const zones = landingZones(match, impacts)
  return { bands, power, points, zones, onTarget: Boolean(zones[0]?.hit) }
}
