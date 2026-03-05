import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setPlayerName, setMode, startGame, fetchBattleQuote } from '../store/gameSlice'

export default function SetupScreen() {
  const dispatch = useDispatch()
  const { playerNames, scores, round, quote, quoteStatus, quoteError, mode } = useSelector(s => s.game)

  useEffect(() => {
    dispatch(fetchBattleQuote())
  }, [dispatch])

  const handleNameChange = (index, value) => {
    dispatch(setPlayerName({ index, name: value }))
  }

  const handleStart = (e) => {
    e.preventDefault()
    dispatch(startGame())
  }

  return (
    <div className="screen setup-screen">
      <div className="setup-bg" />
      <div className="setup-content">
        <div className="setup-eyebrow">⚔ TANK BATTLE ⚔</div>
        <h1 className="title-logo">TANKS</h1>
        <div className="title-divider" />

        {/* Mode selector */}
        <div className="mode-selector">
          <button
            className={`mode-btn ${mode === '1p' ? 'mode-active' : ''}`}
            onClick={() => dispatch(setMode('1p'))}
          >
            1P VS CPU
          </button>
          <button
            className={`mode-btn ${mode === '2p' ? 'mode-active' : ''}`}
            onClick={() => dispatch(setMode('2p'))}
          >
            2P LOCAL
          </button>
        </div>

        {/* Series score — shown after at least one round played */}
        {(scores[0] > 0 || scores[1] > 0 || round > 1) && (
          <div className="scoreboard">
            <div className="score-label">SERIES</div>
            <div className="score-row">
              <span className="score-name p1-text">{playerNames[0]}</span>
              <span className="score-num p1-text">{scores[0]}</span>
              <span className="score-sep">—</span>
              <span className="score-num p2-text">{scores[1]}</span>
              <span className="score-name p2-text">{mode === '1p' ? 'CPU' : playerNames[1]}</span>
            </div>
          </div>
        )}

        {/* Controlled component form */}
        <form className="setup-form" onSubmit={handleStart}>
          <div className="name-inputs">
            <div className="name-field">
              <label htmlFor="p1-name" className="name-label p1-text">PLAYER 1</label>
              <input
                id="p1-name"
                className="name-input p1-input"
                type="text"
                value={playerNames[0]}
                onChange={e => handleNameChange(0, e.target.value)}
                maxLength={12}
                placeholder="Enter name..."
                autoComplete="off"
              />
              <div className="ctrl-hint">W A S D + SPACE</div>
            </div>

            <div className="vs-badge">VS</div>

            <div className="name-field">
              <label className="name-label p2-text">
                {mode === '1p' ? 'CPU' : 'PLAYER 2'}
              </label>
              {mode === '2p' ? (
                <>
                  <input
                    id="p2-name"
                    className="name-input p2-input"
                    type="text"
                    value={playerNames[1]}
                    onChange={e => handleNameChange(1, e.target.value)}
                    maxLength={12}
                    placeholder="Enter name..."
                    autoComplete="off"
                  />
                  <div className="ctrl-hint">↑ ↓ ← → + ENTER</div>
                </>
              ) : (
                <div className="cpu-badge">🤖 AUTO</div>
              )}
            </div>
          </div>

          <button type="submit" className="start-btn">DEPLOY</button>
        </form>

        {/* API + military quote section */}
        <div className="quote-section">
          {quoteStatus === 'loading' && (
            <div className="quote-loading">
              <span className="quote-spinner" />
              Loading battle intel...
            </div>
          )}
          {quoteStatus === 'failed' && (
            <div className="quote-error">⚠ {quoteError}</div>
          )}
          {quoteStatus === 'succeeded' && quote && (
            <div className="quote-box">
              <div className="quote-icon">❝</div>
              <div className="quote-text">{quote}</div>
            </div>
          )}
        </div>

        <div className="setup-hint">Destroy enemy tank to win • Brick walls can be blasted</div>
      </div>
    </div>
  )
}
