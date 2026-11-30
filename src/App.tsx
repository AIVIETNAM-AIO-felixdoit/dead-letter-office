import './index.css'
import './effects/glitch.css'

export default function App() {
  return (
    <>
      {/* CRT scanline overlay — always present, haunting classes animate it */}
      <div className="crt-overlay" aria-hidden="true" />
      <div className="app-placeholder" style={{ color: '#33ff33', fontFamily: 'Courier New', padding: '2rem' }}>
        Dead Letter Office
      </div>
    </>
  )
}
