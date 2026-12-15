import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type Texture,
} from 'three'

// Neutral pose in metres. Keep the underside of the jaw forward of the neck.
export function headGeometry() {
  const g = new SphereGeometry(1, 112, 128),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i)
    const y = b * 0.115 + 0.004
    const x = a * 0.081 * (1 + 0.18 * Math.max(0, -b))
    const bump = (u: number, h: number, w: number, d: number) =>
      Math.exp(-(((Math.abs(x) - u) / w) ** 2 + ((y - h) / d) ** 2))
    const depth =
      c < 0
        ? c * 0.099
        : c * 0.087 +
          Math.min(1, c * 4) *
            (0.008 * bump(0.043, -0.026, 0.024, 0.022) +
              0.008 * bump(0, -0.064, 0.038, 0.02) +
              0.013 * bump(0, -0.017, 0.011, 0.037) +
              0.012 * bump(0, -0.033, 0.014, 0.012) +
              0.008 * bump(0.014, -0.035, 0.008, 0.007) -
              0.004 * bump(0.032, 0.006, 0.019, 0.011) +
              0.004 * bump(0.035, 0.021, 0.03, 0.009))
    p.setXYZ(i, x, y, depth + 0.054 * Math.max(0, -b) ** 4)
  }
  g.computeVertexNormals()
  return g
}

// Use the portrait as a diffuse surface on the moving sculpt. Taper the
// projection into the base skin tone before the ears and behind the jaw.
export function skinMaterial(
  map: Texture,
  expression: { open: number; blink: number },
) {
  const material = new MeshStandardMaterial({ map, roughness: 0.83 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.singing = {
      get value() {
        return expression.open
      },
    }
    shader.uniforms.blinking = {
      get value() {
        return expression.blink
      },
    }
    shader.vertexShader =
      'varying vec3 localFace; uniform float singing;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 localFace=position;
 float jaw=(1.-smoothstep(-.079,-.052,position.y))*smoothstep(-.02,.075,position.z);
 transformed.y-=.010*singing*jaw;
 transformed.z-=.003*singing*jaw;
 `,
      )
    shader.fragmentShader =
      'varying vec3 localFace; uniform float singing,blinking;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
 vec2 st=vec2(.5,.511)+localFace.xy*vec2(4.12,4.22);
 float side=abs(st.x-.5);
 float edge=smoothstep(.014,.054,localFace.z)*(1.-smoothstep(.276,.317,side))*smoothstep(.05,.14,st.y);
 float eye=(1.-smoothstep(.052,.084,abs(side-.13)))*(1.-smoothstep(.012,.05,abs(st.y-.542)));
 float lid=eye*blinking;
 float lash=lid*(1.-smoothstep(.0007,.0028,abs(st.y-.538+.004*cos(35.*(side-.13)))));
 st.y+=lid*clamp((st.y-.536)*16.,-.024,.029);
 float seam=.249-.012*pow(min(1.,side/.1),2.);
 float gap=.029*singing*(1.-smoothstep(.018,.096,side));
 float delta=st.y-seam;
 st.y-=clamp(delta,-gap,gap)*(1.-smoothstep(.024,.081,abs(delta)));
 vec3 complexion=texture2D(map,st).rgb;
 float inside=(1.-smoothstep(gap,gap+.002,abs(delta)))*smoothstep(.0,.004,gap);
 vec3 oral=mix(vec3(.052,.006,.015),vec3(.64,.48,.385),smoothstep(.0,.003,delta-gap+.008)*smoothstep(.01,.019,gap));
 complexion=mix(complexion,oral,inside);
 complexion=mix(complexion,vec3(.045,.021,.02),lash);
 diffuseColor.rgb=mix(vec3(.797,.407,.254),complexion,edge);
 `,
      )
  }
  return material
}

