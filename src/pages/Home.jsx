import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../i18n.jsx'
import { projects } from '../data/projects.js'
import { LINKS, experience } from '../data/profile.js'
import Icon from '../components/Icon.jsx'
import NameStage from '../components/NameStage.jsx'
import Reel from '../components/Reel.jsx'
import { scrollToTarget, useMediaQuery, useReducedMotion, useTransitionNavigate } from '../hooks.js'

function Hero() {
  const { t } = useLang()
  return (
    <section className="hero" aria-labelledby="hero-title">
      <NameStage />
      <div className="hero-foot">
        <p className="hero-statement">{t.heroStatement}</p>
        <dl className="hero-meta">
          <div>
            <dt>{t.heroNowLabel}</dt>
            <dd>{t.heroNow}</dd>
          </div>
          <div>
            <dt>{t.heroOpenLabel}</dt>
            <dd>{t.heroOpen}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

const firstPart = (kind) => kind.split(' · ')[0]

/*
  Seis faixas de cor, uma por projeto; uma fica aberta e as outras cedem espaço.
  Com mouse e largura: colunas que abrem na largura (hover ou foco), a coluna inteira é o link.
  Toque ou tela estreita: faixas empilhadas que abrem na altura com um botão.
*/
function Work() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const wide = useMediaQuery('(min-width: 1000px) and (hover: hover) and (pointer: fine)')
  const { state } = useLocation()
  const [current, setCurrent] = useState(state?.open ?? projects[0].slug)

  const open = (e, project) => {
    e.preventDefault()
    const item = e.currentTarget.closest('.work-item')
    go(`/projetos/${project.slug}`, { title: item.querySelector('.work-title'), surface: item.querySelector('.work-bg') })
  }

  // Escolhe a coluna pela posição final delas, não pelo que está sob o mouse: durante a
  // abertura as colunas andam, e com mouse rápido o hover comum caía na vizinha.
  const pick = (e) => {
    const area = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - area.left) / area.width) * (projects.length + 6) // a aberta vale 7 partes
    const k = projects.findIndex((p) => p.slug === current)
    const i = x < k ? Math.floor(x) : x < k + 7 ? k : Math.floor(x - 6)
    const next = projects[Math.min(projects.length - 1, Math.max(0, i))].slug
    if (next !== current) setCurrent(next)
  }

  return (
    <section className="work" id="projetos" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">{t.workTitle}</h2>
      <ol className={wide ? 'work-cols' : 'work-rows'} onPointerMove={wide ? pick : undefined}>
        {projects.map((project) => {
          const on = current === project.slug
          const copy = project[lang]
          const metric = project.metrics[0]
          const inner = (
            <>
              <Reel key={on ? 'on' : 'off'} project={project} />
              <span className="work-info">
                <span className="work-summary">{copy.summary}</span>
                <span className="work-metric"><b>{metric.value}</b> {metric[lang]}</span>
              </span>
            </>
          )
          return (
            <li key={project.slug} data-slug={project.slug} className={`work-item tone--${project.color}`} data-on={on ? '' : undefined}>
              <span className="work-bg" aria-hidden="true" />
              {wide ? (
                <Link
                  to={`/projetos/${project.slug}`}
                  className="work-link"
                  onFocus={() => setCurrent(project.slug)}
                  onClick={(e) => open(e, project)}
                >
                  <span className="work-spine" aria-hidden="true">{project.title}</span>
                  <span className="work-open">
                    <span className="work-title">{project.title}</span>
                    {inner}
                    <span className="work-cta">{t.openCase}</span>
                  </span>
                </Link>
              ) : (
                <>
                  <h3>
                    <button type="button" aria-expanded={on} aria-controls={`work-${project.slug}`} onClick={() => setCurrent(on ? null : project.slug)}>
                      <span className="work-title">{project.title}</span>
                      <span className="work-kind">{firstPart(copy.kind)}</span>
                    </button>
                  </h3>
                  <div
                    className="work-fold"
                    id={`work-${project.slug}`}
                    inert={on ? undefined : ''}
                    // a altura da página mudou: as animações de rolagem abaixo se remedem
                    onTransitionEnd={(e) => e.target === e.currentTarget && ScrollTrigger.refresh()}
                  >
                    <div>
                      {inner}
                      <Link to={`/projetos/${project.slug}`} className="pill-button" onClick={(e) => open(e, project)}>
                        {t.openCase}<span className="sr-only">: {project.title}</span>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/*
  "Do dado solto à tela", tocado pela rolagem. A seção é alta e o conteúdo fica preso
  (sticky); uma timeline GSAP com scrub leva os blocos de soltos (espalhados pela tela
  toda) a tabela, e de tabela a gráfico dentro de uma janela.
  Geometria em fração do palco (0 a 1). Movimento reduzido: estado final, sem prender.
*/
const BLOCKS = 24
const COLUMN_TONES = ['mint', 'sky', 'butter', 'coral']
const seeded = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const pct = (v) => `${(v * 100).toFixed(3)}%`
const box = (x, y, w, h) => ({ left: pct(x), top: pct(y), width: pct(w), height: pct(h) })
// moldura da janela no palco: precisa bater com .process-window no CSS
const layoutFor = (narrow) => {
  const win = narrow ? { x: 0.05, w: 0.9 } : { x: 0.2, w: 0.6 }
  return Array.from({ length: BLOCKS }, (_, i) => {
    const col = i % 4
    const row = Math.floor(i / 4)
    const cw = (win.w * 0.9) / 4
    const barH = 0.16 + ((i * 37) % 100) * 0.0032 + i * 0.0095
    const slot = (win.w * 0.9) / BLOCKS
    // espalhados numa grade folgada com desvio, para cobrir a tela sem amontoar
    const gx = (i % 6) / 6 + 0.02 + seeded(i, 1) * 0.06
    const gy = Math.floor(i / 6) / 4 + 0.02 + seeded(i, 2) * 0.12
    return {
      tone: COLUMN_TONES[col],
      loose: { ...box(gx, gy, 0.06 + seeded(i, 3) * 0.07, 0.075), rotation: (seeded(i, 4) - 0.5) * 60 },
      table: box(win.x + win.w * 0.05 + col * cw, 0.2 + row * 0.12, cw * 0.95, 0.095),
      chart: box(win.x + win.w * 0.05 + i * slot, 0.9 - barH, slot * 0.72, barH),
    }
  })
}

function Process() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const narrow = useMediaQuery('(max-width: 899px)')
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const [step, setStep] = useState(0)
  const layout = layoutFor(narrow)

  useEffect(() => {
    if (reduce) return undefined
    const plan = layoutFor(narrow)
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray('.process-block')
      const tones = blocks.map((el) => getComputedStyle(el).getPropertyValue('--tone').trim())
      const loose = getComputedStyle(stageRef.current).getPropertyValue('--loose').trim()
      blocks.forEach((el, i) => gsap.set(el, { ...plan[i].loose, backgroundColor: loose }))
      gsap.set('.process-window', { opacity: 0, y: 60 })

      const to = (key) => ({
        left: (i) => plan[i][key].left,
        top: (i) => plan[i][key].top,
        width: (i) => plan[i][key].width,
        height: (i) => plan[i][key].height,
      })
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: trackRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          onUpdate: (self) => setStep(self.progress < 0.3 ? 0 : self.progress < 0.6 ? 1 : 2),
        },
      })
      tl.to(blocks, { y: (i) => `${(seeded(i, 5) - 0.5) * 90}%`, rotation: (i) => plan[i].loose.rotation * 0.6, duration: 0.4, ease: 'sine.inOut' })
      tl.to(blocks, { ...to('table'), rotation: 0, y: 0, backgroundColor: (i) => tones[i], duration: 1, stagger: { each: 0.025, from: 'random' } })
      tl.to({}, { duration: 0.35 })
      tl.to('.process-window', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
      tl.to(blocks, { ...to('chart'), duration: 1, stagger: 0.02 }, '<0.1')
      tl.to({}, { duration: 0.35 })
    }, stageRef)
    return () => ctx.revert()
  }, [reduce, narrow])

  return (
    <section className={`process${reduce ? ' process--static' : ''}`} aria-labelledby="process-title" ref={trackRef}>
      <div className="process-sticky">
        <h2 id="process-title" className="process-title">{t.processTitle}</h2>
        <div className="process-stage" ref={stageRef} aria-hidden="true">
          <div className="process-window" style={reduce ? { opacity: 1 } : undefined}>
            <span /><span /><span />
          </div>
          {layout.map((item, i) => (
            <span
              key={i}
              className={`process-block tone--${item.tone}`}
              style={reduce ? { ...item.chart, backgroundColor: 'var(--tone)' } : undefined}
            />
          ))}
        </div>
        <ol className="process-steps">
          {t.processSteps.map((item, i) => (
            <li key={item.title} className="process-step" data-on={reduce || i <= step ? '' : undefined} aria-current={!reduce && i === step ? 'step' : undefined}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/*
  Faixa com as ferramentas: uma linha larga e uma estreita, em sentidos opostos.
  Só anda com a rolagem. A lista vai uma vez para leitor de tela.
*/
const MARQUEE = [
  ['React', 'TypeScript', 'Next.js', 'Node.js', 'Remotion', 'GSAP', 'SQL', 'Firebase'],
  ['Flutter', 'Kotlin', 'Java', 'Docker', 'GitHub Actions', 'Vercel', 'Tailwind', 'Express', 'Google Sheets API'],
]

function StackMarquee() {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      const opts = { ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }
      gsap.fromTo('.marquee-row:nth-of-type(1) .marquee-inner', { xPercent: 0 }, { xPercent: -30, ...opts })
      gsap.fromTo('.marquee-row:nth-of-type(2) .marquee-inner', { xPercent: -30 }, { xPercent: 0, ...opts })
    }, ref)
    return () => ctx.revert()
  }, [reduce])

  return (
    <div className="marquee" ref={ref}>
      <p className="sr-only">{t.stackKicker}: {MARQUEE.flat().join(', ')}</p>
      {MARQUEE.map((row, r) => (
        <div className="marquee-row" key={r} aria-hidden="true">
          <div className="marquee-inner">
            {[...row, ...row, ...row].map((item, i) => <span key={`${item}-${i}`}>{item}</span>)}
          </div>
        </div>
      ))}
    </div>
  )
}

/*
  Texto que acende com a rolagem: cada palavra vai de apagada a cheia conforme passa.
  O texto é real (leitor de tela lê normal); sem JS ou com movimento reduzido fica cheio.
*/
function RevealText({ text }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.rv',
        { opacity: 0.18 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 50%', scrub: true },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [reduce, text])

  return (
    <p ref={ref}>
      {text.split(' ').map((word, i, all) => (
        <Fragment key={`${word}-${i}`}>
          <span className="rv">{word}</span>
          {i < all.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </p>
  )
}

/*
  Trajetória como linha do tempo: o trilho se desenha com a rolagem e cada cargo
  acende quando a linha chega nele. Sem JS ou com movimento reduzido: tudo aceso.
*/
function Journey() {
  const { lang, t } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef(null)

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      ref.current.classList.add('journey--live')
      gsap.fromTo(
        '.journey__fill',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.journey__list', start: 'top 62%', end: 'bottom 62%', scrub: 0.6 } },
      )
      gsap.utils.toArray('.journey__item').forEach((li) => {
        ScrollTrigger.create({
          trigger: li,
          start: 'top 62%',
          onEnter: () => li.classList.add('is-lit'),
          onLeaveBack: () => li.classList.remove('is-lit'),
        })
      })
    }, ref)
    return () => {
      ctx.revert()
      ref.current?.classList.remove('journey--live')
    }
  }, [reduce, lang])

  return (
    <div className="journey" ref={ref}>
      <h2 className="journey__title">{t.experienceKicker}</h2>
      <div className="journey__track">
        <span className="journey__rail" aria-hidden="true">
          <span className="journey__fill" />
        </span>
        <ol className="journey__list">
          {experience.map((item) => (
            <li key={item.company + item.period.pt} className="journey__item">
              <span className="journey__period num">{item.period[lang]}</span>
              <div className="journey__body">
                <h3>{item.role[lang]}</h3>
                <p className="journey__company">{item.company}</p>
                <p className="journey__text">{item.text[lang]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function About() {
  const { t } = useLang()
  return (
    <section className="about" id="sobre" aria-labelledby="about-title">
      <h2 id="about-title" className="about-title">{t.aboutTitle}</h2>
      <div className="about-body">
        {t.aboutBody.map((p) => (
          <RevealText key={p.slice(0, 20)} text={p} />
        ))}
      </div>
      <dl className="facts">
        {t.facts.map((f) => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </dl>
      <Journey />
    </section>
  )
}

function Contact() {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${LINKS.email}`
    }
  }
  return (
    <section className="contact" id="contato" aria-labelledby="contact-title">
      <h2 id="contact-title" className="contact-title">{t.contactTitle}</h2>
      <p className="contact-body">{t.contactBody}</p>
      <a className="contact-email" href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
      <div className="contact-actions">
        <button type="button" className="pill-button" onClick={copy}>
          <span aria-live="polite">{copied ? t.copied : t.copyEmail}</span>
        </button>
        <a className="pill-button pill-button--ghost" href={LINKS.linkedin} target="_blank" rel="noreferrer">
          LinkedIn <Icon name="out" size={16} />
        </a>
        <a className="pill-button pill-button--ghost" href={LINKS.github} target="_blank" rel="noreferrer">
          GitHub <Icon name="out" size={16} />
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  const { hash } = useLocation()

  useEffect(() => {
    document.title = 'Roberto Miranda · Full Stack Developer'
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  useEffect(() => {
    if (!hash) return undefined
    const id = window.setTimeout(() => scrollToTarget(hash), 120)
    return () => window.clearTimeout(id)
  }, [hash])

  return (
    <>
      <Hero />
      <Work />
      <Process />
      <StackMarquee />
      <About />
      <Contact />
    </>
  )
}
