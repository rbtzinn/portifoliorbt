import { useEffect, useRef, useState } from 'react'
import { Player, Thumbnail } from '@remotion/player'
import { CASE_LENGTH, CLIP_LENGTH, CaseIntro, FPS, H, ProjectClip, Showreel, W, showreelLength } from '../remotion/scenes.jsx'
import { useReducedMotion } from '../hooks.js'
import { useLang } from '../i18n.jsx'

const playerStyle = { width: '100%', height: 'auto', aspectRatio: `${W} / ${H}`, display: 'block' }

// Tipos de vídeo: a composição e a duração moram aqui, junto do Remotion,
// para as páginas não puxarem o Remotion para o pacote principal.
const KINDS = {
  showreel: { component: Showreel, length: (p) => showreelLength(p.projects.length), still: () => 60 },
  clip: { component: ProjectClip, length: () => CLIP_LENGTH },
  case: { component: CaseIntro, length: () => CASE_LENGTH },
}

/*
  Vídeo Remotion ao vivo no site.
  - Toca só quando está na tela (IntersectionObserver) e pausa fora dela.
  - Com movimento reduzido mostra um quadro parado.
  - `pausable`: botão de pausar para vídeo longo em loop (WCAG 2.2.2).
  - `restartKey`: quando muda, volta ao início e toca de novo (troca de projeto no hover).
*/
export default function ReelPlayer({ kind, inputProps, loop = true, pausable = false, restartKey, label, className }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const playerRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [userPaused, setUserPaused] = useState(false)

  const spec = KINDS[kind]
  const durationInFrames = spec.length(inputProps)
  const stillFrame = spec.still ? spec.still(inputProps) : durationInFrames - 1

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player || reduce) return
    if (visible && !userPaused) player.play()
    else player.pause()
  }, [visible, userPaused, reduce])

  useEffect(() => {
    const player = playerRef.current
    if (!player || reduce || restartKey === undefined) return
    player.seekTo(0)
    if (visible && !userPaused) player.play()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey])

  return (
    <figure className={`reel${className ? ` ${className}` : ''}`} ref={wrapRef} aria-label={label}>
      {reduce ? (
        <Thumbnail
          component={spec.component}
          inputProps={inputProps}
          compositionWidth={W}
          compositionHeight={H}
          durationInFrames={durationInFrames}
          fps={FPS}
          frameToDisplay={stillFrame}
          style={playerStyle}
        />
      ) : (
        <Player
          ref={playerRef}
          component={spec.component}
          inputProps={inputProps}
          compositionWidth={W}
          compositionHeight={H}
          durationInFrames={durationInFrames}
          fps={FPS}
          loop={loop}
          moveToBeginningWhenEnded={loop}
          initiallyMuted
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          acknowledgeRemotionLicense
          style={playerStyle}
        />
      )}
      {pausable && !reduce && (
        <button type="button" className="reel__toggle" aria-pressed={userPaused} onClick={() => setUserPaused((v) => !v)}>
          {userPaused ? t.reelPlay : t.reelPause}
        </button>
      )}
    </figure>
  )
}
