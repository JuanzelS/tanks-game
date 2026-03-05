import { W, H, TILE, COLS, ROWS } from '../constants.js'

export function createTank(cfg) {
  return {
    id: cfg.id,
    name: cfg.name,
    color: cfg.color,
    darkColor: cfg.darkColor,
    x: cfg.startX,
    y: cfg.startY,
    angle: cfg.startAngle,
    speed: 0,
    hp: 3,
    maxHp: 3,
    shootCooldown: 0,
    shootRate: 0.55,
    alive: true,
    isAI: cfg.isAI || false,
    controls: cfg.controls,
    trackAnim: 0,
    hitFlash: 0,
    ai: cfg.isAI ? { stuckTimer: 0, wanderAngle: Math.random() * Math.PI * 2, strafeTimer: 0, strafeDir: 1 } : null,
  }
}

export function createBullet(tank) {
  return {
    x: tank.x + Math.cos(tank.angle) * 18,
    y: tank.y + Math.sin(tank.angle) * 18,
    vx: Math.cos(tank.angle) * 340,
    vy: Math.sin(tank.angle) * 340,
    ownerId: tank.id,
    color: tank.color,
    life: 3.5,
    radius: 5,
    trail: [],
  }
}

export function createExplosion(x, y, big = false) {
  return {
    x, y, big,
    life: big ? 0.7 : 0.45,
    maxLife: big ? 0.7 : 0.45,
    particles: Array.from({ length: big ? 20 : 10 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = (big ? 80 : 50) + Math.random() * (big ? 120 : 80)
      return {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: (big ? 4 : 2) + Math.random() * (big ? 5 : 3),
        color: Math.random() < 0.5 ? '#ff8800' : Math.random() < 0.5 ? '#ffdd00' : '#cc3322',
        life: 1,
      }
    }),
  }
}

export function resolveWallCollision(x, y, map) {
  const r = 14
  let nx = x, ny = y
  const corners = [[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]]
  for (const [px, py] of corners) {
    const col = Math.floor(px / TILE)
    const row = Math.floor(py / TILE)
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) continue
    if (map[row][col] === 0) continue
    const tL = col*TILE, tT = row*TILE, tR = tL+TILE, tB = tT+TILE
    const oL = (nx+r)-tL, oR = tR-(nx-r), oT = (ny+r)-tT, oB = tB-(ny-r)
    const mX = Math.min(oL,oR), mY = Math.min(oT,oB)
    if (mX < mY) { nx = oL < oR ? tL-r : tR+r }
    else { ny = oT < oB ? tT-r : tB+r }
  }
  return { x: Math.max(r, Math.min(W-r, nx)), y: Math.max(r, Math.min(H-r, ny)) }
}

export function bulletHitsWall(bx, by, map) {
  const col = Math.floor(bx / TILE)
  const row = Math.floor(by / TILE)
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return { hit: true, destructible: false, row, col }
  const tile = map[row][col]
  if (tile === 0) return { hit: false }
  return { hit: true, destructible: tile === 2, row, col }
}

// ── AI Brain ──────────────────────────────────────────────────────────────────
function updateAI(tank, enemy, map, dt) {
  const ai = tank.ai
  const ctrl = tank.controls
  const fakeKeys = {
    [ctrl.up]: false,
    [ctrl.down]: false,
    [ctrl.left]: false,
    [ctrl.right]: false,
    [ctrl.shoot]: false,
  }
  if (!enemy || !enemy.alive) return fakeKeys

  const dx = enemy.x - tank.x
  const dy = enemy.y - tank.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  const angleToEnemy = Math.atan2(dy, dx)

  let angleDiff = angleToEnemy - tank.angle
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2

  if (angleDiff > 0.1) fakeKeys[ctrl.right] = true
  else if (angleDiff < -0.1) fakeKeys[ctrl.left] = true

  if (dist > 200) fakeKeys[ctrl.up] = true
  else if (dist < 80) fakeKeys[ctrl.down] = true
  else {
    ai.strafeTimer -= dt
    if (ai.strafeTimer <= 0) {
      ai.strafeDir = Math.random() > 0.5 ? 1 : -1
      ai.strafeTimer = 0.8 + Math.random() * 0.8
    }
    if (ai.strafeDir > 0) fakeKeys[ctrl.right] = true
    else fakeKeys[ctrl.left] = true
    fakeKeys[ctrl.up] = true
  }

  if (Math.abs(angleDiff) < 0.35 && dist < 600) {
    fakeKeys[ctrl.shoot] = true
  }

  ai.stuckTimer = Math.abs(tank.speed) < 8 ? ai.stuckTimer + dt : 0
  if (ai.stuckTimer > 1.0) {
    ai.wanderAngle = tank.angle + (Math.random() > 0.5 ? 1.4 : -1.4)
    tank.angle = ai.wanderAngle
    fakeKeys[ctrl.up] = true
    fakeKeys[ctrl.left] = false
    fakeKeys[ctrl.right] = false
    ai.stuckTimer = 0
  }

  return fakeKeys
}

