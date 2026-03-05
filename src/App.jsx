import { useSelector } from 'react-redux'
import SetupScreen from './components/SetupScreen.jsx'
import GameCanvas from './components/GameCanvas.jsx'
import GameOverScreen from './components/GameOverScreen.jsx'
import './App.css'

/**
 * App - root component
 * Reads `screen` from Redux to decide which view to show.
 * All navigation is driven by dispatched Redux actions.
 */
export default function App() {
  const screen = useSelector(s => s.game.screen)

  return (
    <div className="app">
      {screen === 'setup' && <SetupScreen />}
      {screen === 'playing' && <GameCanvas />}
      {screen === 'gameover' && (
        <>
          <GameCanvas />
          <GameOverScreen />
        </>
      )}
    </div>
  )
}
