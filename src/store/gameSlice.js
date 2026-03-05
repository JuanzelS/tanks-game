import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// ── Local military quotes fallback ─────────────────────────────────────────
const MILITARY_QUOTES = [
  { q: "No plan survives first contact with the enemy.", author: "Helmuth von Moltke" },
  { q: "The more you sweat in training, the less you bleed in battle.", author: "U.S. Army Proverb" },
  { q: "Victorious warriors win first and then go to war.", author: "Sun Tzu" },
  { q: "In war, the moral is to the physical as three is to one.", author: "Napoleon Bonaparte" },
  { q: "Speed, surprise, and violence of action.", author: "U.S. Special Forces Doctrine" },
  { q: "Know your enemy and know yourself; in a hundred battles, you will never be defeated.", author: "Sun Tzu" },
  { q: "Courage is fear holding on a minute longer.", author: "George S. Patton" },
  { q: "All warfare is based on deception.", author: "Sun Tzu" },
  { q: "Attack, always attack.", author: "General Claire Chennault" },
  { q: "Wars may be fought with weapons, but they are won by men.", author: "George S. Patton" },
  { q: "The soldier above all others prays for peace.", author: "Douglas MacArthur" },
  { q: "Plans are useless, but planning is indispensable.", author: "Dwight D. Eisenhower" },
  { q: "Never interrupt your enemy when he is making a mistake.", author: "Napoleon Bonaparte" },
  { q: "It is fatal to enter a war without the will to win it.", author: "Douglas MacArthur" },
  { q: "Amateurs talk strategy. Professionals talk logistics.", author: "Omar Bradley" },
  { q: "The object of war is not to die for your country but to make the other bastard die for his.", author: "George S. Patton" },
  { q: "In war there is no substitute for victory.", author: "Douglas MacArthur" },
  { q: "Fixed fortifications are monuments to the stupidity of man.", author: "George S. Patton" },
]

function getLocalQuote() {
  const pick = MILITARY_QUOTES[Math.floor(Math.random() * MILITARY_QUOTES.length)]
  return `${pick.q} — ${pick.author}`
}

// ── Async thunk: tries DummyJSON API first, falls back to military quotes ──
export const fetchBattleQuote = createAsyncThunk(
  'game/fetchBattleQuote',
  async (_, { rejectWithValue }) => {
    try {
      // Try live API first (DummyJSON - free, no auth, CORS enabled)
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 4000)
      const res = await fetch('https://dummyjson.com/quotes/random', {
        signal: controller.signal,
      })
      clearTimeout(timeout)
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      // Mix in a military quote 50% of the time even on success
      if (Math.random() < 0.5) return getLocalQuote()
      return `${data.quote} — ${data.author}`
    } catch (err) {
      // API failed or timed out — silently fall back to local military quotes
      return getLocalQuote()
    }
  }
)

const initialState = {
  screen: 'setup',       // 'setup' | 'playing' | 'gameover'
  mode: '2p',            // '1p' | '2p'
  playerNames: ['Player 1', 'Player 2'],
  scores: [0, 0],
  winner: null,
  round: 1,
  quote: null,
  quoteStatus: 'idle',   // 'idle' | 'loading' | 'succeeded' | 'failed'
  quoteError: null,
}

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    // Controlled component: update player name from form input
    setPlayerName(state, action) {
      const { index, name } = action.payload
      state.playerNames[index] = name
    },

    // Switch between 1p and 2p mode
    setMode(state, action) {
      state.mode = action.payload
    },

    // Transition from setup to playing
    startGame(state) {
      state.screen = 'playing'
      state.winner = null
    },

    // Called when a round ends
    endRound(state, action) {
      state.winner = action.payload
      state.screen = 'gameover'
      if (action.payload === 0) state.scores[0] += 1
      else if (action.payload === 1) state.scores[1] += 1
    },

    // Rematch — keep scores, bump round
    rematch(state) {
      state.screen = 'playing'
      state.winner = null
      state.round += 1
    },

    // Full reset
    resetGame() {
      return { ...initialState }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBattleQuote.pending, (state) => {
        state.quoteStatus = 'loading'
        state.quoteError = null
      })
      .addCase(fetchBattleQuote.fulfilled, (state, action) => {
        state.quoteStatus = 'succeeded'
        state.quote = action.payload
      })
      .addCase(fetchBattleQuote.rejected, (state, action) => {
        state.quoteStatus = 'failed'
        state.quoteError = action.payload
      })
  },
})

export const { setPlayerName, setMode, startGame, endRound, rematch, resetGame } = gameSlice.actions
export default gameSlice.reducer
