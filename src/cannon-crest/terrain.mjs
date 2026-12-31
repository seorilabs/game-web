// 1400x700 2D pixel-mask destructible terrain engine.
// Supports floating sky islands, arches, pillars, caves, circular craters, and slope angles.
export const WORLD_W = 1400
export const WORLD_H = 700

export function createTerrain(stageId) {
  const mask = new Uint8Array(WORLD_W * WORLD_H)
  const craters = []
  let revision = 0

  const setSolid = (x, y, v = 1) => {
    if (x >= 0 && x < WORLD_W && y >= 0 && y < WORLD_H) mask[y * WORLD_W + x] = v
  }
  const fillColumn = (x, yTop, yBot) => {
    const x0 = Math.max(0, Math.min(WORLD_W - 1, x | 0))
    const a = Math.max(0, yTop | 0)
    const b = Math.min(WORLD_H - 1, yBot | 0)
    for (let y = a; y <= b; y++) mask[y * WORLD_W + x0] = 1
  }
  const fillRect = (x0, y0, w, h, radius = 0) => {
    const rx0 = Math.max(0, x0 | 0), ry0 = Math.max(0, y0 | 0)
    const rx1 = Math.min(WORLD_W - 1, (x0 + w) | 0), ry1 = Math.min(WORLD_H - 1, (y0 + h) | 0)
    for (let y = ry0; y <= ry1; y++) {
      for (let x = rx0; x <= rx1; x++) {
        if (radius > 0) {
          const dx = Math.max(rx0 + radius - x, 0, x - (rx1 - radius))
          const dy = Math.max(ry0 + radius - y, 0, y - (ry1 - radius))
          if (dx * dx + dy * dy > radius * radius) continue
        }
        mask[y * WORLD_W + x] = 1
      }
    }
  }

  if (stageId === 'twin-hills') {
    for (let x = 0; x < WORLD_W; x++) {
      const t = x / WORLD_W
      // Classic U-valley with gentle sunlit twin hills and broad landing flats
      const valley = Math.cos((t - 0.5) * Math.PI * 2) * 58
      const rim = t < 0.14 ? (0.14 - t) * 160 : t > 0.86 ? (t - 0.86) * 160 : 0
      const ripple = Math.sin(t * Math.PI * 6) * 10 + Math.cos(t * Math.PI * 11) * 5
      const yTop = Math.round(418 + valley - rim + ripple)
      fillColumn(x, yTop, WORLD_H - 1)
    }
  } else if (stageId === 'sky-bridge') {
    for (let x = 60; x < WORLD_W - 60; x++) {
      const t = (x - 60) / (WORLD_W - 120)
      let yTop = 412 - Math.cos((t - 0.5) * Math.PI * 2) * 32
      if (t < 0.22) yTop -= (0.22 - t) * 110
      if (t > 0.78) yTop -= (t - 0.78) * 110
      yTop += Math.sin(t * Math.PI * 7) * 6

      const arch = Math.sin(t * Math.PI)
      const leftRoot = Math.exp(-Math.pow((t - 0.16) / 0.125, 2)) * 188
      const rightRoot = Math.exp(-Math.pow((t - 0.84) / 0.125, 2)) * 188
      const bridgeThick = 62 - arch * 20
      let yBot = yTop + bridgeThick + leftRoot + rightRoot + Math.sin(t * 25) * 8 + Math.cos(t * 43) * 5
      if (t < 0.03) yBot = yTop + 26 + t * 800
      if (t > 0.97) yBot = yTop + 26 + (1 - t) * 800
      fillColumn(x, yTop, Math.min(WORLD_H - 36, yBot))
    }
  } else if (stageId === 'needle-canyon') {
    // Four tall floating/cliff sandstone spires separated by deep bungee chasms!
    const pillars = [
      { cx: 215, hw: 145, topY: 385, taper: 0.25 },
      { cx: 525, hw: 88, topY: 425, taper: 0.34 },
      { cx: 875, hw: 88, topY: 412, taper: 0.34 },
      { cx: 1185, hw: 145, topY: 380, taper: 0.25 },
    ]
    for (const p of pillars) {
      for (let x = p.cx - p.hw; x <= p.cx + p.hw; x++) {
        const u = (x - p.cx) / p.hw
        const topY = Math.round(p.topY + u * u * 18 + Math.sin(x * 0.05) * 4)
        const depth = (1 - u * u * p.taper) * 265 + Math.sin(x * 0.09) * 9
        fillColumn(x, topY, Math.min(WORLD_H - 22, topY + depth))
      }
    }
  } else if (stageId === 'citadel-wall') {
    // Two terraced keeps reaching full edges + towering symmetric central bastion wall + breakable side moats
    for (let x = 0; x < WORLD_W; x++) {
      let yTop = 452
      let yBot = WORLD_H - 1
      if (x < 390) {
        yTop = 396 + Math.sin(x * 0.025) * 6
        if (x < 95) yTop -= (95 - x) * 0.35
      } else if (x < 495) {
        // Left moat bridge (breakable!)
        yTop = 468
        yBot = 532 + Math.sin(x * 0.08) * 6
      } else if (x < 625) {
        yTop = 452
      } else if (x <= 775) {
        // Towering symmetric central fortress wall (7 equal battlements, carvable!)
        const seg = Math.min(6, Math.floor(((x - 625) * 7) / 151))
        const battlement = seg % 2 === 0 ? 0 : 14
        yTop = 212 + battlement
      } else if (x < 905) {
        yTop = 452
      } else if (x < 1010) {
        // Right moat bridge (breakable!)
        yTop = 468
        yBot = 532 + Math.sin(x * 0.08) * 6
      } else {
        yTop = 396 + Math.sin(x * 0.025) * 6
        if (x > 1305) yTop -= (x - 1305) * 0.35
      }
      fillColumn(x, yTop, yBot)
    }
  } else {
    // tempest-crown: Multi-tiered floating sky citadel over open clouds!
    const platforms = [
      { x: 75, y: 392, w: 290, h: 122, r: 22 },
      { x: 1035, y: 392, w: 290, h: 122, r: 22 },
      { x: 470, y: 300, w: 460, h: 68, r: 18 },
      { x: 380, y: 492, w: 640, h: 62, r: 18 },
    ]
    for (const pl of platforms) fillRect(pl.x, pl.y, pl.w, pl.h, pl.r)
    // Add natural rocky stalactite undersides to each sky platform
    for (const pl of platforms) {
      for (let x = pl.x + 14; x < pl.x + pl.w - 14; x++) {
        const u = (x - (pl.x + pl.w / 2)) / (pl.w / 2)
        const extra = Math.max(0, (1 - u * u) * 34 + Math.sin(x * 0.07) * 10)
        fillColumn(x, pl.y + pl.h - 4, Math.min(WORLD_H - 30, pl.y + pl.h + extra))
      }
    }
  }

  function isSolid(x, y) {
    const xi = Math.round(x), yi = Math.round(y)
    if (xi < 0 || xi >= WORLD_W || yi < 0 || yi >= WORLD_H) return false
    return mask[yi * WORLD_W + xi] === 1
  }

  // Finds the topmost solid pixel at column x starting from startY downward (or from 0).
  function findSurfaceY(x, startY = 0) {
    const xi = Math.max(0, Math.min(WORLD_W - 1, Math.round(x)))
    const sy = Math.max(0, Math.min(WORLD_H - 1, Math.round(startY)))
    for (let y = sy; y < WORLD_H; y++) {
      if (mask[y * WORLD_W + xi] === 1) return y
    }
    return WORLD_H + 80
  }

  // Finds ground height near a tank's current y (for climbing/stepping up to maxStep px).
  function findGroundNear(x, y, maxStepUp = 18) {
    const xi = Math.max(0, Math.min(WORLD_W - 1, Math.round(x)))
    const topCheck = Math.max(0, Math.round(y - maxStepUp))
    // If the pixel at topCheck is already solid, it's a steep wall
    if (mask[topCheck * WORLD_W + xi] === 1) return null
    for (let py = topCheck; py < WORLD_H; py++) {
      if (mask[py * WORLD_W + xi] === 1) return py
    }
    return WORLD_H + 80
  }

  // Estimates terrain slope angle in radians around (x, y) clamped to [-0.72, 0.72] (~±41 deg).
  function getSlopeAngle(x, y) {
    const span = 12
    const yl = findGroundNear(x - span, y, 22)
    const yr = findGroundNear(x + span, y, 22)
    if (yl === null || yr === null || yl >= WORLD_H || yr >= WORLD_H) return 0
    const raw = Math.atan2(yr - yl, span * 2)
    return Math.max(-0.72, Math.min(0.72, raw))
  }

  function carveCircle(cx, cy, radius) {
    const r = Math.max(4, radius)
    const r2 = r * r
    const x0 = Math.max(0, Math.floor(cx - r))
    const x1 = Math.min(WORLD_W - 1, Math.ceil(cx + r))
    const y0 = Math.max(0, Math.floor(cy - r))
    const y1 = Math.min(WORLD_H - 1, Math.ceil(cy + r))
    let removed = 0
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy
      const row = y * WORLD_W
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx
        if (dx * dx + dy * dy <= r2 && mask[row + x] === 1) {
          mask[row + x] = 0
          removed++
        }
      }
    }
    craters.push({ x: cx, y: cy, r })
    revision++
    return removed
  }

  return {
    stageId,
    width: WORLD_W,
    height: WORLD_H,
    mask,
    craters,
    get revision() { return revision },
    isSolid,
    setSolid,
    findSurfaceY,
    findGroundNear,
    getSlopeAngle,
    carveCircle,
  }
}
