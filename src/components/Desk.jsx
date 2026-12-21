import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// Paleta "clay": cores pastel com rugosidade alta. Espelha os tokens --clay-* do CSS.
export const CLAY = {
  mint: '#8fd8b5',
  sky: '#8ec5ff',
  butter: '#ffd36e',
  coral: '#ff8a65',
  lilac: '#b9a6f2',
  pink: '#ff9ec4',
  desk: '#f3b48b',
  paper: '#fff8ee',
  ink: '#2b2540',
  cream: '#f4eadb',
}

function Clay({ color, ...props }) {
  return <meshStandardMaterial color={color} roughness={0.82} metalness={0} {...props} />
}

// Desenha em canvas o conteúdo das telas (evita carregar fontes ou imagens externas).
function useCanvasTexture(draw, width = 512, height = 320) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    draw(ctx, width, height)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [draw, width, height])
}

const drawMapScreen = (ctx, w, h) => {
  ctx.fillStyle = '#eaf4ff'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = CLAY.ink
  ctx.fillRect(0, 0, w, 34)
  ;[CLAY.coral, CLAY.butter, CLAY.mint].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(22 + i * 22, 17, 7, 0, Math.PI * 2)
    ctx.fill()
  })
  // Pernambuco estilizado: faixa longa no sentido leste-oeste
  const pe = [
    [40, 170], [80, 140], [130, 150], [170, 120], [230, 132], [290, 112], [350, 124],
    [410, 108], [470, 122], [482, 150], [470, 178], [430, 196], [380, 186], [320, 206],
    [260, 196], [200, 214], [140, 204], [90, 216], [50, 200],
  ]
  ctx.beginPath()
  pe.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = CLAY.sky
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#4d7fd6'
  ctx.stroke()
  const dots = [[120, 176, CLAY.coral], [250, 160, CLAY.butter], [360, 156, CLAY.coral], [440, 150, CLAY.mint], [300, 182, CLAY.lilac]]
  dots.forEach(([x, y, c]) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(x, y, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  // barras
  ;[60, 96, 44, 120, 82].forEach((bh, i) => {
    ctx.fillStyle = i % 2 ? CLAY.lilac : CLAY.coral
    ctx.fillRect(48 + i * 36, h - 26 - bh * 0.5, 24, bh * 0.5)
  })
  ctx.fillStyle = CLAY.ink
  ctx.font = '600 22px sans-serif'
  ctx.fillText('185', 260, h - 30)
  ctx.font = '500 14px sans-serif'
  ctx.fillText('municípios', 310, h - 30)
}

const drawScannerScreen = (ctx, w, h) => {
  ctx.fillStyle = '#1c1a2b'
  ctx.fillRect(0, 0, w, h)
  const rows = [CLAY.mint, CLAY.butter, CLAY.mint, CLAY.coral, CLAY.mint, CLAY.lilac]
  rows.forEach((c, i) => {
    ctx.fillStyle = c
    ctx.fillRect(28, 26 + i * 46, 26, 26)
    ctx.fillStyle = 'rgba(255,248,238,.75)'
    ctx.fillRect(70, 32 + i * 46, 150 + ((i * 53) % 160), 14)
  })
}

const drawNotebookLabel = (ctx, w, h) => {
  ctx.fillStyle = CLAY.paper
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(43,37,64,.25)'
  ctx.lineWidth = 3
  for (let y = 70; y < h; y += 36) {
    ctx.beginPath()
    ctx.moveTo(20, y)
    ctx.lineTo(w - 20, y)
    ctx.stroke()
  }
  ctx.fillStyle = CLAY.ink
  ctx.font = '700 64px sans-serif'
  ctx.fillText('2027', 30, 62)
}

/* ---------- Objetos ---------- */

function Dossier() {
  return (
    <group>
      <RoundedBox args={[1.7, 0.06, 1.2]} radius={0.03} castShadow receiveShadow position={[0, 0.03, 0]}>
        <Clay color={CLAY.mint} />
      </RoundedBox>
      {[0, 1, 2].map((i) => (
        <mesh key={i} castShadow position={[0.02 * i, 0.08 + i * 0.012, -0.02 * i]} rotation={[0, 0.04 * i - 0.04, 0]}>
          <boxGeometry args={[1.5, 0.01, 1.05]} />
          <Clay color={CLAY.paper} />
        </mesh>
      ))}
      <RoundedBox args={[1.7, 0.05, 1.2]} radius={0.025} castShadow position={[-0.05, 0.16, 0.08]} rotation={[0, -0.12, 0]}>
        <Clay color={CLAY.mint} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.05, 0.22]} radius={0.02} position={[-0.5, 0.16, -0.62]} rotation={[0, -0.12, 0]}>
        <Clay color={'#6cc79c'} />
      </RoundedBox>
      {/* lupa */}
      <group position={[0.45, 0.34, 0.15]} rotation={[-Math.PI / 2 + 0.25, 0, 0.6]}>
        <mesh castShadow>
          <torusGeometry args={[0.32, 0.07, 20, 48]} />
          <Clay color={CLAY.butter} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.3, 40]} />
          <meshStandardMaterial color="#dff3ff" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        <mesh castShadow position={[0, -0.62, 0]}>
          <capsuleGeometry args={[0.07, 0.48, 8, 16]} />
          <Clay color={CLAY.ink} />
        </mesh>
      </group>
    </group>
  )
}

