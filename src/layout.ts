// Metres. Venue brochure pitch and track, original engineer's truss count.
// All tier profiles, staging dimensions and seated offsets are estimates.
export const pitch = { width: 68, length: 105 }
export const track = { lanes: 9, width: 1.22, radius: 36.5, lap: 400 }
export const straight = (track.lap - 2 * Math.PI * (track.radius + 0.3)) / 2
export const trusses = 38
export const tiers = [
  { radius: 56, base: 1, rows: 30, rise: 0.4 },
  { radius: 76, base: 17, rows: 17, rise: 0.5 },
  { radius: 86, base: 30, rows: 25, rise: 0.56 },
]
export const tread = 0.8
export const elongation = 42
export const stageZ = -64

// Left and right of the audience facing the stage, starting near the stage.
export const sections = [
  ['116', '115', '114', '113', '112', '111', '110', '109', '108'],
  ['131A', '131B', '132', '133', '134', '101', '102', '103'],
]
export const blocks = ['A', 'B', 'C'].flatMap((band, row) =>
  Array.from({ length: 6 }, (_, i) => {
    const edge = i === 0 || i === 5
    const middle = i === 2 || i === 3
    const end = row === 0 ? -21 : row === 1 ? 9 : middle ? 31 : 49
    const start = row === 0 ? (edge ? -38 : -51) : row === 1 ? -18 : 12
    return {
      name: band + (i + 1),
      x: (i - 2.5) * (middle && row === 2 ? 16 : 11),
      z: (start + end) / 2,
      width: middle && row === 2 ? 5 : 9,
      depth: end - start,
    }
  }),
)
export const steps = [0.6, 1, 2, 3]
