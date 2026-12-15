import { CanvasTexture, DoubleSide, SRGBColorSpace } from 'three'

// Separate printed layers in stage coordinates keep the leaves behind the cast.
function artwork(layer: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1280
  const c = canvas.getContext('2d')!
  let seed = 378 + layer
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  if (!layer) {
    const g = c.createRadialGradient(1024, 940, 10, 1024, 920, 1150)
    g.addColorStop(0, '#165cff')
    g.addColorStop(0.47, '#0718b8')
    g.addColorStop(1, '#10063c')
    c.fillStyle = g
    c.fillRect(0, 0, 2048, 1280)
    for (let i = 0; i < 1200; i++) {
      c.fillStyle = i % 6 ? '#90defe94' : '#ffa3f7'
      c.beginPath()
      c.arc(random() * 2048, random() * 1280, random() ** 4 * 3 + 0.5, 0, 7)
      c.fill()
    }
  }
  function fern(
    x: number,
    y: number,
    angle: number,
    size: number,
    hot: boolean,
  ) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(size, size)
    const gradient = c.createLinearGradient(0, 0, 0, -540)
    gradient.addColorStop(0, hot ? '#391086' : '#0d29af')
    gradient.addColorStop(0.65, hot ? '#fc128a' : '#00cffb')
    gradient.addColorStop(1, hot ? '#ff83df' : '#a3fff3')
    c.strokeStyle = c.fillStyle = gradient
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(60, -280, 0, -530)
    c.stroke()
    for (let j = 0; j < 14; j++)
      for (const s of [-1, 1]) {
        const u = (j + 1) / 15
        const w = 140 * Math.sin(Math.PI * u) ** 0.65
        c.save()
        c.translate(120 * u * (1 - u), -510 * u)
        c.scale(s, 1)
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(18, -35, w * 0.65, -82, w, -54 - w * 0.33)
        c.bezierCurveTo(w * 0.86, -15, w * 0.4, -13, 0, 0)
        c.fill()
        c.strokeStyle = '#c4fcff64'
        c.lineWidth = 1.3
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(w * 0.62, -44, w * 0.92, -54 - w * 0.28)
        c.stroke()
        c.restore()
      }
    c.restore()
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      fern(
        1024 +
          s *
            ((layer === 2 ? 880 : 250) + random() * (layer === 2 ? 128 : 720)),
        1320,
        -s * (random() - 0.25) * 0.77,
        0.6 + random() * 0.95,
        layer === 2 || i % 4 === 1,
      )
    if (layer === 2)
      for (let i = 0; i < 4; i++)
        fern(
          1024 + s * 1060,
          1100 - i * 183,
          -s * (0.3 + random() * 0.48),
          0.55 + random() * 0.42,
          i !== 2,
        )
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
const layers = [0, 1, 2].map(artwork)
export function Scenery() {
  return (
    <>
      {layers.map((map, i) => (
        <mesh key={i} position={[0, 11, [-6.65, -6.35, 5.99][i]]}>
          <planeGeometry args={[i === 2 ? 31 : 28.8, 18]} />
          <meshBasicMaterial
            map={map}
            alphaTest={0.38}
            side={DoubleSide}
            color={i === 0 ? '#8691ff' : 'white'}
          />
        </mesh>
      ))}
    </>
  )
}
