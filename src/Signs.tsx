import { CanvasTexture, SRGBColorSpace, Vector3 } from 'three'
import { blocks, sections } from './layout'
import { bowl } from './venue'

function texture(label: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#101328'
  ctx.fillRect(0, 0, 512, 256)
  ctx.fillStyle = '#e6eaff'
  ctx.font = 'bold 155px sans-serif'
  ctx.fillText(label, 256, 134)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
const signs = [
  ...sections.flatMap((side, i) =>
    side.map((label, j) => ({
      label,
      position: bowl(
        (i ? 1 : -1) * (2.24 - (j * 1.8) / (side.length - 1)),
        74,
        16,
      ),
    })),
  ),
  ...blocks.map(({ name, x, z }) => ({
    label: name,
    position: new Vector3(x, 4, z),
  })),
  { label: 'FOH', position: new Vector3(0, 6, 21) },
].map((sign) => ({ ...sign, map: texture(sign.label) }))

export function Signs({ orbit }: { orbit: boolean }) {
  return (
    <>
      {orbit &&
        signs.map(({ position, label, map }) => (
          <sprite
            layers-mask={2}
            key={label}
            position={position}
            scale={[8, 4, 1]}
          >
            <spriteMaterial map={map} sizeAttenuation />
          </sprite>
        ))}
    </>
  )
}
