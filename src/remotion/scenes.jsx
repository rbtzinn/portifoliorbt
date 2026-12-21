/*
  Composições Remotion do portfólio (1920×1080, 30 fps).
  Tudo é desenhado em React: tipografia cinética, prints dos projetos e números
  contando. Roda ao vivo no site pelo @remotion/player, então troca PT/EN sozinho.
*/
import { AbsoluteFill, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

export const FPS = 30
export const W = 1920
export const H = 1080

const INK = '#2b2540'
const PAPER = '#fff8ee'
const CREAM = '#f4eadb'
export const TONES = {
  mint: '#8fd8b5',
  sky: '#8ec5ff',
  butter: '#ffd36e',
  coral: '#ff8a65',
  lilac: '#b9a6f2',
  pink: '#ff9ec4',
}

const DISPLAY = "'Bricolage Grotesque', system-ui, sans-serif"
const SERIF = "'Newsreader', Georgia, serif"
const SMOOTH = { damping: 200, mass: 0.9 }

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }

// Palavras que sobem de dentro de uma máscara, uma depois da outra.
function KineticWords({ text, delay = 0, step = 4, size = 160, weight = 750, family = DISPLAY, italic = false, color = INK, tracking = '-0.035em' }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.24em', fontFamily: family, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', lineHeight: 0.95, letterSpacing: tracking, color }}>
      {text.split(' ').map((word, i) => {
        const p = spring({ frame: frame - delay - i * step, fps, config: SMOOTH })
        return (
          <span key={`${word}-${i}`} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)` }}>{word}</span>
          </span>
        )
      })}
    </div>
  )
}

function FadeUp({ children, delay = 0, distance = 30, style }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - delay, fps, config: SMOOTH })
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style }}>{children}</div>
}

// Número que conta até o valor quando é inteiro ("185", "300+"); o resto entra inteiro.
function Figure({ value, label, delay }) {
  const frame = useCurrentFrame()
  const match = /^(\d+)(\+?)$/.exec(value)
  let shown = value
  if (match) {
    const n = Number(match[1])
    const t = interpolate(frame, [delay, delay + 36], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) })
    shown = `${Math.round(n * t)}${match[2]}`
  }
  return (
    <FadeUp delay={delay} style={{ display: 'grid', gap: 8 }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 96, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1, color: INK, fontVariantNumeric: 'tabular-nums' }}>{shown}</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 500, color: INK, maxWidth: 420, lineHeight: 1.25 }}>{label}</div>
    </FadeUp>
  )
}

const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

// Print numa janela de navegador que sobe e assenta; a imagem desliza devagar por dentro.
function BrowserShot({ src, url, delay, frameLength, natural }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - delay, fps, config: { damping: 22, mass: 1.1, stiffness: 90 } })
  const pan = interpolate(frame, [delay, frameLength], [1.08, 1], clamp)
  return (
    <div
      style={{
        width: 980,
        borderRadius: 26,
        overflow: 'hidden',
        background: PAPER,
        boxShadow: '0 40px 90px -30px rgba(43,37,64,.55), 0 6px 18px rgba(43,37,64,.12)',
        transform: `translateY(${(1 - p) * 520}px) rotate(${(1 - p) * 5}deg)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 24px', borderBottom: '1px solid rgba(43,37,64,.12)' }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: '#eadcc6' }} />)}
        <span style={{ marginLeft: 16, fontFamily: DISPLAY, fontSize: 24, color: 'rgba(43,37,64,.72)' }}>{url}</span>
      </div>
      <div style={{ overflow: 'hidden', aspectRatio: natural ? 'auto' : '16 / 10' }}>
        <Img src={src} style={{ width: '100%', height: natural ? 'auto' : '100%', display: 'block', objectFit: 'cover', objectPosition: 'top', transform: `scale(${pan})`, transformOrigin: 'top center' }} />
      </div>
    </div>
  )
}

function Phones({ images, delay }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', gap: 34, alignItems: 'center' }}>
      {images.map((src, i) => {
        const p = spring({ frame: frame - delay - i * 6, fps, config: { damping: 22, mass: 1.1, stiffness: 90 } })
        const lift = i === 1 ? -40 : 0
        return (
          <Img
            key={src}
            src={src}
            style={{
              width: 290,
              borderRadius: 44,
              border: `12px solid ${INK}`,
              background: INK,
              boxShadow: '0 40px 80px -30px rgba(43,37,64,.6)',
              transform: `translateY(${(1 - p) * 600 + lift}px)`,
            }}
          />
        )
      })}
    </div>
  )
}

