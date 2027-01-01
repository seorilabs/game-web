// Direction A (Sunlit Sky Islands) Canvas 2D renderer with Nano Banana tank sprites,
// incremental destructible terrain canvas, wind-driven clouds, particles, and camera follow.
import {WORLD_W, WORLD_H} from './terrain.mjs'
import {TANKS} from './tanks.mjs'

const SPRITE_SHEET = '/assets/cannon-crest/tanks.webp'
const CELL_W = 340
const CELL_H = 204
const SUBSOIL_DEPTH = 1000 // a stepped-back camera on a tall phone sees this far below the map
const TANK_INDEX = Object.fromEntries(TANKS.map((tk, i) => [tk.id, i]))

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d')
  const terrainCanvas = document.createElement('canvas')
  terrainCanvas.width = WORLD_W
  terrainCanvas.height = WORLD_H
  const tctx = terrainCanvas.getContext('2d')

  let builtStageId = null
  let syncedRevision = -1
  let syncedCraterCount = 0

  // Load single Nano Banana 6-tank transparent WebP sprite sheet
  const sheet = new Image()
  sheet.decoding = 'async'
  sheet.src = SPRITE_SHEET

  // Persistent ambient clouds & particles
  const clouds = Array.from({ length: 9 }, (_, i) => ({
    x: (i * 195 + 60) % (WORLD_W + 240) - 120,
    y: 72 + (i % 4) * 56 + ((i * 29) % 24),
    scale: 0.72 + (i % 3) * 0.28,
    alpha: 0.72 + (i % 3) * 0.09,
    speed: 0.65 + (i % 4) * 0.22,
  }))
  const windStreaks = Array.from({ length: 12 }, (_, i) => ({
    x: (i * 130) % WORLD_W,
    y: 65 + ((i * 53) % 300),
    len: 36 + (i % 4) * 18,
    phase: i * 0.9,
  }))
  const particles = []
  const smokePlumes = []

  // Smooth camera state with explicit auto-follow vs manual world-target mode,
  // drag inertia, optional desktop wheel zoom, and minimap sync.
  const cam = {
    x: WORLD_W * 0.5,
    y: WORLD_H * 0.5,
    scale: 1,
    userZoom: 1,
    shake: 0,
    manual: false,
    targetX: WORLD_W * 0.5,
    targetY: WORLD_H * 0.5,
    manualOffsetX: 0,
    manualOffsetY: 0,
    panVx: 0,
    panVy: 0,
    dragging: false,
    scoutMode: false,
    viewW: 1120,
    viewH: 520,
  }

  function resize(viewW, viewH) {
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 2)
    cam.viewW = Math.max(240, viewW)
    cam.viewH = Math.max(200, viewH)
    const pw = Math.round(cam.viewW * dpr)
    const ph = Math.round(cam.viewH * dpr)
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw
      canvas.height = ph
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // While charging with the guide on, step back far enough to see both tanks and the landing zone
  function aimFrame(match) {
    const xs = match.tanks.map(t => t.x)
    const left = Math.max(0, Math.min(...xs) - 120)
    const right = Math.min(WORLD_W, Math.max(...xs) + 120)
    return { x: (left + right) / 2, scale: Math.min(cam.viewW / (right - left), (cam.viewH / WORLD_H) * 0.98) }
  }

  function computeScale(isBackdrop = false) {
    const fitW = cam.viewW / WORLD_W
    const fitH = cam.viewH / WORLD_H
    const fitAll = Math.min(fitW, fitH)
    if (isBackdrop || cam.scoutMode) return fitAll * 0.98
    // Keep tanks crisp & enable immediate smooth left/right drag panning on BOTH desktop and mobile!
    const base = cam.viewW >= 920
      ? Math.max(fitAll * 1.12, Math.min(1.24, cam.viewW / 1080))
      : Math.max(fitAll * 1.25, Math.min(0.86, cam.viewH / 540))
    return Math.max(fitAll * 0.98, Math.min(1.55, base * cam.userZoom))
  }

  function buildTerrainSurface(match) {
    const { terrain, stage } = match
    builtStageId = stage.id
    syncedRevision = terrain.revision
    syncedCraterCount = terrain.craters.length

    tctx.clearRect(0, 0, WORLD_W, WORLD_H)
    const imgData = tctx.createImageData(WORLD_W, WORLD_H)
    const data = imgData.data
    const mask = terrain.mask

    const hexToRgb = hex => {
      const n = parseInt(hex.slice(1), 16)
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    }
    const [r0, g0, b0] = hexToRgb(stage.rock[0])
    const [r1, g1, b1] = hexToRgb(stage.rock[1])
    const [r2, g2, b2] = hexToRgb(stage.rock[2])
    const [cr, cg, cb] = hexToRgb(stage.crust)
    const [csr, csg, csb] = hexToRgb(stage.crustShadow)

    for (let x = 0; x < WORLD_W; x++) {
      let depthFromAir = 0
      const waveA = Math.sin(x * 0.015) * 14
      const waveB = Math.cos(x * 0.045) * 6
      for (let y = 0; y < WORLD_H; y++) {
        const idx = y * WORLD_W + x
        if (mask[idx] === 0) {
          depthFromAir = 0
          continue
        }
        depthFromAir++
        const p = idx * 4
        const hasAirBelow = y + 3 < WORLD_H && mask[(y + 3) * WORLD_W + x] === 0
        const hasAirLeft = x > 1 && mask[idx - 2] === 0
        const hasAirRight = x + 2 < WORLD_W && mask[idx + 2] === 0
        const isEdge = depthFromAir <= 2 || hasAirBelow || hasAirLeft || hasAirRight

        if (isEdge) {
          // Crisp dark-umber storybook outline
          data[p] = 56; data[p + 1] = 34; data[p + 2] = 24; data[p + 3] = 255
        } else if (depthFromAir <= 10) {
          // Bright sunlit grass/turf cap
          const blade = ((x * 7 + y * 3) % 11 === 0) ? -14 : (depthFromAir <= 5 ? 16 : 0)
          data[p] = Math.min(255, Math.max(0, cr + blade))
          data[p + 1] = Math.min(255, Math.max(0, cg + blade))
          data[p + 2] = Math.min(255, Math.max(0, cb + blade))
          data[p + 3] = 255
        } else if (depthFromAir <= 16) {
          // Grass overhang shadow band
          data[p] = csr; data[p + 1] = csg; data[p + 2] = csb; data[p + 3] = 255
        } else {
          // Layered warm sandstone rock strata with subtle speckle
          const t = Math.min(1, Math.max(0, (y - 240) / 420))
          let rr, gg, bb
          if (t < 0.5) {
            const u = t * 2
            rr = r0 + (r1 - r0) * u; gg = g0 + (g1 - g0) * u; bb = b0 + (b1 - b0) * u
          } else {
            const u = (t - 0.5) * 2
            rr = r1 + (r2 - r1) * u; gg = g1 + (g2 - g1) * u; bb = b1 + (b2 - b1) * u
          }
          const band = Math.sin((y + waveA) * 0.16)
          const shade = band > 0.35 ? 14 : band < -0.45 ? -15 : 0
          const speck = (((x * 13 ^ y * 29) & 15) === 0) ? -10 : 0
          // Masonry blocks on Sky Bridge center & Citadel Wall!
          let mason = 0
          if (stage.id === 'citadel-wall' && x >= 626 && x <= 774 && y < 450) {
            const brickY = y % 20
            const brickX = (x + (Math.floor(y / 20) % 2) * 18) % 36
            if (brickY < 2 || brickX < 2) mason = -26
            else if (brickY === 2) mason = 16
          } else if (stage.id === 'sky-bridge' && x > 420 && x < 980 && depthFromAir > 18 && depthFromAir < 44) {
            const bx = (x + Math.round(waveB)) % 28
            if (bx < 2 || depthFromAir === 19 || depthFromAir === 42) mason = 18
          }
          data[p] = Math.min(255, Math.max(0, rr + shade + speck + mason))
          data[p + 1] = Math.min(255, Math.max(0, gg + shade + speck + mason))
          data[p + 2] = Math.min(255, Math.max(0, bb + shade + speck + mason))
          data[p + 3] = 255
        }
      }
    }
    tctx.putImageData(imgData, 0, 0)
  }

  function syncTerrain(match) {
    if (builtStageId !== match.stage.id || match.terrain.revision < syncedRevision) {
      buildTerrainSurface(match)
      return
    }
    if (match.terrain.craters.length > syncedCraterCount) {
      for (let i = syncedCraterCount; i < match.terrain.craters.length; i++) {
        const c = match.terrain.craters[i]
        // Paint charred rim on remaining pixels around crater
        tctx.save()
        tctx.globalCompositeOperation = 'source-atop'
        const grad = tctx.createRadialGradient(c.x, c.y, Math.max(2, c.r - 3), c.x, c.y, c.r + 12)
        grad.addColorStop(0, 'rgba(34, 20, 14, 0.92)')
        grad.addColorStop(0.55, 'rgba(58, 32, 20, 0.72)')
        grad.addColorStop(1, 'rgba(58, 32, 20, 0)')
        tctx.fillStyle = grad
        tctx.beginPath()
        tctx.arc(c.x, c.y, c.r + 12, 0, Math.PI * 2)
        tctx.fill()

        // Punch out excavated crater cleanly
        tctx.globalCompositeOperation = 'destination-out'
        tctx.fillStyle = '#000'
        tctx.beginPath()
        tctx.arc(c.x, c.y, c.r, 0, Math.PI * 2)
        tctx.fill()
        tctx.restore()

        // Spawn crater debris & rising wisp
        spawnCraterBurst(c.x, c.y, c.r, match.stage.rock[0])
      }
      syncedCraterCount = match.terrain.craters.length
      syncedRevision = match.terrain.revision
    }
  }

  function spawnCraterBurst(x, y, r, rockColor) {
    const count = Math.min(28, Math.max(12, Math.round(r * 0.45)))
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = 75 + Math.random() * (r * 4.4)
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 95,
        size: 2.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#ff7b3a' : rockColor,
        life: 0.45 + Math.random() * 0.55,
        maxLife: 0.95,
        gravity: 380,
      })
    }
    smokePlumes.push({ x, y: y - 4, age: 0, maxAge: 2.6, r: Math.min(22, r * 0.4) })
  }

  function triggerShake(amount, reducedMotion) {
    if (!reducedMotion) cam.shake = Math.min(18, Math.max(cam.shake, amount))
  }

  function spawnMuzzleFlash(x, y, worldRad, color) {
    for (let i = 0; i < 10; i++) {
      const spread = (Math.random() - 0.5) * 0.6
      const sp = 80 + Math.random() * 140
      particles.push({
        x, y,
        vx: Math.cos(worldRad + spread) * sp,
        vy: Math.sin(worldRad + spread) * sp,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? '#fff7d6' : color,
        life: 0.22 + Math.random() * 0.2,
        maxLife: 0.42,
        gravity: 60,
      })
    }
  }

  function updateEffects(dt, wind) {
    const wVel = (wind || 0) * 2.1
    for (const c of clouds) {
      c.x += (wVel + (wVel >= 0 ? 6 : -6)) * c.speed * dt
      if (c.x > WORLD_W + 150) c.x = -150
      if (c.x < -150) c.x = WORLD_W + 150
    }
    for (const s of windStreaks) {
      s.x += (wVel * 3.8 + (wVel >= 0 ? 18 : -18)) * dt
      s.phase += dt * 3
      if (s.x > WORLD_W + 80) s.x = -80
      if (s.x < -80) s.x = WORLD_W + 80
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.life -= dt
      if (p.life <= 0) { particles.splice(i, 1); continue }
      p.vy += p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
    }
    for (let i = smokePlumes.length - 1; i >= 0; i--) {
      smokePlumes[i].age += dt
      if (smokePlumes[i].age >= smokePlumes[i].maxAge) smokePlumes.splice(i, 1)
    }
    if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - dt * 38)
  }

  function updateCamera(match, dt, reducedMotion = false, isBackdrop = false, aimWide = false) {
    const frame = aimWide && !cam.manual && !cam.scoutMode ? aimFrame(match) : null
    const targetScale = frame ? Math.min(computeScale(), frame.scale) : computeScale(isBackdrop)
    cam.scale += (targetScale - cam.scale) * Math.min(1, dt * 10)

    // Smooth swipe momentum after releasing drag (strictly disabled under reducedMotion)
    if (reducedMotion) {
      cam.panVx = 0
      cam.panVy = 0
    } else if (!isBackdrop && cam.manual && !cam.dragging && !cam.scoutMode && (Math.abs(cam.panVx) > 2 || Math.abs(cam.panVy) > 2)) {
      cam.targetX += cam.panVx * dt
      cam.targetY += cam.panVy * dt
      const damp = Math.pow(0.05, dt)
      cam.panVx *= damp
      cam.panVy *= damp
    }

    const halfW = (cam.viewW * 0.5) / cam.scale
    const halfH = (cam.viewH * 0.5) / cam.scale
    // Clamp manual world target only against the final targetScale bounds so zooming out of Scout mode
    // never truncates a minimap/jump-pill destination during intermediate lerp frames.
    const finalHalfW = (cam.viewW * 0.5) / targetScale
    const finalHalfH = (cam.viewH * 0.5) / targetScale

    let tx = frame ? frame.x : match.cameraFocus.x
    let ty = frame ? WORLD_H * 0.5 : match.cameraFocus.y

    if (isBackdrop || cam.scoutMode) {
      tx = WORLD_W * 0.5
      ty = WORLD_H * 0.5
      cam.panVx = 0
      cam.panVy = 0
    } else if (cam.manual) {
      if (finalHalfW >= WORLD_W * 0.5) {
        cam.targetX = WORLD_W * 0.5
        cam.panVx = 0
      } else {
        const minX = finalHalfW
        const maxX = WORLD_W - finalHalfW
        if (cam.targetX < minX || cam.targetX > maxX) cam.panVx = 0
        cam.targetX = Math.max(minX, Math.min(maxX, cam.targetX))
      }
      if (finalHalfH >= WORLD_H * 0.5) {
        cam.targetY = WORLD_H * 0.5
        cam.panVy = 0
      } else {
        const minY = finalHalfH - 55
        const maxY = WORLD_H - finalHalfH + 35
        if (cam.targetY < minY || cam.targetY > maxY) cam.panVy = 0
        cam.targetY = Math.max(minY, Math.min(maxY, cam.targetY))
      }
      tx = cam.targetX
      ty = cam.targetY
    }

    const clampedX = halfW >= WORLD_W * 0.5 ? WORLD_W * 0.5 : Math.max(halfW, Math.min(WORLD_W - halfW, tx))
    const clampedY = halfH >= WORLD_H * 0.5 ? WORLD_H * 0.5 : Math.max(halfH - 55, Math.min(WORLD_H - halfH + 35, ty))

    cam.manualOffsetX = cam.manual && !cam.scoutMode && !isBackdrop ? cam.targetX - match.cameraFocus.x : 0
    cam.manualOffsetY = cam.manual && !cam.scoutMode && !isBackdrop ? cam.targetY - match.cameraFocus.y : 0

    const lerp = cam.dragging ? 26 : (match.phase === 'flight' ? 11 : 7.5)
    cam.x += (clampedX - cam.x) * Math.min(1, dt * lerp)
    cam.y += (clampedY - cam.y) * Math.min(1, dt * lerp)
  }

  function worldToScreen(wx, wy) {
    return {
      x: (wx - cam.x) * cam.scale + cam.viewW * 0.5,
      y: (wy - cam.y) * cam.scale + cam.viewH * 0.5,
    }
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - cam.viewW * 0.5) / cam.scale + cam.x,
      y: (sy - cam.viewH * 0.5) / cam.scale + cam.y,
    }
  }

  function drawCloud(cx, cy, s, alpha) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#ffffff'
    for (const [dx, dy, r] of [[-28, 6, 21], [-10, -8, 27], [14, -4, 24], [33, 8, 18], [0, 12, 24]]) {
      ctx.beginPath()
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = 'rgba(162, 206, 232, 0.42)'
    ctx.beginPath()
    ctx.ellipse(cx + 2 * s, cy + 16 * s, 42 * s, 10 * s, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function drawBarrel(tank) {
    const b = tank.spec.barrel
    const pal = tank.spec.palette
    const recoilShift = (tank.recoil || 0) * 6.5
    const elevRad = (tank.angle * Math.PI) / 180

    ctx.save()
    ctx.translate(b.pivotX, b.pivotY)
    ctx.rotate(-elevRad)
    ctx.translate(-recoilShift, 0)

    const w = b.width
    const len = b.len
    // Barrel shadow/body
    const bg = ctx.createLinearGradient(0, -w / 2, 0, w / 2)
    bg.addColorStop(0, '#8ba3b5')
    bg.addColorStop(0.35, pal.barrel)
    bg.addColorStop(1, '#1a242c')
    ctx.fillStyle = bg
    ctx.strokeStyle = '#1c1816'
    ctx.lineWidth = 2.2

    if (b.style === 'pod') {
      // Twin-rail missile launcher pod
      ctx.beginPath()
      ctx.roundRect(-2, -w * 0.62, len, w * 1.24, 3)
      ctx.fill(); ctx.stroke()
      ctx.fillStyle = pal.muzzle
      ctx.fillRect(len - 8, -w * 0.48, 5, w * 0.35)
      ctx.fillRect(len - 8, w * 0.14, 5, w * 0.35)
    } else if (b.style === 'rail') {
      // Glowing cyan twin-prong rail barrel
      ctx.beginPath()
      ctx.roundRect(-2, -w * 0.52, len, w * 1.04, 3)
      ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#38f8ff'
      ctx.fillRect(5, -1.8, len - 9, 3.6)
      ctx.fillStyle = '#f6c453'
      ctx.fillRect(len - 9, -w * 0.62, 4, w * 1.24)
    } else if (b.style === 'bow') {
      // Varnished timber-and-brass crossbow launcher rail
      ctx.beginPath()
      ctx.roundRect(-2, -w * 0.46, len, w * 0.92, 3)
      ctx.fill(); ctx.stroke()
      ctx.strokeStyle = '#facc15'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(len - 7, -w * 1.15)
      ctx.quadraticCurveTo(len + 1, 0, len - 7, w * 1.15)
      ctx.stroke()
    } else {
      // Classic heavy riveted artillery cannon barrel with brass muzzle ring
      ctx.beginPath()
      ctx.roundRect(-2, -w / 2, len, w, 3)
      ctx.fill(); ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,0.34)'
      ctx.fillRect(3, -w * 0.32, len - 9, 2.2)
      ctx.fillStyle = pal.muzzle
      ctx.beginPath()
      ctx.roundRect(len - 7, -w * 0.68, 8, w * 1.36, 2.5)
      ctx.fill(); ctx.stroke()
    }
    ctx.restore()
  }

  function drawFallbackTankBody(tank) {
    const p = tank.spec.palette
    ctx.fillStyle = '#26323c'; ctx.strokeStyle = '#1c1816'; ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.roundRect(-26, -11, 52, 13, 6); ctx.fill(); ctx.stroke()
    const g = ctx.createLinearGradient(0, -34, 0, -10)
    g.addColorStop(0, p.light); g.addColorStop(0.55, p.main); g.addColorStop(1, p.dark)
    ctx.fillStyle = g
    ctx.beginPath(); ctx.roundRect(-24, -22, 48, 13, [7, 7, 3, 3]); ctx.fill(); ctx.stroke()
    ctx.beginPath(); ctx.arc(0, -21, 14, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke()
    ctx.fillStyle = p.accent
    ctx.beginPath(); ctx.roundRect(-5, -37, 10, 4, 2); ctx.fill(); ctx.stroke()
  }

  function drawTank(match, tank, isActive, lang, tSec, isBackdrop = false) {
    if (!tank.alive) return
    ctx.save()
    ctx.translate(tank.x, tank.y)
    ctx.rotate(tank.slope)

    // Active turn sunlit brass ground beacon
    if (!isBackdrop && isActive && match.phase === 'aim') {
      const pulse = 0.72 + Math.sin(tSec * 5) * 0.22
      ctx.save()
      ctx.strokeStyle = `rgba(255, 224, 118, ${pulse})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.ellipse(0, 1, 34, 8, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    // Soft contact shadow
    ctx.fillStyle = 'rgba(20, 26, 34, 0.30)'
    ctx.beginPath()
    ctx.ellipse(0, 2, 29, 6.5, 0, 0, Math.PI * 2)
    ctx.fill()

    // Flip horizontally according to facing direction
    ctx.save()
    ctx.scale(tank.facing, 1)

    // Draw articulated barrel slightly behind or emerging cleanly from turret collar
    drawBarrel(tank)

    if (sheet.complete && sheet.naturalWidth > 0) {
      const idx = TANK_INDEX[tank.spec.id] ?? 0
      const targetH = 48
      const targetW = targetH * (CELL_W / CELL_H)
      const idleBob = isActive ? Math.sin(tSec * 6) * 0.5 : 0
      ctx.drawImage(sheet, idx * CELL_W, 0, CELL_W, CELL_H, -targetW * 0.5, -targetH + 3 + idleBob, targetW, targetH)
    } else {
      drawFallbackTankBody(tank)
    }

    // Stage 5 Champion golden crown badge
    if (tank.champion) {
      ctx.fillStyle = '#fde047'
      ctx.strokeStyle = '#78350f'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(-10, -48)
      ctx.lineTo(-12, -59)
      ctx.lineTo(-5, -53)
      ctx.lineTo(0, -61)
      ctx.lineTo(5, -53)
      ctx.lineTo(12, -59)
      ctx.lineTo(10, -48)
      ctx.closePath()
      ctx.fill(); ctx.stroke()
    }
    ctx.restore()
    ctx.restore()

    // Local protractor + aiming dots when this tank is actively aiming (human turn)
    if (!isBackdrop && isActive && match.phase === 'aim' && !tank.falling && (match.mode === 'versus' || tank.teamIndex === 0)) {
      drawAimOverlay(tank)
    }

    if (isBackdrop) return

    // Floating crisp HP pill & name tag (elevated cleanly above 90° high-angle barrels)
    const bw = 82, bh = 9
    const bx = tank.x - bw / 2
    const by = tank.y - 78
    const name = lang === 'ko' ? tank.spec.nameKo : tank.spec.nameEn
    const isP1 = tank.teamIndex === 0

    ctx.save()
    ctx.font = '800 12px "Apple SD Gothic Neo", system-ui, sans-serif'
    ctx.textAlign = 'center'
    const label = `${name} ${tank.hp}`
    // Readable light halo outline behind text
    ctx.lineWidth = 3.5
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.9)'
    ctx.strokeText(label, tank.x, by - 5)
    ctx.fillStyle = isP1 ? '#0e3c47' : '#6e1d14'
    ctx.fillText(label, tank.x, by - 5)

    ctx.fillStyle = 'rgba(20, 32, 42, 0.78)'
    ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, bw + 4, bh + 4, 6); ctx.fill()
    const frac = Math.max(0, Math.min(1, tank.hp / tank.maxHp))
    ctx.fillStyle = isP1 ? (frac > 0.3 ? '#27b887' : '#f59e0b') : '#e84c3d'
    ctx.beginPath(); ctx.roundRect(bx, by, bw * frac, bh, 4); ctx.fill()
    ctx.restore()
  }

  function drawAimOverlay(tank) {
    const r = 52
    const localPx = (tank.spec.barrel?.pivotX ?? 11) * tank.facing
    const localPy = tank.spec.barrel?.pivotY ?? -30
    const cosS = Math.cos(tank.slope), sinS = Math.sin(tank.slope)
    const pivotX = tank.x + localPx * cosS - localPy * sinS
    const pivotY = tank.y + localPx * sinS + localPy * cosS
    ctx.save()
    ctx.translate(pivotX, pivotY)

    // Protractor wedge showing allowed firing angle band tilted by chassis slope!
    const minRad = (tank.spec.minAngle * Math.PI) / 180
    const maxRad = (tank.spec.maxAngle * Math.PI) / 180
    let a0, a1
    if (tank.facing > 0) {
      a0 = -maxRad + tank.slope
      a1 = -minRad + tank.slope
    } else {
      a0 = Math.PI + minRad + tank.slope
      a1 = Math.PI + maxRad + tank.slope
    }

    ctx.fillStyle = 'rgba(255, 232, 148, 0.20)'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, r, a0, a1)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = 'rgba(255, 250, 232, 0.78)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, r, a0, a1)
    ctx.stroke()

    // Aim pointer tick on protractor arc
    const curRad = tank.facing > 0
      ? (-(tank.angle * Math.PI) / 180 + tank.slope)
      : (Math.PI + (tank.angle * Math.PI) / 180 + tank.slope)
    ctx.strokeStyle = '#ff7b29'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(Math.cos(curRad) * (r - 9), Math.sin(curRad) * (r - 9))
    ctx.lineTo(Math.cos(curRad) * (r + 7), Math.sin(curRad) * (r + 7))
    ctx.stroke()
    ctx.restore()
  }

  // Predicted arc and landing zone. Sizes are divided by the camera scale to stay readable when zoomed out.
  function drawGuide(guide, charging, label) {
    const px = 1 / cam.scale
    const toneOf = hit => (hit ? '94, 234, 212' : charging ? '255, 196, 61' : '255, 252, 234')
    ctx.save()
    ctx.lineWidth = 1.4 * px
    guide.points.forEach((pt, i) => {
      const t = i / guide.points.length
      ctx.fillStyle = `rgba(${toneOf(guide.onTarget)}, ${0.95 - t * 0.35})`
      ctx.strokeStyle = `rgba(22, 42, 54, ${0.7 - t * 0.3})`
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, (3.8 - t * 1.4) * px, 0, Math.PI * 2)
      ctx.fill(); ctx.stroke()
    })
    // The first zone carries the label, so it is drawn last and stays on top
    for (let i = guide.zones.length - 1; i >= 0; i--) {
      const zone = guide.zones[i]
      const tone = toneOf(zone.hit)
      const rx = Math.max(zone.r, 15 * px)
      const ry = rx * 0.42
      ctx.beginPath()
      ctx.ellipse(zone.x, zone.y, rx, ry, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${tone}, 0.34)`
      ctx.fill()
      ctx.lineWidth = 4.5 * px
      ctx.strokeStyle = 'rgba(22, 42, 54, 0.62)'
      ctx.stroke()
      ctx.lineWidth = 2.4 * px
      ctx.setLineDash([7 * px, 5 * px])
      ctx.strokeStyle = `rgb(${tone})`
      ctx.stroke()
      ctx.setLineDash([])
      if (i > 0 || !label) continue
      ctx.font = `800 ${12 * px}px "Apple SD Gothic Neo", system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.lineWidth = 3.5 * px
      ctx.strokeStyle = 'rgba(22, 42, 54, 0.9)'
      ctx.strokeText(label, zone.x, zone.y + ry + 16 * px)
      ctx.fillStyle = `rgb(${tone})`
      ctx.fillText(label, zone.x, zone.y + ry + 16 * px)
    }
    ctx.restore()
  }

  function drawProjectiles(match) {
    for (const p of match.projectiles) {
      // Smooth ribbon trail
      if (p.trail.length > 1) {
        ctx.save()
        for (let i = 1; i < p.trail.length; i++) {
          const frac = i / p.trail.length
          ctx.strokeStyle = p.isTeleport ? `rgba(56, 248, 255, ${frac * 0.75})` : `rgba(255, 242, 195, ${frac * 0.75})`
          ctx.lineWidth = 2 + frac * 4.5
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y)
          ctx.lineTo(p.trail[i].x, p.trail[i].y)
          ctx.stroke()
        }
        ctx.restore()
      }

      // Shell body oriented along velocity vector
      const ang = Math.atan2(p.vy, p.vx)
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(ang)
      if (p.isTeleport) {
        ctx.fillStyle = '#38f8ff'
        ctx.strokeStyle = '#0e4d64'
        ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill()
      } else {
        const rad = p.weapon.kind === 'heavy' || p.weapon.kind === 'quake' ? 8 : (p.isSub ? 5 : 6.5)
        ctx.fillStyle = p.weapon.color || '#2c3e50'
        ctx.strokeStyle = '#1c1816'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.ellipse(0, 0, rad * 1.25, rad * 0.85, 0, 0, Math.PI * 2)
        ctx.fill(); ctx.stroke()
        ctx.fillStyle = p.weapon.trail || '#ffd166'
        ctx.beginPath(); ctx.arc(-rad * 0.7, 0, rad * 0.45, 0, Math.PI * 2); ctx.fill()
      }
      ctx.restore()
    }
  }

  function drawExplosions(match) {
    for (const ex of match.explosions) {
      const t = Math.min(1, ex.age / ex.maxAge)
      ctx.save()
      if (ex.kind === 'teleport') {
        ctx.strokeStyle = `rgba(56, 248, 255, ${1 - t})`
        ctx.lineWidth = 4 * (1 - t) + 1
        ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * (0.4 + t * 0.9), 0, Math.PI * 2); ctx.stroke()
      } else {
        // Shockwave ring
        ctx.strokeStyle = `rgba(255, 226, 132, ${(1 - t) * 0.85})`
        ctx.lineWidth = 5 * (1 - t) + 1
        ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * (0.45 + t * 0.85), 0, Math.PI * 2); ctx.stroke()

        // Inner fiery fireball fading cleanly
        const g = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, ex.r * (0.85 + t * 0.25))
        g.addColorStop(0, `rgba(255, 253, 228, ${1 - t})`)
        g.addColorStop(0.45, `rgba(255, 146, 52, ${(1 - t) * 0.92})`)
        g.addColorStop(1, 'rgba(217, 56, 28, 0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r * (0.85 + t * 0.25), 0, Math.PI * 2); ctx.fill()
      }
      ctx.restore()
    }
  }

  function drawCallouts(match, lang, words) {
    for (const c of match.callouts) {
      const alpha = Math.min(1, c.life * 1.4)
      const rise = (1.5 - Math.min(1.5, c.life)) * 22
      let text = c.value || ''
      let fill = '#fff9e6'
      let stroke = '#2b190d'
      let size = 18

      if (c.kind === 'damage') {
        fill = c.direct ? '#ffe066' : '#ffffff'
        stroke = '#8c1d13'
        size = c.direct ? 24 : 20
      } else if (c.kind === 'high') {
        text = words.highAngleCall[lang]
        fill = '#ffe066'; stroke = '#164e63'; size = 21
      } else if (c.kind === 'direct') {
        text = words.directHitCall[lang]
        fill = '#ff924c'; stroke = '#4a120a'; size = 20
      } else if (c.kind === 'bungee') {
        text = words.bungeeCall[lang]
        fill = '#ff5252'; stroke = '#ffffff'; size = 28
      } else if (c.kind === 'double') {
        text = words.doubleTurnCall[lang]
        fill = '#fde047'; stroke = '#143d4d'; size = 22
      } else if (c.kind === 'warp') {
        text = words.warpCall[lang]
        fill = '#7ef9ff'; stroke = '#0f3647'; size = 20
      } else if (c.kind === 'repair') {
        text = `${words.repairCall[lang]} ${c.value || ''}`
        fill = '#86efac'; stroke = '#14532d'; size = 19
      }

      ctx.save()
      ctx.globalAlpha = alpha
      ctx.font = `900 ${size}px "Apple SD Gothic Neo", system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.lineWidth = 4.5
      ctx.strokeStyle = stroke
      ctx.strokeText(text, c.x, c.y - rise)
      ctx.fillStyle = fill
      ctx.fillText(text, c.x, c.y - rise)
      ctx.restore()
    }
  }

  function render(match, opts = {}) {
    const { dt = 1 / 60, guide = null, charging = false, lang = 'ko', words, tSec = 0, isBackdrop = false, reducedMotion = false } = opts
    syncTerrain(match)
    updateEffects(dt, match.wind)
    updateCamera(match, dt, reducedMotion, isBackdrop, charging && Boolean(guide))

    const vw = cam.viewW, vh = cam.viewH
    const st = match.stage

    // 1. Sunlit sky backdrop (screen space)
    const sky = ctx.createLinearGradient(0, 0, 0, vh)
    sky.addColorStop(0, st.sky[0])
    sky.addColorStop(0.45, st.sky[1])
    sky.addColorStop(0.78, st.sky[2])
    sky.addColorStop(1, st.sky[3])
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, vw, vh)

    // Warm golden sun
    const sunX = vw * 0.82, sunY = vh * 0.18
    const sun = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, Math.max(vw, vh) * 0.28)
    sun.addColorStop(0, 'rgba(255, 253, 232, 0.95)')
    sun.addColorStop(0.28, 'rgba(255, 236, 175, 0.36)')
    sun.addColorStop(1, 'rgba(255, 236, 175, 0)')
    ctx.fillStyle = sun
    ctx.fillRect(0, 0, vw, vh)

    // Distant parallax sky-island silhouettes
    ctx.save()
    ctx.fillStyle = 'rgba(116, 168, 204, 0.34)'
    const pxOff = (cam.x - WORLD_W * 0.5) * -0.08
    for (const [fx, fy, rw, rh] of [[0.2, 0.34, 78, 42], [0.74, 0.38, 102, 54], [0.5, 0.28, 56, 28]]) {
      const cx = vw * fx + pxOff, cy = vh * fy
      ctx.beginPath()
      ctx.moveTo(cx - rw, cy)
      ctx.quadraticCurveTo(cx, cy - rh * 0.45, cx + rw, cy)
      ctx.lineTo(cx + rw * 0.46, cy + rh)
      ctx.lineTo(cx - rw * 0.34, cy + rh * 0.82)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()

    // 2. World space camera transform (with optional impact shake)
    const sx = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake : 0
    const sy = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake : 0

    ctx.save()
    ctx.translate(vw * 0.5 + sx, vh * 0.5 + sy)
    ctx.scale(cam.scale, cam.scale)
    ctx.translate(-cam.x, -cam.y)

    // Wind-drifting fluffy clouds in upper world sky
    for (const c of clouds) drawCloud(c.x, c.y, c.scale, c.alpha)

    // Live wind streaks proportional to wind strength
    if (Math.abs(match.wind) >= 2) {
      ctx.save()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)'
      ctx.lineWidth = 2.2
      ctx.lineCap = 'round'
      const dir = match.wind > 0 ? 1 : -1
      const scaleLen = 0.65 + Math.abs(match.wind) / 20
      for (const s of windStreaks) {
        const len = s.len * scaleLen * dir
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.quadraticCurveTo(s.x + len * 0.5, s.y - 4, s.x + len, s.y + 2)
        ctx.stroke()
      }
      ctx.restore()
    }

    // Helper: draw unstretched matching rock strata cleanly below WORLD_H (zero barcode streaking!)
    const drawSubsoilSpan = (x0, w) => {
      const sg = ctx.createLinearGradient(0, WORLD_H - 12, 0, WORLD_H + 420)
      sg.addColorStop(0, st.rock[2])
      sg.addColorStop(1, '#261712')
      ctx.fillStyle = sg
      ctx.fillRect(x0, WORLD_H - 4, w, SUBSOIL_DEPTH)
      // Continue gentle horizontal strata ribbons at natural 1:1 scale
      ctx.save()
      ctx.beginPath()
      ctx.rect(x0, WORLD_H - 2, w, SUBSOIL_DEPTH)
      ctx.clip()
      for (let sy = WORLD_H + 14; sy < WORLD_H + SUBSOIL_DEPTH; sy += 38) {
        ctx.fillStyle = 'rgba(255, 222, 180, 0.055)'
        ctx.beginPath()
        ctx.moveTo(x0, sy)
        for (let sx = x0; sx <= x0 + w; sx += 70) {
          ctx.lineTo(sx, sy + Math.sin(sx * 0.015) * 10)
        }
        ctx.lineTo(x0 + w, sy + 18)
        ctx.lineTo(x0, sy + 18)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    }

    // Cloud sea along the abyss bottom on bungee stages; unstretched matching strata on grounded spans
    if (st.bungeeRisk) {
      for (let i = 0; i <= 14; i++) {
        drawCloud(i * 110 - 20, WORLD_H - 6 + Math.sin(i * 1.4 + tSec * 0.8) * 10, 1.35, 0.58)
      }
    } else {
      drawSubsoilSpan(-600, WORLD_W + 1200)
    }

    // Destructible pixel terrain layer (seamlessly extend edge cliffs & solid foundations on grounded stages)
    if (st.extendEdges) {
      ctx.drawImage(terrainCanvas, 0, 0, 6, WORLD_H, -600, 0, 600, WORLD_H)
      ctx.drawImage(terrainCanvas, WORLD_W - 6, 0, 6, WORLD_H, WORLD_W, 0, 600, WORLD_H)
      if (st.id === 'citadel-wall') {
        // Fill below all 3 solid stone foundation piers, keeping the two breakable moat chasms (390..495 & 905..1010) open!
        drawSubsoilSpan(-600, 990)
        drawSubsoilSpan(495, 410)
        drawSubsoilSpan(1010, 990)
      }
    }
    ctx.drawImage(terrainCanvas, 0, 0)

    // Bungee danger hint label on bungee-risk maps (kept cleanly inside visible arena bottom above #deck)
    if (!isBackdrop && st.bungeeRisk && st.bungeeHintX && words) {
      const visBottomY = cam.y + (cam.viewH * 0.5) / cam.scale - 22
      const hintY = Math.min(WORLD_H - 42, Math.max(460, visBottomY))
      ctx.save()
      ctx.font = '800 13px "Apple SD Gothic Neo", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.lineWidth = 3.2
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.88)'
      ctx.strokeText(words.bungeeZone[lang], st.bungeeHintX, hintY)
      ctx.fillStyle = 'rgba(176, 56, 32, 0.92)'
      ctx.fillText(words.bungeeZone[lang], st.bungeeHintX, hintY)
      ctx.restore()
    }

    // Fresh crater smoke wisps
    for (const sm of smokePlumes) {
      const f = sm.age / sm.maxAge
      ctx.fillStyle = `rgba(255, 250, 240, ${(1 - f) * 0.36})`
      ctx.beginPath()
      ctx.arc(sm.x + f * match.wind * 2.4, sm.y - f * 48, sm.r * (0.5 + f * 1.1), 0, Math.PI * 2)
      ctx.fill()
    }

    // Tanks
    for (let i = 0; i < match.tanks.length; i++) {
      drawTank(match, match.tanks[i], i === match.activeIndex, lang, tSec, isBackdrop)
    }
    if (guide) drawGuide(guide, charging, words?.impactZone[lang])

    // Projectiles & explosions
    drawProjectiles(match)
    drawExplosions(match)

    // Debris & ember particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // Floating battle callouts
    if (words) drawCallouts(match, lang, words)

    ctx.restore()
  }

  // Real-time Fortress-style minimap showing destructible terrain, both tanks, shells, and camera frame.
  function renderMinimap(miniCanvas, match, tSec = 0, guide = null) {
    if (!miniCanvas) return
    const mctx = miniCanvas.getContext('2d')
    const mw = miniCanvas.width, mh = miniCanvas.height
    const sx = mw / WORLD_W, sy = mh / WORLD_H
    const st = match.stage

    const g = mctx.createLinearGradient(0, 0, 0, mh)
    g.addColorStop(0, st.sky[0])
    g.addColorStop(0.75, st.sky[2])
    g.addColorStop(1, st.sky[3])
    mctx.fillStyle = g
    mctx.fillRect(0, 0, mw, mh)

    // Live destructible terrain snapshot (craters update immediately!)
    mctx.drawImage(terrainCanvas, 0, 0, WORLD_W, WORLD_H, 0, 0, mw, mh)

    // Predicted arc and landing zone, visible even when the rival is off screen
    if (guide) {
      const arc = new Path2D()
      guide.points.forEach((pt, i) => (i ? arc.lineTo(pt.x * sx, pt.y * sy) : arc.moveTo(pt.x * sx, pt.y * sy)))
      for (const zone of guide.zones) {
        arc.moveTo(zone.x * sx + 15, zone.y * sy)
        arc.ellipse(zone.x * sx, zone.y * sy, 15, 8, 0, 0, Math.PI * 2)
      }
      for (const [color, width] of [['rgba(22, 42, 54, 0.8)', 5.5], [guide.onTarget ? '#5eead4' : '#ffc43d', 2.5]]) {
        mctx.strokeStyle = color
        mctx.lineWidth = width
        mctx.stroke(arc)
      }
    }

    // Flying projectiles
    for (const p of match.projectiles) {
      mctx.fillStyle = '#fff59d'
      mctx.strokeStyle = '#78350f'
      mctx.lineWidth = 1.5
      mctx.beginPath()
      mctx.arc(p.x * sx, p.y * sy, 3.5, 0, Math.PI * 2)
      mctx.fill(); mctx.stroke()
    }

    // Tanks (high-contrast teal vs crimson markers with pulse on active tank)
    for (let i = 0; i < match.tanks.length; i++) {
      const tk = match.tanks[i]
      if (!tk.alive) continue
      const mx = tk.x * sx
      const my = Math.max(8, Math.min(mh - 6, (tk.y - 16) * sy))
      if (i === match.activeIndex) {
        const pr = 8 + Math.sin(tSec * 6) * 2.5
        mctx.strokeStyle = 'rgba(255, 240, 120, 0.95)'
        mctx.lineWidth = 2.2
        mctx.beginPath(); mctx.arc(mx, my, pr, 0, Math.PI * 2); mctx.stroke()
      }
      mctx.fillStyle = i === 0 ? '#1893a6' : '#e03e2d'
      mctx.strokeStyle = '#ffffff'
      mctx.lineWidth = 2.4
      mctx.beginPath(); mctx.arc(mx, my, 6.2, 0, Math.PI * 2); mctx.fill(); mctx.stroke()
    }

    // Visible camera viewport frame box
    const halfW = (cam.viewW * 0.5) / cam.scale
    const halfH = (cam.viewH * 0.5) / cam.scale
    const x0 = Math.max(1.5, (cam.x - halfW) * sx)
    const y0 = Math.max(1.5, (cam.y - halfH) * sy)
    const x1 = Math.min(mw - 1.5, (cam.x + halfW) * sx)
    const y1 = Math.min(mh - 1.5, (cam.y + halfH) * sy)
    const vw = Math.max(8, x1 - x0)
    const vh = Math.max(8, y1 - y0)
    mctx.fillStyle = 'rgba(255, 250, 224, 0.14)'
    mctx.fillRect(x0, y0, vw, vh)
    mctx.strokeStyle = '#ffffff'
    mctx.lineWidth = 2.4
    mctx.strokeRect(x0, y0, vw, vh)
  }

  function getTankScreenStates(match) {
    const active = match.tanks[match.activeIndex]
    return match.tanks.map(tk => {
      if (!tk.alive) return { alive: false, offscreen: false }
      const sp = worldToScreen(tk.x, tk.y - 24)
      const offLeft = sp.x < 18
      const offRight = sp.x > cam.viewW - 18
      const distM = active && active.alive ? Math.round(Math.abs(tk.x - active.x) / 10) : 0
      return {
        alive: true,
        teamIndex: tk.teamIndex,
        x: sp.x,
        y: sp.y,
        offscreen: offLeft || offRight,
        side: offRight ? 'right' : 'left',
        distM,
      }
    })
  }

  return {
    cam,
    sheet,
    resize,
    render,
    renderMinimap,
    getTankScreenStates,
    worldToScreen,
    screenToWorld,
    triggerShake,
    spawnMuzzleFlash,
    resetCamera(matchArg = null) {
      cam.manual = false
      cam.manualOffsetX = 0
      cam.manualOffsetY = 0
      cam.panVx = 0
      cam.panVy = 0
      cam.userZoom = 1
      cam.scoutMode = false
      if (matchArg) {
        cam.scale = computeScale(false)
        const halfW = (cam.viewW * 0.5) / cam.scale
        const halfH = (cam.viewH * 0.5) / cam.scale
        cam.x = halfW >= WORLD_W * 0.5 ? WORLD_W * 0.5 : Math.max(halfW, Math.min(WORLD_W - halfW, matchArg.cameraFocus.x))
        cam.y = halfH >= WORLD_H * 0.5 ? WORLD_H * 0.5 : Math.max(halfH - 55, Math.min(WORLD_H - halfH + 35, matchArg.cameraFocus.y))
        cam.targetX = cam.x
        cam.targetY = cam.y
      }
    },
    resetPan() {
      cam.manual = false
      cam.manualOffsetX = 0
      cam.manualOffsetY = 0
      cam.panVx = 0
      cam.panVy = 0
      cam.scoutMode = false
    },
    panBy(dxScreen, dyScreen) {
      if (cam.scoutMode || !cam.manual) {
        cam.scoutMode = false
        cam.manual = true
        cam.targetX = cam.x
        cam.targetY = cam.y
      }
      cam.targetX = Math.max(0, Math.min(WORLD_W, cam.targetX - dxScreen / cam.scale))
      cam.targetY = Math.max(0, Math.min(WORLD_H, cam.targetY - dyScreen / cam.scale))
    },
    panToWorld(match, wx, wy) {
      cam.scoutMode = false
      cam.manual = true
      cam.panVx = 0
      cam.panVy = 0
      cam.targetX = Math.max(0, Math.min(WORLD_W, wx))
      cam.targetY = Math.max(0, Math.min(WORLD_H, wy))
      cam.manualOffsetX = cam.targetX - match.cameraFocus.x
      cam.manualOffsetY = cam.targetY - match.cameraFocus.y
    },
    setDragging(v, vxScreen = 0, vyScreen = 0) {
      cam.dragging = Boolean(v)
      if (!v) {
        cam.panVx = Math.max(-1600, Math.min(1600, -vxScreen / cam.scale))
        cam.panVy = Math.max(-900, Math.min(900, -vyScreen / cam.scale))
      } else {
        cam.panVx = 0
        cam.panVy = 0
      }
    },
    zoomBy(deltaFactor) {
      cam.scoutMode = false
      cam.userZoom = Math.max(0.75, Math.min(1.45, cam.userZoom * deltaFactor))
    },
    toggleScout() {
      cam.scoutMode = !cam.scoutMode
      if (cam.scoutMode) {
        cam.manual = false
        cam.manualOffsetX = 0
        cam.manualOffsetY = 0
        cam.panVx = 0
        cam.panVy = 0
      }
      return cam.scoutMode
    },
  }
}
