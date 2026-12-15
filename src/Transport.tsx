import { useEffect, useRef, useState } from 'react'
import { clock, frame, invalidateShow } from './playback'
import { duration } from './timeline'

function stamp(t: number) {
  return [Math.floor(t / 60), Math.floor(t % 60)]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}
export function Transport() {
  const file = useRef<HTMLInputElement>(null)
  const [media, setMedia] = useState(() => clock.state)
  const { audio, kind, video, message, loading } = media
  const slider = useRef<HTMLInputElement>(null)
  const label = useRef<HTMLOutputElement>(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const value = new URLSearchParams(location.search).get('lightingTime')
    if (value !== null && Number.isFinite(+value)) {
      clock.pause(performance.now())
      clock.seek(+value, performance.now())
    } else clock.replay(performance.now())
    const visibility = () =>
      clock.visibility(document.hidden, performance.now())
    visibility()
    document.addEventListener('visibilitychange', visibility)
    let id = 0
    let previous: typeof media | undefined
    function paint() {
      const state = clock.state
      if (
        !previous ||
        state.audio !== previous.audio ||
        state.video !== previous.video ||
        state.kind !== previous.kind ||
        state.loading !== previous.loading ||
        state.message !== previous.message
      ) {
        previous = state
        setMedia(state)
      }
      const t = clock.target ?? frame.seconds
      slider.current!.value = String(t)
      const text = stamp(t)
      if (label.current!.textContent !== text) {
        label.current!.textContent = text
        slider.current!.setAttribute('aria-valuetext', text)
      }
      setPlaying(clock.playing)
      id = requestAnimationFrame(paint)
    }
    paint()
    return () => {
      clock.dispose()
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  return (
    <section className="player" aria-label="Show playback">
      {message && (
        <div role="alert">
          {message}
          <button aria-label="Dismiss" onClick={() => clock.dismiss()}>
            ×
          </button>
        </div>
      )}
      <div className="transport">
        <button
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => {
            const now = performance.now()
            if (clock.playing) clock.pause(now)
            else if (clock.sample(now) === duration) clock.replay(now)
            else clock.play(now)
            invalidateShow()
          }}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
            <path
              d={playing ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 2l13 8-13 8z'}
            />
          </svg>
        </button>
        <button
          aria-label="Replay"
          onClick={() => {
            clock.replay(performance.now())
            invalidateShow()
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 3v5h5M3 8a7 7 0 1 1 0 5" />
          </svg>
        </button>
        <b>七里香</b>
        <input
          ref={slider}
          aria-label="Seek"
          type="range"
          min="0"
          max={duration}
          step="0.001"
          defaultValue="0"
          onChange={(e) => {
            clock.seek(e.target.valueAsNumber, performance.now())
          }}
        />
        <span>
          <output ref={label}>00:00</output> / 06:35
        </span>
        <div className="media">
          <input
            hidden
            type="file"
            aria-label="Local recording"
            ref={file}
            accept="audio/*,video/*"
            onChange={(e) => {
              const selected = e.target.files?.[0]
              if (selected) clock.select(selected)
              e.target.value = ''
            }}
          />
          <button
            onClick={() => file.current?.click()}
            title="Choose local audio or video"
          >
            {loading ? 'Loading…' : kind ? 'Replace' : 'Add media'}
          </button>
          {kind === 'Video' && (
            <div className="sources" aria-label="Stage screens" role="group">
              {['Live', 'Video'].map((name) => (
                <button
                  key={name}
                  aria-pressed={video === (name === 'Video')}
                  onClick={() => {
                    if (video !== (name === 'Video')) clock.toggleVideo()
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {kind && (
            <>
              <button
                aria-label={audio.muted ? 'Unmute' : 'Mute'}
                onClick={() => clock.setSound(audio.volume, !audio.muted)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M2 7h3l5-4v14l-5-4H2z" />
                  <path
                    d={
                      audio.muted || !audio.volume
                        ? 'M13 7l6 6m-6 0 6-6'
                        : 'M13 7q3 3 0 6m2-9q6 6 0 12'
                    }
                  />
                </svg>
              </button>
              <input
                type="range"
                aria-label="Volume"
                min="0"
                max="100"
                value={Math.round(audio.volume * 100)}
                onChange={(e) =>
                  clock.setSound(e.target.valueAsNumber / 100, audio.muted)
                }
              />
              <span>{Math.round(audio.volume * 100)}%</span>
            </>
          )}
          {(kind || loading) && (
            <button
              aria-label="Remove media"
              title="Remove media"
              onClick={() => clock.remove()}
            >
              ×
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