function Monitor() {
  const screen = useCanvasTexture(drawMapScreen)
  return (
    <group>
      <RoundedBox args={[0.9, 0.08, 0.6]} radius={0.04} castShadow receiveShadow position={[0, 0.04, 0]}>
        <Clay color={CLAY.paper} />
      </RoundedBox>
      <mesh castShadow position={[0, 0.45, -0.08]}>
        <capsuleGeometry args={[0.08, 0.6, 8, 16]} />
        <Clay color={CLAY.paper} />
      </mesh>
      <RoundedBox args={[2.5, 1.62, 0.18]} radius={0.1} castShadow position={[0, 1.25, 0]}>
        <Clay color={CLAY.sky} />
      </RoundedBox>
      <mesh position={[0, 1.27, 0.095]}>
        <planeGeometry args={[2.22, 1.34]} />
        <meshStandardMaterial map={screen} roughness={0.5} emissive="#ffffff" emissiveMap={screen} emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

function Notebook() {
  const label = useCanvasTexture(drawNotebookLabel, 256, 320)
  return (
    <group rotation={[0, 0.35, 0]}>
      <RoundedBox args={[1.2, 0.08, 1.5]} radius={0.04} castShadow receiveShadow position={[0, 0.04, 0]}>
        <Clay color={CLAY.paper} />
      </RoundedBox>
      <RoundedBox args={[1.26, 0.05, 1.56]} radius={0.03} castShadow position={[0, 0.105, 0]}>
        <Clay color={CLAY.butter} />
      </RoundedBox>
      <mesh position={[0.1, 0.132, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.7, 0.88]} />
        <meshStandardMaterial map={label} roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-0.6, 0.08, -0.62 + i * 0.155]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.07, 0.018, 8, 20]} />
          <meshStandardMaterial color="#c9c3d6" roughness={0.35} metalness={0.5} />
        </mesh>
      ))}
      {/* lápis */}
      <group position={[0.85, 0.06, 0.1]} rotation={[0, 0.25, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.05, 0.05, 1.1, 6]} />
          <Clay color={CLAY.coral} />
        </mesh>
        <mesh position={[0, -0.62, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.05, 0.14, 6]} />
          <Clay color="#f6d7b0" />
        </mesh>
      </group>
    </group>
  )
}

