// Deterministic ballistic physics, special projectile behaviors, and impact resolution.
import {WORLD_W, WORLD_H} from './terrain.mjs'

export const GRAVITY = 520
export const WIND_ACCEL = 8.4
export const FIXED_DT = 1 / 60
export const MAX_FLIGHT_SECONDS = 9.0
export const HIGH_ANGLE_DEG = 65
export const HIGH_ANGLE_AIR_SEC = 2.4

export function createRng(seed = 1) {
  let s = (seed >>> 0) || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function launchVector(tank, angleDeg, power, weapon) {
  // Effective launch angle combines chassis slope and barrel elevation relative to facing!
  // For facing +1 (right): world angle = -angleRad + slope
  // For facing -1 (left):  world angle = Math.PI + angleRad + slope
  const elevRad = (angleDeg * Math.PI) / 180
  const worldRad = tank.facing > 0 ? (-elevRad + tank.slope) : (Math.PI + elevRad + tank.slope)
  const clampedPower = Math.max(0.08, Math.min(1.0, power))
  const speed = weapon.speed * (0.24 + 0.76 * clampedPower)
  const muzzleDist = (tank.spec?.barrel?.len ?? 28) + 6
  const localPx = (tank.spec?.barrel?.pivotX ?? 11) * tank.facing
  const localPy = tank.spec?.barrel?.pivotY ?? -30
  const cosS = Math.cos(tank.slope), sinS = Math.sin(tank.slope)
  const pivotX = tank.x + localPx * cosS - localPy * sinS
  const pivotY = tank.y + localPx * sinS + localPy * cosS
  const startX = pivotX + Math.cos(worldRad) * muzzleDist
  const startY = pivotY + Math.sin(worldRad) * muzzleDist
  return {
    x: startX,
    y: startY,
    vx: Math.cos(worldRad) * speed,
    vy: Math.sin(worldRad) * speed,
    worldRad,
    effectiveDeg: Math.abs(Math.sin(worldRad)) >= 0.999 ? 90 : Math.round((Math.asin(Math.max(-1, Math.min(1, -Math.sin(worldRad)))) * 180) / Math.PI),
  }
}

// Lightweight headless trajectory simulator used both for unit tests and AI ballistic solving.
export function simulateShot({ terrain, x, y, angleDeg, power, facing = 1, slope = 0, wind = 0, weapon, targetTank = null, tankSpec = null }) {
  const barrel = tankSpec?.barrel ?? { pivotX: 11, pivotY: -30, len: 28 }
  const dummyTank = { x, y: tankSpec ? y : y + 22, facing, slope, spec: { barrel } }
  const v = launchVector(dummyTank, angleDeg, power, weapon)
  let px = v.x, py = v.y, vx = v.vx, vy = v.vy
  const windF = weapon.windFactor ?? 1.0
  const windAx = wind * WIND_ACCEL * windF
  let airTime = 0
  let dropped = false
  let minTargetDist = Infinity
  let closestX = px, closestY = py
  const maxSteps = Math.ceil(MAX_FLIGHT_SECONDS / FIXED_DT)

  for (let i = 0; i < maxSteps; i++) {
    airTime += FIXED_DT
    if (weapon.kind === 'skydrop' && !dropped && vy > 35 && airTime > 0.35) {
      dropped = true
      vx *= 0.05
      vy = 430
    }
    vx += (dropped ? windAx * 0.15 : windAx) * FIXED_DT
    vy += GRAVITY * FIXED_DT
    px += vx * FIXED_DT
    py += vy * FIXED_DT

    if (targetTank) {
      const d = Math.hypot(px - targetTank.x, py - (targetTank.y - 16))
      if (d < minTargetDist) {
        minTargetDist = d
        closestX = px
        closestY = py
      }
      if (d <= 22) {
        return {
          hit: true,
          hitTank: true,
          impactX: px,
          impactY: py,
          airTime,
          minTargetDist: d,
          highAngle: angleDeg >= HIGH_ANGLE_DEG || airTime >= HIGH_ANGLE_AIR_SEC,
        }
      }
    }

    if (px < -60 || px > WORLD_W + 60 || py > WORLD_H + 50) {
      return {
        hit: false,
        hitTank: false,
        impactX: px,
        impactY: py,
        airTime,
        minTargetDist,
        closestX,
        closestY,
        highAngle: angleDeg >= HIGH_ANGLE_DEG || airTime >= HIGH_ANGLE_AIR_SEC,
      }
    }

    if (py >= 0 && terrain.isSolid(px, py)) {
      return {
        hit: true,
        hitTank: false,
        impactX: px,
        impactY: py,
        airTime,
        minTargetDist,
        closestX,
        closestY,
        highAngle: angleDeg >= HIGH_ANGLE_DEG || airTime >= HIGH_ANGLE_AIR_SEC,
      }
    }
  }
  return {
    hit: false,
    hitTank: false,
    impactX: px,
    impactY: py,
    airTime,
    minTargetDist,
    closestX,
    closestY,
    highAngle: angleDeg >= HIGH_ANGLE_DEG || airTime >= HIGH_ANGLE_AIR_SEC,
  }
}

// Compute approximate surface normal around an impact point (for bounce3 reflection).
export function estimateTerrainNormal(terrain, x, y) {
  let nx = 0, ny = 0
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (dx === 0 && dy === 0) continue
      if (terrain.isSolid(x + dx, y + dy)) {
        nx -= dx
        ny -= dy
      }
    }
  }
  const len = Math.hypot(nx, ny)
  if (len < 0.001) return { nx: 0, ny: -1 }
  return { nx: nx / len, ny: ny / len }
}

// Short barrel preview dots (shows initial ~16% of arc without spoiling landing spot).
export function computeAimPreview(tank, angleDeg, power, wind, weapon, steps = 9) {
  const previewPower = Math.max(0.35, power || 0.62)
  const v = launchVector(tank, angleDeg, previewPower, weapon)
  const windAx = wind * WIND_ACCEL * (weapon.windFactor ?? 1.0)
  const pts = []
  let px = v.x, py = v.y, vx = v.vx, vy = v.vy
  const stepDt = 0.042
  for (let i = 1; i <= steps; i++) {
    vx += windAx * stepDt
    vy += GRAVITY * stepDt
    px += vx * stepDt
    py += vy * stepDt
    pts.push({ x: px, y: py, t: i / steps })
  }
  return pts
}
