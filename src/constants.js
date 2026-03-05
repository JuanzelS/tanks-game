export const W = 800
export const H = 600
export const TILE = 40
export const COLS = W / TILE
export const ROWS = H / TILE

export function generateMap() {
  const map = Array.from({ length: ROWS }, () => Array(COLS).fill(0))
  for (let c = 0; c < COLS; c++) { map[0][c] = 1; map[ROWS - 1][c] = 1 }
  for (let r = 0; r < ROWS; r++) { map[r][0] = 1; map[r][COLS - 1] = 1 }
  const pillars = [
    [2,2],[2,5],[2,9],[2,12],
    [4,4],[4,7],[4,12],
    [7,2],[7,6],[7,10],[7,14],[7,17],
    [10,2],[10,7],[10,10],[10,17],
    [12,4],[12,12],[12,15],
    [ROWS-3,2],[ROWS-3,5],[ROWS-3,9],[ROWS-3,12],
  ]
  pillars.forEach(([r, c]) => { if (r < ROWS && c < COLS) map[r][c] = 1 })
  const spawnZones = new Set()
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) spawnZones.add(`${r},${c}`)
  for (let r = ROWS-4; r < ROWS-1; r++) for (let c = COLS-4; c < COLS-1; c++) spawnZones.add(`${r},${c}`)
  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if (map[r][c] !== 0) continue
      if (spawnZones.has(`${r},${c}`)) continue
      if (Math.random() < 0.18) map[r][c] = 2
    }
  }
  return map
}

export function buildPlayerConfigs(names, mode = '2p') {
  return [
    {
      id: 0,
      name: names[0] || 'P1',
      color: '#e8a020',
      darkColor: '#a06010',
      startX: TILE * 2,
      startY: TILE * 2,
      startAngle: 0,
      isAI: false,
      controls: mode === '1p'
        ? { up: ['ArrowUp', 'w'], down: ['ArrowDown', 's'], left: ['ArrowLeft', 'a'], right: ['ArrowRight', 'd'], shoot: ['Enter', ' '] }
        : { up: 'w', down: 's', left: 'a', right: 'd', shoot: ' ' },
    },
    {
      id: 1,
      name: mode === '1p' ? 'CPU' : (names[1] || 'P2'),
      color: '#2090e8',
      darkColor: '#1060a8',
      startX: W - TILE * 2,
      startY: H - TILE * 2,
      startAngle: Math.PI,
      isAI: mode === '1p',
      controls: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', shoot: 'Enter' },
    },
  ]
}