// Cor do projeto entra de baixo para cima, como uma cortina.
function Wipe({ color, children, length = 14 }) {
  const frame = useCurrentFrame()
  const p = interpolate(frame, [0, length], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 4) })
  return (
    <AbsoluteFill style={{ background: color, clipPath: `inset(${(1 - p) * 100}% 0 0 0)` }}>
      {children}
    </AbsoluteFill>
  )
}

/*
  Uma cena de projeto. Serve para o showreel, a prévia no hover e a abertura do case.
  `hold`: quantos frames a cena dura (a mídia se ajusta a isso).
*/
export function ProjectScene({ project, lang = 'pt', hold = 96, wipe = true }) {
  const copy = project[lang]
  const tone = TONES[project.color] ?? TONES.coral
  const phones = project.gallery?.device === 'phone'
  const metric = project.metrics[0]

  const body = (
    <AbsoluteFill style={{ padding: '120px 130px', display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', columnGap: 90 }}>
      <div style={{ display: 'grid', gap: 44, alignContent: 'center' }}>
        <FadeUp delay={4} distance={16}>
          <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600, color: INK }}>
            {copy.kind}
          </div>
        </FadeUp>
        <KineticWords text={project.title} delay={6} size={project.title.length > 14 ? 128 : 150} />
        <FadeUp delay={18} distance={20}>
          <div style={{ fontFamily: DISPLAY, fontSize: 36, lineHeight: 1.3, color: INK, maxWidth: 620 }}>{copy.summary}</div>
        </FadeUp>
        <Figure value={metric.value} label={metric[lang]} delay={26} />
      </div>
      <div>
        {phones ? (
          <Phones images={project.gallery.images.slice(1, 4)} delay={10} />
        ) : (
          <BrowserShot src={project.image} url={hostOf(project.link)} delay={10} frameLength={hold} natural={project.shot === 'natural'} />
        )}
      </div>
    </AbsoluteFill>
  )

  return wipe ? <Wipe color={tone}>{body}</Wipe> : <AbsoluteFill style={{ background: tone }}>{body}</AbsoluteFill>
}

const INTRO = 78
const SCENE = 96
const OUTRO = 84
export const showreelLength = (count) => INTRO + count * SCENE + OUTRO

/* Showreel da home: abertura, os projetos um a um, e a frase de fecho. */
export function Showreel({ projects, lang = 'pt', strings }) {
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Sequence durationInFrames={INTRO + 6}>
        <AbsoluteFill style={{ padding: '0 130px', display: 'grid', alignContent: 'center', gap: 36 }}>
          <KineticWords text={strings.workTitle} size={190} delay={4} step={5} />
          <FadeUp delay={26}>
            <div style={{ fontFamily: DISPLAY, fontSize: 52, fontWeight: 550, color: INK, letterSpacing: '-0.02em' }}>{strings.reelRole}</div>
          </FadeUp>
        </AbsoluteFill>
      </Sequence>
      {projects.map((project, i) => (
        <Sequence key={project.slug} from={INTRO + i * SCENE} durationInFrames={SCENE + 6}>
          <ProjectScene project={project} lang={lang} hold={SCENE} />
        </Sequence>
      ))}
      <Sequence from={INTRO + projects.length * SCENE}>
        <Wipe color={INK}>
          <AbsoluteFill style={{ padding: '0 130px', display: 'grid', alignContent: 'center', gap: 40 }}>
            <KineticWords text={strings.reelClose} size={124} color={PAPER} delay={8} step={3} />
            <FadeUp delay={34}>
              <div style={{ fontFamily: DISPLAY, fontSize: 40, color: 'rgba(255,248,238,.82)' }}>rbtgabriel04@gmail.com</div>
            </FadeUp>
          </AbsoluteFill>
        </Wipe>
      </Sequence>
    </AbsoluteFill>
  )
}

/* Prévia do hover: a cena do projeto sem a cortina de entrada. */
export function ProjectClip({ project, lang = 'pt' }) {
  return <ProjectScene project={project} lang={lang} hold={110} wipe={false} />
}
export const CLIP_LENGTH = 110

/* Abertura do case: a cena roda uma vez e para com o print assentado. */
export function CaseIntro({ project, lang = 'pt' }) {
  return <ProjectScene project={project} lang={lang} hold={CASE_LENGTH} wipe />
}
export const CASE_LENGTH = 100

