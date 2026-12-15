import { Transport } from './Transport'
import { colors, readHue, type Hue } from './wands'
import { Lighting } from './Lighting'
import {
  defaults,
  effects,
  switches,
  levels,
  saveGraphics,
  readGraphics,
  type Graphics,
} from './graphics'
import { Stage } from './Stage'
import { Night } from './Night'
import { Canvas, useFrame } from '@react-three/fiber'
import { DoubleSide } from 'three'
import { useRef, useCallback, useState } from 'react'
import { steps } from './layout'
import { Camera } from './Camera'
import { Signs } from './Signs'
import { buildVenue } from './venue'
import './App.css'

const venue = buildVenue()
const icons = {
  seat: 'M5 14V6a3 3 0 013-3h8a3 3 0 013 3v8M3 11v6h18v-6M6 17v4m12-4v4M6 13h12',
  orbit:
    'M17 6a8 8 0 10.7 11.4M18 8a8 8 0 011.8 6M3 17C-5 17 13 5 21 6C29 7 10 20 3 17Z',
  reset:
    'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 11-16 0 8 8 0 1116 0M12 12h.01',
  wand: 'M4 20l10-10m-7 7 2 2 7-7-4-4-7 7 2 2M18 2v6m-3-3h6M6 4v4M4 6h4m10 10v4m-2-2h4',
}
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name]} />
    </svg>
  )
}
function Meter({ report }: { report: (fps: number) => void }) {
  const sample = useRef({ elapsed: 0, frames: 0 })
  useFrame((_, dt) => {
    const s = sample.current
    s.elapsed += dt
    s.frames++
    if (s.elapsed >= 0.75) {
      report(Math.round(s.frames / s.elapsed))
      s.frames = s.elapsed = 0
    }
  })
  return null
}
export default function App() {
  const [settings, setSettings] = useState(readGraphics)
  const [open, setOpen] = useState(false)
  function update(next: Graphics) {
    setSettings(next)
    saveGraphics(next)
  }
  const [hue, setHue] = useState(readHue)
  const [lit, setLit] = useState(true)
  const fps = useRef<HTMLSpanElement>(null)
  const report = useCallback((value: number) => {
    if (fps.current) fps.current.textContent = String(value)
  }, [])
  const [orbit, setOrbit] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [reset, setReset] = useState(0)
  const advance = useCallback(
    (delta: number) => setZoom((i) => Math.max(0, Math.min(3, i + delta))),
    [],
  )
  function center() {
    setOrbit(false)
    setZoom(1)
    setReset((i) => i + 1)
  }
  return (
    <>
      <Canvas gl={{ antialias: false }} flat camera={{ fov: 55, far: 1500 }}>
        <Camera key={reset} orbit={orbit} zoom={zoom} onZoom={advance} />
        <Lighting settings={settings} />
        <Night hue={hue} lit={lit} />
        <Meter report={report} />
        <mesh geometry={venue}>
          <meshBasicMaterial vertexColors color="#9892bd" side={DoubleSide} />
        </mesh>
        <Stage settings={settings} />
        <Signs orbit={orbit} />
      </Canvas>
      <header>
        <div className="brand">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div>
          <strong>Carnival</strong>
          <small>Bukit Jalil National Stadium</small>
        </div>
      </header>
      <aside>
        <span ref={fps}>–</span> FPS
      </aside>
      <section className="graphics">
        <button
          aria-expanded={open}
          aria-controls="preferences"
          onClick={() => setOpen(!open)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M1 5h3m4 0h7M1 11h7m4 0h3" />
            <circle cx="6" cy="5" r="2" />
            <circle cx="10" cy="11" r="2" />
          </svg>
          Graphics
        </button>
        {open && (
          <div id="preferences">
            <strong>Graphics</strong>
            <div className="modes">
              {levels.map((quality) => (
                <button
                  key={quality}
                  aria-pressed={quality === settings.quality}
                  onClick={() => update({ ...settings, quality })}
                >
                  {quality}
                </button>
              ))}
            </div>
            {switches.map((k) => (
              <button
                key={k}
                role="switch"
                aria-checked={settings[k]}
                onClick={() => update({ ...settings, [k]: !settings[k] })}
              >
                {effects[k]}
                <span />
              </button>
            ))}
            <button onClick={() => update(defaults)}>Reset to defaults</button>
          </div>
        )}
      </section>
      <footer>
        <Transport />
        <div className="caption">
          {orbit ? 'Stadium overview' : 'Front Center  ·  Row D'}
          <span />
          Drag to {orbit ? 'orbit' : 'look'} · Scroll to zoom
        </div>
        <nav aria-label="Camera controls">
          <div className="modes">
            <button aria-pressed={!orbit} onClick={center}>
              <Icon name="seat" />
              Seat
            </button>
            <button aria-pressed={orbit} onClick={() => setOrbit(true)}>
              <Icon name="orbit" />
              Orbit
            </button>
          </div>
          {!orbit && (
            <div className="zoom">
              {steps.map((step, i) => (
                <button
                  key={step}
                  aria-pressed={zoom === i}
                  onClick={() => setZoom(i)}
                >
                  {step}×
                </button>
              ))}
            </div>
          )}
          <button aria-pressed={lit} onClick={() => setLit(!lit)}>
            <Icon name="wand" />
            Lightsticks
          </button>
          <select
            aria-label="Lightstick color"
            style={{ color: hue === 'Auto' ? '#ff88c0' : colors[hue] }}
            value={hue}
            onChange={(e) => {
              const next = e.target.value as Hue
              setHue(next)
              try {
                localStorage.setItem('carnival.wand', next)
              } catch {
                /* Session only */
              }
            }}
          >
            <option>Auto</option>
            {Object.keys(colors).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <button onClick={center}>
            <Icon name="reset" />
            Re-center
          </button>
        </nav>
      </footer>
    </>
  )
}
