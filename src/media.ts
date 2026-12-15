import { duration, transport } from './timeline.ts'

function preferences() {
  try {
    const { volume, muted } = JSON.parse(
      localStorage.getItem('concert.audio') ?? '{}',
    )
    if (
      typeof volume === 'number' &&
      volume >= 0 &&
      volume <= 1 &&
      typeof muted === 'boolean'
    )
      return { volume: Number(volume), muted: Boolean(muted) }
  } catch {
    /* Storage is optional. */
  }
  return { volume: 0.7, muted: false }
}

function release(v: HTMLVideoElement | null) {
  if (!v) return
  v.oncanplay =
    v.onerror =
    v.onended =
    v.onwaiting =
    v.onplaying =
    v.onseeked =
      null
  v.pause()
  URL.revokeObjectURL(v.src)
  v.removeAttribute('src')
  v.load()
}

export function mediaTransport(invalidate: () => void) {
  const visual = transport()
  let active: HTMLVideoElement | null = null,
    candidate: HTMLVideoElement | null = null
  let position = 0,
    pending: number | null = null,
    generation = 0
  let following = false,
    running = false,
    hidden = false,
    waiting = false
  let audio = preferences(),
    video = false,
    message = ''
  const blocked = 'Playback blocked. Press Play to continue.'
  function sound() {
    if (active) {
      active.volume = audio.volume
      active.muted = audio.muted
    }
  }
  function sample(now: number) {
    if (!following && !hidden) {
      position = visual.sample(now)
      running = visual.playing
    } else if (active && pending === null && !waiting && running && !hidden) {
      position = Math.min(duration, active.currentTime)
      if (position >= duration || active.ended)
        seek(active.ended ? active.duration : duration, now)
    }
    return position
  }
  function resume(now: number) {
    if (!running || hidden || pending !== null) return
    if (!following || !active) return visual.play(now)
    const token = ++generation
    active.play().catch((err) => {
      if (token !== generation) return
      if (err.name === 'NotAllowedError') {
        running = false
        message = blocked
      } else fail()
    })
  }
  function stop(now: number) {
    generation++
    visual.pause(now)
    active?.pause()
    waiting = false
  }
  function seek(t: number, now: number) {
    if (!Number.isFinite(t)) return
    t = Math.min(duration, Math.max(0, t))
    stop(now)
    pending = null
    following = !!active && t < active.duration && t < duration
    if (t === duration) running = false
    if (active && following) {
      const v = active
      pending = t
      const token = generation
      v.onseeked = () => {
        if (token !== generation || v.seeking || pending === null) return
        position = pending
        pending = null
        waiting = false
        invalidate()
        resume(performance.now())
      }
      v.currentTime = t
    } else {
      position = t
      visual.seek(t, now)
      resume(now)
      invalidate()
    }
  }
  function replace(next: HTMLVideoElement | null) {
    const now = performance.now()
    const t = next
      ? (pending ?? sample(now))
      : following
        ? position
        : sample(now)
    stop(now)
    release(active)
    active = next
    video = !!next?.videoWidth
    message = ''
    if (next) {
      next.onerror = () => {
        if (next === active) fail()
      }
      next.onwaiting = () => {
        if (next === active && !next.paused) waiting = true
      }
      next.onplaying = () => {
        if (next === active) waiting = false
      }
      next.onended = () => {
        if (next === active && following && next.ended && pending === null)
          seek(next.duration, performance.now())
      }
      sound()
    }
    seek(t, now)
  }
  function fail() {
    replace(null)
    message = 'Recording failed. Continuing in visual-only mode.'
  }
  function cancel() {
    release(candidate)
    candidate = null
  }
  function select(file: File) {
    cancel()
    const v = document.createElement('video')
    candidate = v
    v.preload = 'auto'
    v.muted = true
    function reject() {
      if (candidate !== v) return
      cancel()
      message = 'Cannot play this file. Try MP3, AAC in M4A or H.264 in MP4.'
    }
    v.onerror = reject
    v.oncanplay = () => {
      if (candidate !== v) return
      if (!Number.isFinite(v.duration) || v.duration <= 0) {
        reject()
        return
      }
      v.oncanplay = null
      candidate = null
      replace(v)
    }
    v.src = URL.createObjectURL(file)
  }
  return {
    sample,
    seek,
    select,
    get playing() {
      return running
    },
    get target() {
      return pending
    },
    get image() {
      return following && video ? active : null
    },
    get state() {
      return {
        audio,
        video,
        message,
        loading: !!candidate,
        kind: active ? (active.videoWidth ? 'Video' : 'Audio') : '',
      }
    },
    dismiss() {
      message = ''
    },
    toggleVideo() {
      video = !video
      invalidate()
    },
    setSound(volume: number, muted: boolean) {
      audio = { volume, muted }
      sound()
      try {
        localStorage.setItem('concert.audio', JSON.stringify(audio))
      } catch {
        /* Keep session values. */
      }
    },
    remove() {
      cancel()
      replace(null)
    },
    play(now: number) {
      if (message === blocked) message = ''
      running = true
      resume(now)
    },
    pause(now: number) {
      sample(now)
      running = false
      // A pause during a pending seek must still commit the selected frame.
      if (pending === null) stop(now)
    },
    replay(now: number) {
      message = ''
      running = true
      seek(0, now)
    },
    visibility(value: boolean, now: number) {
      if (value === hidden) return
      sample(now)
      hidden = value
      if (hidden) {
        if (pending === null) stop(now)
      } else resume(now)
    },
    dispose() {
      cancel()
      stop(performance.now())
      release(active)
      active = null
      pending = null
      following = running = hidden = video = false
    },
  }
}
