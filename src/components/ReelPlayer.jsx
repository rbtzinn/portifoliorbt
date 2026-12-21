import { useEffect, useRef, useState } from 'react'
import { Player, Thumbnail } from '@remotion/player'
import { FPS, H, TOUR_LENGTH, Tour, W } from '../remotion/scenes.jsx'
import { useReducedMotion } from '../hooks.js'

const playerStyle = { width: '100%', height: 'auto', aspectRatio: `${W} / ${H}`, display: 'block' }
const common = { component: Tour, compositionWidth: W, compositionHeight: H, durationInFrames: TOUR_LENGTH, fps: FPS, style: playerStyle }

/*
  Passeio Remotion ao vivo. Toca uma vez (5 s) quando entra na tela e para com a janela
  inteira à mostra. Movimento reduzido: só o quadro final.
*/
export default function ReelPlayer({ project, label, className }) {
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const playerRef = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 })
    io.observe(wrapRef.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player || reduce) return
    if (!visible) player.pause()
    else if (player.getCurrentFrame() < TOUR_LENGTH - 1) player.play()
  }, [visible, reduce])

  return (
    <figure className={`reel${className ? ` ${className}` : ''}`} ref={wrapRef} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      {reduce ? (
        <Thumbnail {...common} inputProps={{ project }} frameToDisplay={TOUR_LENGTH - 1} />
      ) : (
        <Player
          {...common}
          ref={playerRef}
          inputProps={{ project }}
          moveToBeginningWhenEnded={false}
          initiallyMuted
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          acknowledgeRemotionLicense
        />
      )}
    </figure>
  )
}
