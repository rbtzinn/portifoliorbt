import { Suspense, lazy } from 'react'

// O Remotion (~120 KB gzip) vem num pedaço separado: o texto da página aparece antes.
// Enquanto carrega, a moldura já ocupa o espaço certo (16:9), sem pulo de layout.
const ReelPlayer = lazy(() => import('./ReelPlayer.jsx'))

export default function Reel(props) {
  return (
    <Suspense fallback={<figure className={`reel${props.className ? ` ${props.className}` : ''}`} aria-label={props.label} />}>
      <ReelPlayer {...props} />
    </Suspense>
  )
}