function CarKey() {
  return (
    <group rotation={[0, -0.5, 0]}>
      <RoundedBox args={[0.62, 0.16, 0.42]} radius={0.08} castShadow position={[0, 0.08, 0]}>
        <Clay color={CLAY.coral} />
      </RoundedBox>
      <mesh position={[0, 0.165, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.07, 24]} />
        <Clay color={CLAY.paper} />
      </mesh>
      <mesh castShadow position={[0.62, 0.06, 0]}>
        <boxGeometry args={[0.7, 0.05, 0.12]} />
        <meshStandardMaterial color="#cfc8dc" roughness={0.35} metalness={0.6} />
      </mesh>
      {[0.42, 0.56, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.06, 0.08]}>
          <boxGeometry args={[0.07, 0.05, 0.06]} />
          <meshStandardMaterial color="#cfc8dc" roughness={0.35} metalness={0.6} />
        </mesh>
      ))}
      <mesh castShadow position={[-0.46, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.03, 10, 36]} />
        <meshStandardMaterial color="#cfc8dc" roughness={0.3} metalness={0.7} />
      </mesh>
      <RoundedBox args={[0.3, 0.06, 0.3]} radius={0.03} castShadow position={[-0.72, 0.04, 0.12]} rotation={[0, 0.6, 0]}>
        <Clay color={CLAY.butter} />
      </RoundedBox>
    </group>
  )
}

function Bike() {
  const tube = (from, to, color = CLAY.lilac, r = 0.035) => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const len = a.distanceTo(b)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    return (
      <mesh castShadow position={mid} quaternion={q}>
        <cylinderGeometry args={[r, r, len, 10]} />
        <Clay color={color} />
      </mesh>
    )
  }
  return (
    <group rotation={[0, -0.6, 0]} scale={0.95}>
      {[-0.52, 0.52].map((x) => (
        <group key={x} position={[x, 0.36, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.32, 0.055, 14, 40]} />
            <Clay color={CLAY.ink} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.06, 0.06, 0.08, 16]} />
            <Clay color={CLAY.paper} />
          </mesh>
        </group>
      ))}
      {tube([-0.52, 0.36, 0], [-0.05, 0.36, 0])}
      {tube([-0.05, 0.36, 0], [0.3, 0.78, 0])}
      {tube([-0.52, 0.36, 0], [-0.18, 0.76, 0])}
      {tube([-0.18, 0.76, 0], [0.3, 0.78, 0])}
      {tube([-0.05, 0.36, 0], [-0.2, 0.86, 0])}
      {tube([0.52, 0.36, 0], [0.32, 0.92, 0])}
      {tube([0.32, 0.92, -0.18], [0.32, 0.92, 0.18], CLAY.ink, 0.03)}
      <RoundedBox args={[0.26, 0.07, 0.14]} radius={0.03} castShadow position={[-0.22, 0.9, 0]}>
        <Clay color={CLAY.coral} />
      </RoundedBox>
    </group>
  )
}

function Scanner() {
  const screen = useCanvasTexture(drawScannerScreen, 256, 300)
  return (
    <group rotation={[0, 0.5, 0]}>
      <RoundedBox args={[0.62, 0.2, 1.1]} radius={0.09} castShadow position={[0, 0.3, 0]} rotation={[0.25, 0, 0]}>
        <Clay color={CLAY.pink} />
      </RoundedBox>
      <mesh position={[0, 0.425, 0.06]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
        <planeGeometry args={[0.44, 0.52]} />
        <meshStandardMaterial map={screen} emissive="#ffffff" emissiveMap={screen} emissiveIntensity={0.4} roughness={0.4} />
      </mesh>
      <RoundedBox args={[0.3, 0.55, 0.26]} radius={0.1} castShadow position={[0, 0.2, 0.55]} rotation={[0.45, 0, 0]}>
        <Clay color="#ff86b5" />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.18, 0.2]} radius={0.06} castShadow position={[0, 0.38, -0.6]} rotation={[0.25, 0, 0]}>
        <Clay color={CLAY.ink} />
      </RoundedBox>
      {/* etiqueta RFID */}
      <group position={[0.75, 0.02, -0.1]} rotation={[0, -0.3, 0]}>
        <RoundedBox args={[0.5, 0.03, 0.32]} radius={0.015} castShadow>
          <Clay color={CLAY.paper} />
        </RoundedBox>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.06, 0.1, 4]} />
          <meshStandardMaterial color="#c9a227" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

