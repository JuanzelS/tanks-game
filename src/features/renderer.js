import { TILE, COLS, ROWS, W, H } from '../constants.js'

export function drawMap(ctx, map) {
  // Ground
  ctx.fillStyle = '#2e2a1e'
  ctx.fillRect(0, 0, W, H)

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * TILE, y = r * TILE
      const tile = map[r][c]

      if (tile === 1) {
        // Indestructible concrete
        const g = ctx.createLinearGradient(x, y, x+TILE, y+TILE)
        g.addColorStop(0, '#5a5650'); g.addColorStop(1, '#3a3630')
        ctx.fillStyle = g
        ctx.fillRect(x, y, TILE, TILE)
        ctx.fillStyle = 'rgba(255,255,255,0.07)'
        ctx.fillRect(x, y, TILE, 3); ctx.fillRect(x, y, 3, TILE)
        ctx.fillStyle = 'rgba(0,0,0,0.3)'
        ctx.fillRect(x, y+TILE-3, TILE, 3); ctx.fillRect(x+TILE-3, y, 3, TILE)
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x+TILE/2, y+4); ctx.lineTo(x+TILE/2, y+TILE-4)
        ctx.moveTo(x+4, y+TILE/2); ctx.lineTo(x+TILE-4, y+TILE/2)
        ctx.stroke()
      } else if (tile === 2) {
        // Destructible brick
        const g = ctx.createLinearGradient(x, y, x+TILE, y+TILE)
        g.addColorStop(0, '#8b5e3c'); g.addColorStop(1, '#6b4020')
        ctx.fillStyle = g
        ctx.fillRect(x, y, TILE, TILE)
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5
        for (let row = 0; row < 2; row++) {
          ctx.beginPath()
          ctx.moveTo(x+(row%2===0?0:TILE/4)+TILE/2, y+row*(TILE/2))
          ctx.lineTo(x+(row%2===0?0:TILE/4)+TILE/2, y+row*(TILE/2)+(TILE/2))
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(x, y+row*(TILE/2)+(TILE/2)); ctx.lineTo(x+TILE, y+row*(TILE/2)+(TILE/2))
          ctx.stroke()
        }
        ctx.fillStyle = 'rgba(255,200,150,0.08)'
        ctx.fillRect(x, y, TILE, 2)
      }
    }
  }
}

export function drawTank(ctx, tank) {
  ctx.save()
  ctx.translate(tank.x, tank.y)

  // Hit flash
  if (tank.hitFlash > 0) {
    ctx.globalAlpha = tank.hitFlash * 0.6
    ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.fill()
    ctx.globalAlpha = 1
  }

  ctx.rotate(tank.angle)
  const t = tank.trackAnim

  // Tracks
  ctx.fillStyle = '#1a1a14'
  ctx.fillRect(-16, -15, 32, 5); ctx.fillRect(-16, 10, 32, 5)
  ctx.fillStyle = '#2a2a22'
  for (let i = 0; i < 5; i++) {
    const o = (t*6+i*7)%32 - 16
    ctx.fillRect(o-2, -15, 3, 5); ctx.fillRect(o-2, 10, 3, 5)
  }

  // Hull
  const hg = ctx.createLinearGradient(-14,-9,14,9)
  hg.addColorStop(0, tank.color); hg.addColorStop(0.5, tank.darkColor); hg.addColorStop(1,'#1a1610')
  ctx.fillStyle = hg
  ctx.beginPath(); ctx.roundRect(-14,-9,28,18,3); ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.beginPath(); ctx.roundRect(-12,-8,24,5,2); ctx.fill()

  // Turret
  ctx.fillStyle = tank.darkColor
  ctx.beginPath(); ctx.arc(0,0,9,0,Math.PI*2); ctx.fill()
  ctx.fillStyle = tank.color
  ctx.beginPath(); ctx.arc(0,0,7,0,Math.PI*2); ctx.fill()

  // Barrel
  ctx.fillStyle = '#2a2820'; ctx.fillRect(6,-3,14,6)
  ctx.fillStyle = tank.color; ctx.fillRect(6,-2.5,13,5)
  ctx.fillStyle = '#1a1810'; ctx.fillRect(18,-3,3,6)

  // Name label (counter-rotated)
  ctx.rotate(-tank.angle)
  ctx.fillStyle = tank.color
  ctx.font = 'bold 10px Rajdhani'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(tank.name, 0, -26)

  ctx.restore()
}

export function drawBullet(ctx, bullet) {
  // Trail
  bullet.trail.forEach((pt, i) => {
    ctx.globalAlpha = (i/bullet.trail.length)*0.4
    ctx.fillStyle = bullet.color
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 2+i*0.5, 0, Math.PI*2); ctx.fill()
  })
  ctx.globalAlpha = 1

  ctx.save()
  ctx.shadowColor = bullet.color; ctx.shadowBlur = 8
  ctx.fillStyle = '#fffde0'
  ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI*2); ctx.fill()
  ctx.fillStyle = bullet.color
  ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.radius-1.5, 0, Math.PI*2); ctx.fill()
  ctx.restore()
}

export function drawExplosions(ctx, explosions) {
  explosions.forEach(exp => {
    const t = 1 - exp.life/exp.maxLife

    if (exp.muzzle) {
      ctx.save(); ctx.globalAlpha = exp.life/exp.maxLife
      ctx.fillStyle = '#ffe060'
      ctx.beginPath(); ctx.arc(exp.x, exp.y, 8, 0, Math.PI*2); ctx.fill()
      ctx.restore(); return
    }

    if (exp.big) {
      ctx.save(); ctx.globalAlpha = Math.max(0,(1-t)*0.5)
      ctx.strokeStyle = '#ff8800'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.arc(exp.x, exp.y, t*60, 0, Math.PI*2); ctx.stroke()
      ctx.restore()
    }

    const r = exp.big ? 30 : 14
    const fg = ctx.createRadialGradient(exp.x,exp.y,0,exp.x,exp.y,r*(1-t*0.4))
    fg.addColorStop(0, `rgba(255,240,100,${1-t})`)
    fg.addColorStop(0.4, `rgba(255,120,0,${0.8*(1-t)})`)
    fg.addColorStop(1, `rgba(80,20,0,0)`)
    ctx.fillStyle = fg
    ctx.beginPath(); ctx.arc(exp.x, exp.y, r, 0, Math.PI*2); ctx.fill()

    exp.particles.forEach(p => {
      if (p.life <= 0) return
      ctx.globalAlpha = Math.max(0, p.life)
      ctx.fillStyle = p.color
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size*p.life, 0, Math.PI*2); ctx.fill()
    })
    ctx.globalAlpha = 1
  })
}
