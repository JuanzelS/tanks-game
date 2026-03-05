import { useEffect, useRef, useCallback, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { endRound } from '../store/gameSlice'
import { buildPlayerConfigs, generateMap, W, H } from '../constants.js'
import { createTank, updateGame } from '../features/gameLogic.js'
import { drawMap, drawTank, drawBullet, drawExplosions } from '../features/renderer.js'
import HUD from './HUD.jsx'

export default function GameCanvas() {
  const dispatch = useDispatch()
  const { playerNames, screen, mode } = useSelector(s => s.game)

  const canvasRef = useRef(null)
  const gameStateRef = useRef(null)
  const keysRef = useRef({})
  const animRef = useRef(null)
  const lastTimeRef = useRef(0)
  const shakeRef = useRef(0)
  const endedRef = useRef(false)

  const [hudTanks, setHudTanks] = useState([])

  const initWorld = useCallback(() => {
    const configs = buildPlayerConfigs(playerNames, mode)
    gameStateRef.current = {
      tanks: configs.map(c => createTank(c)),
      bullets: [],
      explosions: [],
      map: generateMap(),
      running: true,
      winnerIndex: null,
    }
    endedRef.current = false
    setHudTanks(configs.map(c => createTank(c)))
  }, [playerNames, mode])

  const gameLoop = useCallback((timestamp) => {
    const state = gameStateRef.current
    if (!state) return
    const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05)
    lastTimeRef.current = timestamp

    updateGame(state, dt, keysRef.current)

    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.save()
      if (shakeRef.current > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current * 8,
          (Math.random() - 0.5) * shakeRef.current * 8
        )
        shakeRef.current = Math.max(0, shakeRef.current - dt * 4)
      }
      state.explosions.forEach(exp => {
        if (exp.big && exp.life > exp.maxLife * 0.8) shakeRef.current = 1
      })
      drawMap(ctx, state.map)
      drawExplosions(ctx, state.explosions)
      state.bullets.forEach(b => drawBullet(ctx, b))
      state.tanks.forEach(t => { if (t.alive) drawTank(ctx, t) })
      ctx.restore()
    }

    setHudTanks(state.tanks.map(t => ({ ...t })))

    if (!state.running && !endedRef.current) {
      endedRef.current = true
      cancelAnimationFrame(animRef.current)
      setTimeout(() => dispatch(endRound(state.winnerIndex)), 700)
      return
    }

    animRef.current = requestAnimationFrame(gameLoop)
  }, [dispatch])

  useEffect(() => {
    if (screen !== 'playing') return
    cancelAnimationFrame(animRef.current)
    initWorld()
    lastTimeRef.current = performance.now()
    animRef.current = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animRef.current)
  }, [screen, initWorld, gameLoop])

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.key] = true
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault()
    }
    const up = (e) => { keysRef.current[e.key] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  return (
    <div className="game-container">
      <HUD tanks={hudTanks} />
      <canvas ref={canvasRef} width={W} height={H} />
    </div>
  )
}