function Mug() {
  return (
    <group>
      <mesh castShadow position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.26, 0.23, 0.6, 32]} />
        <Clay color={CLAY.paper} />
      </mesh>
      <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.23, 32]} />
        <Clay color="#6b4a3a" />
      </mesh>
      <mesh castShadow position={[0.3, 0.32, 0]}>
        <torusGeometry args={[0.13, 0.04, 10, 24, Math.PI * 1.3]} />
        <Clay color={CLAY.paper} />
      </mesh>
    </group>
  )
}

export const MODELS = { dossier: Dossier, monitor: Monitor, notebook: Notebook, key: CarKey, bike: Bike, scanner: Scanner }

// Posições na mesa (x, z) e escala, para desktop.
// `hit` é a caixa de clique fixa: o objeto sobe no hover e não pode fugir do cursor.
const SPOTS = {
  monitor: { p: [0, -1.45], s: 1, hit: [2.7, 2.4, 1], hy: 1.1 },
  dossier: { p: [-2.55, 0.55], s: 1, hit: [2, 0.9, 1.5], hy: 0.3 },
  notebook: { p: [2.55, -0.85], s: 1, hit: [2, 0.6, 2], hy: 0.2 },
  key: { p: [-0.1, 1.35], s: 1.05, hit: [2.1, 0.8, 1.1], hy: 0.25 },
  bike: { p: [2.45, 1.25], s: 1.05, hit: [1.5, 1.1, 0.8], hy: 0.5 },
  scanner: { p: [-2.55, -1.35], s: 0.95, hit: [1.7, 1, 1.6], hy: 0.4 },
}

const hitMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })

function Item({ project, active, onHover, onSelect, label, reduceMotion, index }) {
  const ref = useRef()
  const lift = useRef(0)
  const Model = MODELS[project.object]
  const spot = SPOTS[project.object]
  const isActive = active === project.slug

  useFrame((state, delta) => {
    if (!ref.current) return
    const target = isActive ? 1 : 0
    lift.current = reduceMotion ? target : THREE.MathUtils.damp(lift.current, target, 8, delta)
    const idle = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.2 + index) * 0.02
    ref.current.position.y = lift.current * 0.25 + idle
    const s = spot.s * (1 + lift.current * 0.08)
    ref.current.scale.setScalar(s)
    ref.current.rotation.y = lift.current * 0.15
  })

  return (
    <group position={[spot.p[0], 0, spot.p[1]]}>
      <group ref={ref}>
        <Model />
      </group>
      <mesh
        position={[0, spot.hy, 0]}
        material={hitMaterial}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(project.slug)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover(null)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(project.slug)
        }}
      >
        <boxGeometry args={spot.hit} />
      </mesh>
      {isActive && (
        <Html position={[0, project.object === 'monitor' ? 2.55 : 1.45, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`desk-label desk-label--${project.color}`}>
            <span>{label}</span>
            <strong>{project.title}</strong>
          </div>
        </Html>
      )}
    </group>
  )
}

// Ajusta a câmera ao formato da tela: em retrato a mesa precisa de mais distância.
function TouchRotate() {
  const ref = useRef()
  // gira só na horizontal e deixa o gesto vertical rolar a página
  useEffect(() => {
    const el = ref.current?.domElement
    if (el) el.style.touchAction = 'pan-y'
  })
  return (
    <OrbitControls
      ref={ref}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={0.9}
      maxPolarAngle={0.9}
      minAzimuthAngle={-0.8}
      maxAzimuthAngle={0.8}
      target={[0, 0.55, 0.1]}
      enableDamping
      rotateSpeed={0.6}
    />
  )
}

