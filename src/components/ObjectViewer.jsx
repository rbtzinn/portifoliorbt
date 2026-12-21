import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bounds, Center, ContactShadows, OrbitControls } from '@react-three/drei'
import { MODELS } from './Desk.jsx'

// Gira devagar sozinho; arrastar assume o controle.
function Spin({ children, still }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (!still && ref.current) ref.current.rotation.y += delta * 0.35
  })
  return <group ref={ref}>{children}</group>
}

function Controls() {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current?.domElement
    if (el) el.style.touchAction = 'pan-y'
  })
  return <OrbitControls ref={ref} makeDefault enableZoom={false} enablePan={false} minPolarAngle={0.7} maxPolarAngle={1.35} enableDamping />
}

export default function ObjectViewer({ object, reduceMotion }) {
  const Model = MODELS[object]
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 30, position: [0, 2.2, 5] }} gl={{ alpha: true, antialias: true }}>
      <hemisphereLight args={['#fff6ea', '#e6b9a0', 1]} />
      <directionalLight position={[3, 6, 4]} intensity={1.5} />
      <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#d9e6ff" />
      <Bounds fit clip observe margin={1.7}>
        <Spin still={reduceMotion}>
          <Center top>
            <Model />
          </Center>
        </Spin>
      </Bounds>
      <ContactShadows position={[0, 0, 0]} scale={6} opacity={0.3} blur={2.4} far={2} resolution={256} />
      <Controls />
    </Canvas>
  )
}