export function updateGame(state, dt, keys) {
  const { tanks, bullets, explosions, map } = state

  tanks.forEach(tank => {
    if (!tank.alive) return

    const inputKeys = tank.isAI
      ? updateAI(tank, tanks.find(t => t.id !== tank.id), map, dt)
      : keys

    const ctrl = tank.controls

    // Supports both string and array of strings for controls
    const isPressed = (key) => Array.isArray(key)
      ? key.some(k => inputKeys[k])
      : inputKeys[key]

    let turning = 0
    if (isPressed(ctrl.left)) turning = -1
    if (isPressed(ctrl.right)) turning = 1
    tank.angle += turning * 2.4 * dt

    let moving = 0
    if (isPressed(ctrl.up)) moving = 1
    if (isPressed(ctrl.down)) moving = -1
    tank.speed = (tank.speed + moving * 280 * dt) * 0.88
    tank.speed = Math.max(-78, Math.min(130, tank.speed))

    const nx = tank.x + Math.cos(tank.angle) * tank.speed * dt
    const ny = tank.y + Math.sin(tank.angle) * tank.speed * dt
    const resolved = resolveWallCollision(nx, ny, map)
    if (resolved.x !== nx || resolved.y !== ny) tank.speed *= 0.2
    tank.x = resolved.x
    tank.y = resolved.y

    if (Math.abs(tank.speed) > 5) tank.trackAnim += Math.abs(tank.speed) * dt * 0.15

    tank.shootCooldown -= dt
    if (isPressed(ctrl.shoot) && tank.shootCooldown <= 0) {
      bullets.push(createBullet(tank))
      tank.shootCooldown = tank.shootRate
      explosions.push({
        x: tank.x + Math.cos(tank.angle) * 20,
        y: tank.y + Math.sin(tank.angle) * 20,
        big: false, life: 0.1, maxLife: 0.1, particles: [], muzzle: true,
      })
    }
    tank.hitFlash = Math.max(0, tank.hitFlash - dt * 4)
    tank.shootCooldown = Math.max(0, tank.shootCooldown)
  })

  const [t1, t2] = tanks
  if (t1.alive && t2.alive) {
    const dx = t2.x - t1.x, dy = t2.y - t1.y
    const dist = Math.sqrt(dx*dx + dy*dy)
    if (dist < 28 && dist > 0) {
      const push = (28 - dist) / 2
      t1.x -= (dx/dist)*push; t1.y -= (dy/dist)*push
      t2.x += (dx/dist)*push; t2.y += (dy/dist)*push
    }
  }

  const remove = new Set()
  bullets.forEach((b, i) => {
    b.trail.push({ x: b.x, y: b.y })
    if (b.trail.length > 6) b.trail.shift()
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt
    if (b.life <= 0) { remove.add(i); return }

    const wall = bulletHitsWall(b.x, b.y, map)
    if (wall.hit) {
      if (wall.destructible) map[wall.row][wall.col] = 0
      explosions.push(createExplosion(b.x, b.y, false))
      remove.add(i); return
    }

    tanks.forEach(tank => {
      if (!tank.alive || tank.id === b.ownerId) return
      const dx = b.x - tank.x, dy = b.y - tank.y
      if (Math.sqrt(dx*dx + dy*dy) < 18) {
        remove.add(i)
        tank.hp--
        tank.hitFlash = 1
        explosions.push(tank.hp <= 0
          ? createExplosion(tank.x, tank.y, true)
          : createExplosion(b.x, b.y, false))
        if (tank.hp <= 0) tank.alive = false
      }
    })
  })
  state.bullets = bullets.filter((_, i) => !remove.has(i))

  state.explosions = explosions.filter(exp => {
    exp.life -= dt
    exp.particles.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt
      p.vx *= 0.92; p.vy *= 0.92
      p.life -= dt * 2.5
    })
    return exp.life > 0
  })

  const dead = tanks.filter(t => !t.alive)
  if (dead.length > 0) {
    const survivor = tanks.find(t => t.alive)
    state.winnerIndex = survivor ? survivor.id : 'draw'
    state.running = false
  }
}