// Vista inicial em ângulo; com a rolagem (progress 0 → 1) a câmera sobe até ver a mesa de cima.
const ANGLE_START = Math.atan2(0.78, 0.62)
const ANGLE_END = 0.16

function Rig({ compact, reduceMotion, progress }) {
  const { camera, size } = useThree()
  const aspect = size.width / size.height
  const base = useRef({ dist: 10 })
  const eased = useRef(0)
  useEffect(() => {
    // distância que cabe a mesa inteira na altura e na largura do canvas (fov vertical 32°)
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(16))
    const fitHeight = 6 / span
    const fitWidth = 9.8 / (span * aspect)
    // em tela estreita a mesa pode sangrar nas laterais: dá para girar com o dedo
    const dist = Math.max(fitHeight, aspect < 1 ? fitWidth * 0.72 : fitWidth) * 1.04
    base.current.dist = dist
    camera.position.set(0, dist * 0.62, dist * 0.78)
    camera.lookAt(0, 0.55, 0.1)
    camera.updateProjectionMatrix()
  }, [aspect, camera])

  const group = useThree((s) => s.scene)
  useFrame((state, delta) => {
    if (compact || reduceMotion) return
    const target = state.pointer.x * 0.08 * (1 - eased.current)
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, target, 3, delta)

    // amortece o valor da rolagem para a câmera não "tremer" com a roda do mouse
    const p = progress?.current ?? 0
    eased.current = THREE.MathUtils.damp(eased.current, p, 6, delta)
    const k = eased.current * eased.current * (3 - 2 * eased.current) // smoothstep
    const angle = THREE.MathUtils.lerp(ANGLE_START, ANGLE_END, k)
    const dist = base.current.dist * (1 - 0.12 * k)
    const ty = THREE.MathUtils.lerp(0.55, 0, k)
    camera.position.set(0, ty + dist * Math.cos(angle), 0.1 + dist * Math.sin(angle))
    camera.lookAt(0, ty, 0.1)
  })
  return null
}

export default function Desk({ projects, lang, active, onHover, onSelect, compact, reduceMotion, progress }) {
  useEffect(() => () => {
    document.body.style.cursor = ''
  }, [])

  return (
    <Canvas
      shadows={!compact}
      dpr={compact ? [1, 1.5] : [1, 2]}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 6, 7.5] }}
      gl={{ antialias: true, alpha: true, powerPreference: compact ? 'low-power' : 'high-performance' }}
      onPointerMissed={() => onHover(null)}
    >
      <Rig compact={compact} reduceMotion={reduceMotion} progress={progress} />
      <hemisphereLight args={['#fff6ea', '#e6b9a0', 0.9]} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={1.6}
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 4, -2]} intensity={0.45} color="#d9e6ff" />

      <RoundedBox args={[9, 0.5, 5.8]} radius={0.22} smoothness={6} position={[0, -0.25, 0]} receiveShadow>
        <Clay color={CLAY.desk} />
      </RoundedBox>
      <group position={[1.15, 0, -0.35]}>
        <Mug />
      </group>

      {projects.map((project, index) => (
        <Item
          key={project.slug}
          index={index}
          project={project}
          label={project[lang].object}
          active={active}
          onHover={onHover}
          onSelect={onSelect}
          reduceMotion={reduceMotion}
        />
      ))}

      <ContactShadows position={[0, 0.005, 0]} scale={10} opacity={0.32} blur={2.4} far={2.2} resolution={compact ? 256 : 512} frames={compact ? 1 : Infinity} />

      {compact && <TouchRotate />}
    </Canvas>
  )
}
