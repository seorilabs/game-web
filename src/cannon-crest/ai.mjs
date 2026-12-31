// Ballistic-solver AI with terrain awareness, wind compensation, item tactics, and skill scaling.
import {simulateShot} from './physics.mjs'

const ERROR_BANDS = {
  1: { angleErr: 4.5, powerErr: 0.085, itemChance: 0.25 },
  2: { angleErr: 2.6, powerErr: 0.052, itemChance: 0.5 },
  3: { angleErr: 1.5, powerErr: 0.032, itemChance: 0.72 },
  4: { angleErr: 0.9, powerErr: 0.02, itemChance: 0.88 },
}

export function chooseAiMove(match, rng = match.rng) {
  const ai = match.tanks[match.activeIndex]
  const foe = match.tanks[1 - match.activeIndex]
  const facing = foe.x >= ai.x ? 1 : -1

  let moveDir = 0
  let moveDist = 0
  if (Math.abs(ai.slope) > 0.42 && ai.fuel > 20) {
    moveDir = ai.slope > 0 ? -1 : 1
    moveDist = Math.min(24, ai.fuel * 0.45)
  } else if (rng() < 0.32 && ai.fuel > 25) {
    moveDir = rng() < 0.5 ? -1 : 1
    moveDist = 8 + Math.floor(rng() * 14)
  }

  // Avoid driving off a cliff edge! Verify ground stays solid ahead before committing move
  if (moveDir !== 0 && moveDist > 0) {
    const checkX = ai.x + moveDir * (moveDist * 1.5 + 22)
    const gy = match.terrain.findGroundNear(checkX, ai.y, 16)
    if (gy === null || gy > ai.y + 18) {
      moveDir = 0
      moveDist = 0
    }
  }
  return { facing, moveDir, moveDist }
}

export function chooseAiShot(match, level = 2, rng = match.rng) {
  const ai = match.tanks[match.activeIndex]
  const foe = match.tanks[1 - match.activeIndex]
  const band = ERROR_BANDS[level] ?? ERROR_BANDS[2]
  const facing = foe.x >= ai.x ? 1 : -1

  const candidates = []
  const minA = ai.spec.minAngle
  const maxA = ai.spec.maxAngle
  const angleStep = level >= 3 ? 4 : 6

  for (const weaponIndex of [0, 1]) {
    const weapon = ai.spec.weapons[weaponIndex]
    for (let angle = minA; angle <= maxA; angle += angleStep) {
      for (let p = 0.22; p <= 0.98; p += 0.08) {
        const res = simulateShot({
          terrain: match.terrain,
          x: ai.x,
          y: ai.y,
          angleDeg: angle,
          power: p,
          facing,
          slope: ai.slope,
          wind: match.wind,
          weapon,
          targetTank: foe,
          tankSpec: ai.spec,
        })
        const dist = res.hitTank ? 0 : Math.min(res.minTargetDist, Math.hypot(res.impactX - foe.x, res.impactY - (foe.y - 16)))
        const w2Bonus = weaponIndex === 1 && dist < 45 ? -14 : 0
        candidates.push({ weaponIndex, angle, power: p, score: dist + w2Bonus, dist, hitTank: res.hitTank })
      }
    }
  }

  candidates.sort((a, b) => a.score - b.score)
  let best = candidates[0] ?? { weaponIndex: 0, angle: Math.min(maxA, Math.max(minA, 50)), power: 0.6, dist: 200 }

  // Refine around best shot using real barrel geometry
  const refineWpn = ai.spec.weapons[best.weaponIndex]
  for (let da = -4; da <= 4; da += 1) {
    const a = Math.max(minA, Math.min(maxA, best.angle + da))
    for (let dp = -0.06; dp <= 0.06; dp += 0.015) {
      const p = Math.max(0.14, Math.min(1.0, best.power + dp))
      const res = simulateShot({
        terrain: match.terrain,
        x: ai.x,
        y: ai.y,
        angleDeg: a,
        power: p,
        facing,
        slope: ai.slope,
        wind: match.wind,
        weapon: refineWpn,
        targetTank: foe,
        tankSpec: ai.spec,
      })
      const dist = res.hitTank ? 0 : Math.min(res.minTargetDist, Math.hypot(res.impactX - foe.x, res.impactY - (foe.y - 16)))
      if (dist < best.dist) {
        best = { weaponIndex: best.weaponIndex, angle: a, power: p, dist, hitTank: res.hitTank }
      }
    }
  }

  const items = []
  if (ai.items.repair && ai.hp <= ai.maxHp * 0.48 && rng() < band.itemChance + 0.15) {
    items.push('repair')
  }
  if (best.dist < 42 && rng() < band.itemChance * 0.55) {
    if (ai.items.power && foe.hp > 220) items.push('power')
    else if (ai.items.double && foe.hp > 260) items.push('double')
  }

  const jitterA = (rng() * 2 - 1) * band.angleErr
  const jitterP = (rng() * 2 - 1) * band.powerErr
  const finalAngle = Math.max(minA, Math.min(maxA, Math.round(best.angle + jitterA)))
  const finalPower = Math.max(0.12, Math.min(1.0, Number((best.power + jitterP).toFixed(3))))

  return {
    facing,
    weaponIndex: best.weaponIndex,
    angle: finalAngle,
    power: finalPower,
    items,
  }
}

export function chooseAiAction(match, level = 2, rng = match.rng) {
  const mv = chooseAiMove(match, rng)
  const sh = chooseAiShot(match, level, rng)
  return { ...mv, ...sh }
}
