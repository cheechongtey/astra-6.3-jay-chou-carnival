import { launch } from './timeline.ts'
export const density = { High: 40000, Medium: 22000, Low: 9000 }
export function seeds() {
  let state = 263
  return Float32Array.from({ length: density.High * 4 }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  })
}
export function ageAt(t: number) {
  return t - launch
}
