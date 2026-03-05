import { useDispatch, useSelector } from 'react-redux'
import { rematch, resetGame } from '../store/gameSlice'

/**
 * GameOverScreen
 * Reads winner index and playerNames from Redux store
 * Dispatches rematch() to play again or resetGame() for main menu
 */
export default function GameOverScreen() {
  const dispatch = useDispatch()
  const { winner, playerNames, scores } = useSelector(s => s.game)

  const winnerName =
    winner === 0 ? playerNames[0]
    : winner === 1 ? playerNames[1]
    : 'DRAW'

  const winnerColor =
    winner === 0 ? '#e8a020'
    : winner === 1 ? '#2090e8'
    : '#888'

  return (
    <div className="screen gameover-screen">
      <div className="go-content">
        <div className="go-eyebrow">
          {winner === 'draw' ? 'MUTUAL DESTRUCTION' : 'TARGET ELIMINATED'}
        </div>
        <div className="go-winner" style={{ color: winnerColor }}>
          {winner === 'draw' ? 'DRAW' : `${winnerName} WINS`}
        </div>
        <div className="go-bar" style={{ background: winnerColor }} />

        <div className="go-scores">
          <span style={{ color: '#e8a020' }}>{playerNames[0]}</span>
          <span className="go-score-nums">{scores[0]} — {scores[1]}</span>
          <span style={{ color: '#2090e8' }}>{playerNames[1]}</span>
        </div>

        <div className="go-buttons">
          <button className="start-btn" onClick={() => dispatch(rematch())}>REMATCH</button>
          <button className="ghost-btn" onClick={() => dispatch(resetGame())}>MAIN MENU</button>
        </div>
      </div>
    </div>
  )
}
