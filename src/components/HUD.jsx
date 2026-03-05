import { useSelector } from 'react-redux'

/**
 * HUD - overlaid above the canvas
 * Reads playerNames, scores, and round from Redux store
 * Receives live tank HP as props (updates every frame from canvas loop)
 */
export default function HUD({ tanks }) {
  const { playerNames, scores, round } = useSelector(s => s.game)

  if (!tanks || tanks.length < 2) return null

  return (
    <div className="hud">
      {/* Player 1 side */}
      <div className="hud-side hud-left">
        <span className="hud-name p1-text">{playerNames[0]}</span>
        <div className="hud-hp-bar">
          {Array.from({ length: tanks[0].maxHp }).map((_, i) => (
            <div
              key={i}
              className={`hud-pip ${i < tanks[0].hp ? 'filled' : 'empty'}`}
              style={{
                background: i < tanks[0].hp ? '#e8a020' : 'transparent',
                borderColor: '#e8a020',
              }}
            />
          ))}
        </div>
        <span className="hud-score p1-text">{scores[0]}</span>
      </div>

      {/* Center */}
      <div className="hud-center">
        <span className="hud-round">RND {round}</span>
      </div>

      {/* Player 2 side */}
      <div className="hud-side hud-right">
        <span className="hud-score p2-text">{scores[1]}</span>
        <div className="hud-hp-bar">
          {Array.from({ length: tanks[1].maxHp }).map((_, i) => (
            <div
              key={i}
              className={`hud-pip ${i < tanks[1].hp ? 'filled' : 'empty'}`}
              style={{
                background: i < tanks[1].hp ? '#2090e8' : 'transparent',
                borderColor: '#2090e8',
              }}
            />
          ))}
        </div>
        <span className="hud-name p2-text">{playerNames[1]}</span>
      </div>
    </div>
  )
}
