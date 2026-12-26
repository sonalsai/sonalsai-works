import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { works } from './works'
import { view, wake, calm } from './view'
import title from './title.json'

// One 3D unit is one CSS pixel at z = 0, and world (x, y) is the page's (x - middle, -y),
// so every object sits exactly on the page element it belongs to.
const EYE = 1400   // camera distance
const PAD = 120    // extra canvas above and below the window, hides scroll lag
const DEPTH = 170  // how deep the coloured boxes are
const { damp, clamp, lerp, smootherstep } = THREE.MathUtils

function roundRect(w, h, r) {
  const x = w / 2, y = h / 2
  return new THREE.Shape()
    .moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0)
    .lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2)
    .lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
    .lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
}
function slab(w, h, r, d) {
  const b = d * .25
  return new THREE.ExtrudeGeometry(roundRect(w - 2 * b, h - 2 * b, r - b), { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 12 }).translate(0, 0, b - d)
}
function screen(w, h, r) {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 12), uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + .5, uv.getY(i) / h + .5)
  return g
}

// Devices are built 1 unit wide (windows) or 1 unit tall (phones) and scaled.
const phone = { body: slab(.489, 1, .07, .05), screen: screen(.459, .97, .055).translate(0, 0, .001) }
const win = {
  body: slab(1, .765, .03, .035),
  screen: screen(.976, .671, .016).translate(0, -.035, .001),
  dots: new THREE.ShapeGeometry([0, 1, 2].map(i => new THREE.Shape().absarc(-.455 + i * .032, .3415, .0095, 0, Math.PI * 2)), 10).translate(0, 0, .001),
}

function useLayout() {
  const [layout, set] = useState(null)
  useLayoutEffect(() => {
    const box = el => {
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2 - document.documentElement.clientWidth / 2, y: -(r.top + r.height / 2 + scrollY), w: r.width, h: r.height }
    }
    const measure = () => set({ title: box(document.querySelector('[data-title]')), tiles: [...document.querySelectorAll('[data-tile]')].map(box) })
    const ro = new ResizeObserver(measure)
    ro.observe(document.getElementById('root'))
    document.fonts.ready.then(measure)
    return () => ro.disconnect()
  }, [])
  return layout
}

function Rig() {
  const { camera, scene, gl, size, invalidate } = useThree()
  const light = useRef()

  useLayoutEffect(() => {
    view.invalidate = invalidate
    const env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04)
    scene.environment = env.texture
    scene.environmentIntensity = .3
    scene.add(light.current.target)
    const move = e => {
      if (e.pointerType !== 'mouse' || calm) return
      view.mouse = true
      view.tx = e.clientX / innerWidth * 2 - 1
      view.ty = 1 - e.clientY / innerHeight * 2
      invalidate()
    }
    addEventListener('pointermove', move)
    addEventListener('scroll', wake, { passive: true })
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', wake); env.dispose() }
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, .1), { width: W, height: H } = size
    gl.domElement.closest('.stage').style.transform = `translateY(${scrollY - PAD}px)`
    if (!view.mouse && !calm) { view.tx = Math.sin(view.spin * 4) * .7; view.ty = Math.cos(view.spin * 3) * .5 }
    view.px = damp(view.px, view.tx, 4, dt)
    view.py = damp(view.py, view.ty, 4, dt)
    view.name = calm ? 1 : Math.min(1, view.name + dt / 1.6)
    if (view.ringHover < 0 && !calm) view.spin += dt * .16

    // Moving the eye but keeping z = 0 fixed makes the page behave like a window into the boxes.
    const dx = view.px * 240, dy = view.py * 150, cy = PAD - scrollY - H / 2, n = 100, k = n / EYE
    camera.position.set(dx, cy + dy, EYE)
    camera.updateMatrixWorld()
    camera.projectionMatrix.makePerspective((-W / 2 - dx) * k, (W / 2 - dx) * k, (H / 2 - dy) * k, (-H / 2 - dy) * k, n, 3400)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

    light.current.position.set(-380, cy + 560, 1000)
    light.current.target.position.set(0, cy, 0)
    const moving = Math.abs(view.px - view.tx) + Math.abs(view.py - view.ty) > .002
    if (moving || view.name < 1 || (!calm && scrollY < innerHeight)) invalidate()
  }, -1)

  const x = size.width / 2 + 200, y = size.height / 2 + 200
  return (
    <>
      <ambientLight intensity={.95} />
      <directionalLight ref={light} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-blurSamples={16} shadow-bias={-.0006}>
        <orthographicCamera key={`${x}-${y}`} attach="shadow-camera" args={[-x, x, y, -y, 200, 2600]} />
      </directionalLight>
    </>
  )
}

