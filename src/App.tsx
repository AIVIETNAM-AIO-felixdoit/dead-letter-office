import './index.css'
import './effects/glitch.css'
import { useGame } from './game/store'
import { LoginScreen } from './components/LoginScreen'
import { MailClient } from './components/MailClient'

export default function App() {
  const { state } = useGame()

  return (
    // haunting-{n} class here drives the glitch.css animations on .crt-overlay
    <div className={`app-root haunting-${state.hauntingLevel}`} style={{ height: '100%' }}>
      {/* CRT scanline overlay — always present */}
      <div className="crt-overlay" aria-hidden="true" />

      {state.booted ? <MailClient /> : <LoginScreen />}
    </div>
  )
}
