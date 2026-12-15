import { useFrame } from '@react-three/fiber'
import { mediaTransport } from './media'

export const clock = mediaTransport(invalidateShow)
export const frame = { seconds: 0, capture: 0, due: false, revision: 0 }
export function invalidateShow() {
  frame.revision++
}

// The broadcast samples exact video ticks. Restore the viewer's fractional
// position before post-processing, even on frames without a feed update.
export function useShowFrame(update: (t: number) => void) {
  useFrame(() => {
    if (frame.due) update(frame.capture)
  }, 0.6)
  useFrame(() => {
    if (!frame.due || frame.seconds !== frame.capture) update(frame.seconds)
  }, 0.8)
}