// Each letter lies flat like the page's own text, then flips out into 3D, left to right.
function Title({ box }) {
  const group = useRef()
  const letters = useMemo(() => {
    const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${title.d}"/></svg>`)
    const s = 1 / title.em, b = title.em * .008
    return paths.flatMap(p => p.toShapes()).map(shape => {
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: title.em * .2, bevelSize: b * .4, bevelThickness: b, bevelSegments: 3, curveSegments: 10 })
        .translate(-title.width / 2, 0, -title.em * .2 - b).scale(s, s, s)
      geometry.computeBoundingBox()
      const at = geometry.boundingBox.getCenter(new THREE.Vector3())
      return { geometry: geometry.translate(-at.x, -at.y, -at.z), at }
    }).sort((a, b) => a.at.x - b.at.x)
  }, [])
  useFrame(() => letters.forEach(({ at }, i) => {
    const k = clamp(view.name * 2 - i / letters.length, 0, 1), hop = Math.sin(k * Math.PI)
    const mesh = group.current.children[i], depth = clamp(k * 4, .02, 1)
    mesh.position.set(at.x, at.y + hop * .22, at.z * depth + hop * .5)
    mesh.rotation.x = (1 - k) ** 3 * -Math.PI * 2
    mesh.scale.z = depth
  }))
  const size = box.w / (title.width / title.em)
  const baseline = box.y + box.h / 2 - box.h * title.ascent / (title.ascent + title.descent)
  return (
    <group ref={group} position={[box.x, baseline, 0]} scale={size}>
      {letters.map(({ geometry }, i) => (
        <mesh key={i} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color="#1A262C" roughness={.7} envMapIntensity={.35} />
        </mesh>
      ))}
    </group>
  )
}

// A coloured box sunk into the page. The stencil keeps its inside from showing past its opening.
function Niche({ tile, color, i }) {
  const [mask, inside] = useMemo(() => {
    const shape = roundRect(tile.w, tile.h, 20)
    return [new THREE.ShapeGeometry(shape, 12), new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -DEPTH)]
  }, [tile.w, tile.h])
  useEffect(() => () => { mask.dispose(); inside.dispose() }, [mask, inside])
  return (
    <group position={[tile.x, tile.y, 0]}>
      <mesh geometry={mask} renderOrder={-2}>
        <meshBasicMaterial colorWrite={false} depthWrite={false} stencilWrite stencilRef={i + 1} stencilZPass={THREE.ReplaceStencilOp} />
      </mesh>
      <mesh geometry={inside} renderOrder={-1} receiveShadow>
        <meshLambertMaterial color={color} side={THREE.BackSide} stencilWrite stencilRef={i + 1} stencilFunc={THREE.EqualStencilFunc} />
      </mesh>
    </group>
  )
}

const ring = new THREE.Vector3(), slot = new THREE.Vector3()

// Seats around the ring: neighbours in the list sit far apart, and no two works share a seat.
const seats = works.map((_, i) => i).sort((a, b) => a * .618 % 1 - b * .618 % 1)

// A click opens the work named on screen, even if it has since drifted from under the pointer.
function open(event, i = -1) {
  if (scrollY > innerHeight / 2 || event.target.closest('.card')) return
  const url = works[view.ringHover < 0 ? i : view.ringHover]?.url
  if (url) window.open(url, '_blank', 'noopener')
}

