/*
  Composições Remotion do portfólio (1920×1080, 30 fps).
  Um passeio de câmera pela tela do sistema: a janela sobe, a câmera chega perto de dois
  pontos e volta. Sem texto dentro: título, resumo e números ficam na página.
*/
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

export const FPS = 30
export const W = 1920
export const H = 1080
export const TOUR_LENGTH = 150

const INK = '#10194f'
const PAPER = '#ffffff'
export const TONES = {
  mint: '#35c486',
  sky: '#7cc4ff',
  butter: '#ffc72b',
  coral: '#ff6b4a',
  lilac: '#b79cff',
  pink: '#ff9bc8',
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
const CAMERA = Easing.bezier(0.65, 0, 0.35, 1)

const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function useRise(delay) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping: 24, mass: 1, stiffness: 95 } })
}

function BrowserWindow({ src, url, natural }) {
  const p = useRise(0)
  const width = natural ? 1740 : 1500
  return (
    <div style={{ position: 'absolute', left: (W - width) / 2, top: natural ? 200 : 70, width, borderRadius: 24, overflow: 'hidden', background: PAPER, transform: `translateY(${(1 - p) * 900}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 64, padding: '0 28px', borderBottom: `2px solid ${INK}22` }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: `${INK}33` }} />)}
        <span style={{ marginLeft: 18, fontFamily: "'Instrument Sans Variable', sans-serif", fontSize: 26, fontWeight: 500, color: INK }}>{url}</span>
      </div>
      <Img src={src} style={{ width: '100%', height: 'auto', display: 'block' }} />
    </div>
  )
}

function Phone({ src, index }) {
  const p = useRise(index * 5)
  return (
    <Img
      src={src}
      style={{ position: 'absolute', left: 250 + index * 370, top: 90 + (index % 2) * 70, width: 320, borderRadius: 40, border: `10px solid ${INK}`, background: INK, transform: `translateY(${(1 - p) * 1000}px)` }}
    />
  )
}

export function Tour({ project }) {
  const frame = useCurrentFrame()
  const phones = project.gallery?.device === 'phone'
  const at = (values) => interpolate(frame, [30, 60, 82, 108, 122, 148], values, { ...clamp, easing: CAMERA })
  const scale = at([1, 1.5, 1.5, 1.5, 1.5, 1])
  const x = at([0, 330, 330, -330, -330, 0])
  const y = at([0, 170, 170, -120, -120, 0])
  return (
    <AbsoluteFill style={{ background: TONES[project.color] ?? TONES.coral, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
        {phones
          ? project.gallery.images.map((src, i) => <Phone key={src} src={src} index={i} />)
          : <BrowserWindow src={project.image} url={hostOf(project.link)} natural={project.shot === 'natural'} />}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