// Curved, tapered locks follow the skull from crown to temple or brow.
// Merge them into one mesh so the fine tips cost a single draw.
export function hairGeometry() {
  const points: number[] = [],
    indices: number[] = []
  const rows = 13,
    sections = 6
  for (let j = 0; j < 360; j++) {
    const a = j * 2.399963,
      front = Math.max(0, Math.cos(a))

    const end =
      2.04 -
      1.01 * front ** 1.8 +
      0.057 * Math.sin(j * 3.7) +
      0.46 * Math.max(0, -Math.cos(a))
    const radius = 0.91 + 0.09 * (0.5 + 0.5 * Math.sin(j * 0.53))
    const width = j % 3 === 0 ? 0.009 : 0.0037
    const start = points.length / 3
    for (let i = 0; i <= rows; i++) {
      const t = i / rows
      const angle =
        a + 0.25 * (1 - t) + 0.12 * Math.sin(t * 4 + j * 0.17) * front
      const arc = 0.05 + t * end
      const r = Math.sin(arc) * radius
      const x = 0.089 * r * Math.sin(angle)
      const y = 0.035 + 0.099 * Math.cos(arc) * radius
      const z = 0.099 * r * Math.cos(angle) - 0.005
      const w = width * (1 - t ** 3)
      for (let k = 0; k < sections; k++) {
        const b = (k * 2 * Math.PI) / sections
        const along = w * Math.cos(b),
          out = w * 0.58 * Math.sin(b)
        const p = new Vector3(
          x + along * Math.cos(angle) + out * Math.sin(angle),
          y + out * Math.cos(arc),
          z - along * Math.sin(angle) + out * Math.cos(angle),
        )
        points.push(p.x, p.y, p.z)
        const u = start + i * sections + k,
          v = start + i * sections + ((k + 1) % sections)
        if (i < rows)
          indices.push(u, v, u + sections, v, v + sections, u + sections)
      }
    }
  }
  // Side part above the viewer's right brow. Fan each section into
  // the temples, with longer, lifted strands crossing the crown to the left.
  for (let n = 0; n < 260; n++) {
    const left = n < 176
    const d = left ? -1 : 1
    const u = (n * 0.618034) % 1
    const h = 0.004 * Math.sin(n * 12.3)
    const start = points.length / 3
    const root = new Vector3(
      0.031 + h - 0.008 * u,
      0.074 + 0.051 * u,
      0.065 - 0.066 * u,
    )
    const crest = new Vector3(
      left ? -0.031 : 0.06,
      (left ? 0.084 : 0.071) + (left ? 0.064 : 0.033) * u + h,
      0.098 - 0.077 * u,
    )
    const bend = new Vector3(
      d * (0.077 + 0.023 * u),
      (left ? 0.094 : 0.065) + 0.031 * u + h,
      0.084 - 0.087 * u,
    )
    const tip = new Vector3(
      d * (0.065 + 0.026 * u) + h * 0.6,
      0.008 + 0.06 * u + h * 2,
      0.05 - 0.084 * u,
    )
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        k = 1 - t
      const p = root
        .clone()
        .multiplyScalar(k ** 3)
        .addScaledVector(crest, 3 * k * k * t)
        .addScaledVector(bend, 3 * k * t * t)
        .addScaledVector(tip, t ** 3)
      p.y += 0.005 * Math.sin(n * 7.24 + t * 5) * Math.sin(t * Math.PI)
      p.z += 0.004 * Math.cos(n * 3.85 + t * 4)
      const w =
        (0.001 + (0.003 * (n % 5)) / 5) * Math.sin(Math.PI * (0.13 + 0.87 * t))
      for (let j = 0; j < sections; j++) {
        const b = (j * 2 * Math.PI) / sections
        const r = Math.cos(b) * w
        points.push(p.x + d * r * t, p.y + r * (1 - t), p.z + w * Math.sin(b))
        const a = start + i * sections + j,
          next = start + i * sections + ((j + 1) % sections)
        if (i < rows)
          indices.push(
            a,
            next,
            a + sections,
            next,
            next + sections,
            a + sections,
          )
      }
    }
  }
  // Loose wisps break up the crown along the long side of the part.
  for (let j = 0; j < 72; j++) {
    const start = points.length / 3,
      x = 0.024 - (0.039 * (j % 11)) / 10,
      z = 0.015 + 0.043 * Math.sin(j * 7.8)
    for (let i = 0; i <= rows; i++) {
      const t = i / rows
      const w = 0.002 * (1 - t)
      for (let k = 0; k < sections; k++) {
        const b = (k * 2 * Math.PI) / sections
        points.push(
          x -
            0.038 * t +
            0.016 * t * t +
            0.009 * Math.sin(j * 6.37) * t +
            w * Math.cos(b),
          0.116 + 0.04 * t - 0.021 * t * t + 0.008 * t * Math.sin(j * 8),
          z - 0.006 * t + w * Math.sin(b),
        )
        const a = start + i * sections + k,
          next = start + i * sections + ((k + 1) % sections)
        if (i < rows)
          indices.push(
            a,
            next,
            a + sections,
            next,
            next + sections,
            a + sections,
          )
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