function Device({ work, i, tile, center, map, onHover }) {
  const group = useRef()
  const me = useRef({ p: calm ? 1 : 0, lift: 0, intro: 0 })
  const { size, invalidate } = useThree()
  const kit = work.phone ? phone : win

  useFrame((_, delta) => {
    const dt = Math.min(delta, .1), s = me.current, W = size.width, vh = size.height - 2 * PAD
    // 0 = orbiting the title, 1 = resting in its box. Works further down the page leave first.
    const late = (1 - i / works.length) * .18
    const goal = calm ? 1 : clamp((scrollY / vh - .03 - late) / .5, 0, 1)
    s.p = Math.abs(goal - s.p) < .001 ? goal : damp(s.p, goal, 9, dt)
    s.lift = damp(s.lift, view.active === i || (view.ringHover === i && s.p < .3) ? 1 : 0, 9, dt)
    // Each work comes out as soon as its own picture is ready.
    if (map.ready) s.intro = calm ? 1 : Math.min(1, s.intro + dt / 1.6)
    const p = smootherstep(s.p, 0, 1), out = 1 - (1 - s.intro) ** 4

    const narrow = W < 700
    const R = (narrow ? W * .66 : Math.min(W * .4, vh * .61, 620)) * lerp(.35, 1, out)
    const tilt = narrow ? .72 : .4
    const a = seats.indexOf(i) / works.length * Math.PI * 2 + view.spin - (1 - out) * 2
    ring.set(Math.sin(a) * R, -Math.cos(a) * R * Math.sin(tilt), Math.cos(a) * R * Math.cos(tilt))
    ring.x += center.x; ring.y += center.y; ring.z += s.lift * 40
    slot.set(tile.x, tile.y, (work.phone ? 20 : -30) + s.lift * 90)

    const g = group.current
    g.position.lerpVectors(ring, slot, p)
    g.position.z += Math.sin(p * Math.PI) * 220
    const turn = work.phone ? -.42 : -.34
    g.rotation.set(
      lerp(.06, lerp(.1, -view.py * .12, s.lift), p),
      lerp(Math.sin(a) * .7, lerp(turn, view.px * .16, s.lift), p) + Math.sin(p * Math.PI) * .6,
      lerp(Math.sin(a * 2 + i) * .07, lerp(work.phone ? .06 : .03, 0, s.lift), p),
    )
    const inRing = (work.phone ? .37 : .33) * (narrow ? W * .86 : R) * out
    const inTile = work.phone ? tile.h * .84 : tile.w * .74
    g.scale.setScalar(map.ready ? Math.max(.001, lerp(inRing, inTile, p)) : .001)
    if (s.p !== goal || (map.ready && s.intro < 1) || (s.lift > .002 && s.lift < .998)) invalidate()
  })

  const inRing = () => me.current.p < .3 && scrollY < innerHeight / 2
  const hover = h => {
    view.ringHover = h
    onHover(h)
    document.body.style.cursor = works[h]?.url ? 'pointer' : ''
    invalidate()
  }
  const over = e => {
    if (!inRing()) return
    e.stopPropagation()
    clearTimeout(view.leaving)
    hover(i)
  }
  // Works drift a little when pointed at, so let go slowly or edge clicks would miss.
  const leave = () => {
    if (view.ringHover !== i) return
    clearTimeout(view.leaving)
    view.leaving = setTimeout(hover, 250, -1)
  }
  return (
    <group ref={group} onPointerOver={over} onPointerOut={leave} onClick={e => { if (inRing()) { e.stopPropagation(); open(e.nativeEvent, i) } }}>
      <mesh geometry={kit.body} castShadow receiveShadow>
        <meshStandardMaterial attach="material-0" color={work.phone ? '#0B0E10' : '#ffffff'} roughness={.35} />
        <meshStandardMaterial attach="material-1" color={work.phone ? '#3A4449' : work.color} roughness={.35} metalness={work.phone ? .5 : 0} />
      </mesh>
      <mesh geometry={kit.screen}><meshBasicMaterial map={map} /></mesh>
      {kit.dots && <mesh geometry={kit.dots}><meshBasicMaterial color={work.color} /></mesh>}
    </group>
  )
}

// Loaded without useLoader, so the name can start while the pictures are still on their way.
const maps = works.map(w => {
  const map = new THREE.Texture()
  map.colorSpace = THREE.SRGBColorSpace
  const load = () => new THREE.ImageLoader().loadAsync(`/shots/${w.shot}`)
  // One more try, then that work just keeps a dark screen.
  load().catch(load).then(image => { map.image = image; map.needsUpdate = true }, () => {}).then(() => { map.ready = true; wake() })
  return map
})

function World({ layout, onReady, onHover }) {
  const gl = useThree(s => s.gl)
  useLayoutEffect(() => {
    for (const m of maps) m.anisotropy = gl.capabilities.getMaxAnisotropy()
    wake()
    requestAnimationFrame(() => requestAnimationFrame(() => { view.name = 0; onReady() }))
  }, [])
  return (
    <>
      <Title box={layout.title} />
      {works.map((w, i) => <Niche key={w.name} i={i} tile={layout.tiles[i]} color={w.color} />)}
      {works.map((w, i) => <Device key={w.name} i={i} work={w} map={maps[i]} tile={layout.tiles[i]} center={layout.title} onHover={onHover} />)}
    </>
  )
}

export default function Scene({ onReady, onHover }) {
  const layout = useLayout()
  return (
    <div className="stage" aria-hidden="true">
      {layout && (
        <Canvas
          flat frameloop="demand" dpr={[1, 2]} shadows={{ type: THREE.VSMShadowMap }} resize={{ scroll: false }}
          gl={{ stencil: true, antialias: true }} camera={{ manual: true }}
          eventSource={document.getElementById('root')} onPointerMissed={open}
          onCreated={s => s.setEvents({ compute: (e, st) => {
            st.pointer.set(e.clientX / st.size.width * 2 - 1, 1 - (e.clientY + PAD) / st.size.height * 2)
            st.raycaster.setFromCamera(st.pointer, st.camera)
          } })}
        >
          <fog attach="fog" args={['#F3F5F6', EYE + 150, EYE + 1300]} />
          <Rig />
          <World layout={layout} onReady={onReady} onHover={onHover} />
        </Canvas>
      )}
    </div>
  )
}
