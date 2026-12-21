import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../i18n.jsx'
import { projects } from '../data/projects.js'
import { LINKS, experience } from '../data/profile.js'
import { SplitWords } from '../components/Chrome.jsx'
import Icon from '../components/Icon.jsx'
import { scrollToTarget, useMediaQuery, useReducedMotion, useStagger, useTransitionNavigate } from '../hooks.js'
import Reel from '../components/Reel.jsx'

function Hero() {
  const { lang, t } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef(null)

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      gsap.from('.hero-title .word > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 })
      gsap.from('.hero-fade', { opacity: 0, y: 18, duration: 0.9, ease: 'expo.out', stagger: 0.09, delay: 0.4, clearProps: 'opacity,transform' })
    }, ref)
    return () => ctx.revert()
  }, [reduce])

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="hero-text">
      <div className="hero-main">
        <h1 id="hero-title" className="hero-title">
          <SplitWords text={t.heroTitleA} className="hero-title__a" />
          <SplitWords text={t.heroTitleB} className="hero-title__b" />
        </h1>
        <p className="hero-statement hero-fade">{t.heroStatement}</p>
      </div>
      <dl className="hero-meta hero-fade">
        <div>
          <dt>{t.heroNowLabel}</dt>
          <dd>{t.heroNow}</dd>
        </div>
        <div>
          <dt>{t.heroOpenLabel}</dt>
          <dd><span className="status-dot" aria-hidden="true" />{t.heroOpen}</dd>
        </div>
        <div>
          <dt>{t.facts[1].k}</dt>
          <dd>{t.facts[1].v}</dd>
        </div>
      </dl>
      <a
        className="hero-scroll hero-fade"
        href="#projetos"
        onClick={(e) => {
          e.preventDefault()
          scrollToTarget('#projetos')
        }}
      >
        <Icon name="down" size={18} />
        {t.heroScroll}
      </a>
      </div>
      <Reel
        className="hero-reel hero-fade"
        kind="showreel"
        inputProps={{ projects, lang, strings: t }}
        pausable
        label={t.reelLabel}
      />
    </section>
  )
}

/*
  Lista tipográfica com prévia: títulos grandes à esquerda e uma tela fixa à direita
  que toca o clipe Remotion do projeto em foco (mouse ou teclado). No celular cada
  linha leva o próprio clipe, que só toca quando aparece na tela.
*/
function WorkIndex() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  // Tela fixa com prévia só onde existe mouse e espaço; tablet e celular usam cartões.
  const preview = useMediaQuery('(min-width: 1100px) and (hover: hover) and (pointer: fine)')
  const [current, setCurrent] = useState(projects[0].slug)
  const active = projects.find((p) => p.slug === current) ?? projects[0]

  const open = (e, project) => {
    e.preventDefault()
    go(`/projetos/${project.slug}`, { title: e.currentTarget.querySelector('.work-title, .work-card__title') })
  }

  if (!preview) {
    return (
      <section className="work" id="projetos" aria-labelledby="work-title">
        <div className="work-head">
          <h2 id="work-title" className="section-title">{t.workTitle}</h2>
        </div>
        <ul className="work-cards" data-stagger="">
          {projects.map((project) => (
            <li key={project.slug} className={`work-card panel--${project.color}`}>
              <Link to={`/projetos/${project.slug}`} className="work-card__link" onClick={(e) => open(e, project)}>
                <Reel kind="clip" inputProps={{ project, lang }} label={project.title} className="work-card__reel" />
                <span className="work-card__body">
                  <span className="work-card__title">{project.title}</span>
                  <span className="work-card__meta">
                    {project[lang].kind} · <span className="num">{project.year}</span>
                  </span>
                  <span className="work-card__summary">{project[lang].summary}</span>
                  <span className="work-card__cta">
                    {t.openCase} <Icon name="right" size={18} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section className="work" id="projetos" aria-labelledby="work-title">
      <div className="work-head">
        <h2 id="work-title" className="section-title">{t.workTitle}</h2>
        <p className="work-hint">{t.workHint}</p>
      </div>
      <div className="work-layout">
        <ol className="work-list" data-stagger="">
          {projects.map((project) => (
            <li key={project.slug} className={`panel--${project.color}`}>
              <Link
                to={`/projetos/${project.slug}`}
                className="work-row"
                aria-current={current === project.slug ? 'true' : undefined}
                onMouseEnter={() => setCurrent(project.slug)}
                onFocus={() => setCurrent(project.slug)}
                onClick={(e) => open(e, project)}
              >
                <span className="work-dot" aria-hidden="true" />
                <span className="work-title">{project.title}</span>
                <span className="work-kind">{project[lang].kind.split(' · ')[0]}</span>
                <span className="work-year num">{project.year}</span>
                <span className="sr-only">: {project[lang].summary} {t.openCase}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="work-preview" aria-hidden="true">
          <Reel kind="clip" inputProps={{ project: active, lang }} restartKey={active.slug} />
        </div>
      </div>
    </section>
  )
}

/*
  "Do dado solto à tela", tocado pela rolagem. A seção é alta e o conteúdo fica preso
  (sticky); uma timeline GSAP com scrub leva os blocos de soltos a tabela e de tabela
  a gráfico. Tudo em transform/cor, com suavização do scrub: anda liso.
  Geometria num quadro 1920×1080; posições em %, tamanhos via left/top/width/height.
  Movimento reduzido: sem prender, estado final, passos em lista.
*/
const BLOCKS = 24
const STAGE_W = 1920
const STAGE_H = 1080
const COLUMN_TONES = ['mint', 'sky', 'butter', 'coral']
const seeded = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const box = ({ x, y, w, h }) => ({
  left: `${((x - w / 2) / STAGE_W) * 100}%`,
  top: `${((y - h / 2) / STAGE_H) * 100}%`,
  width: `${(w / STAGE_W) * 100}%`,
  height: `${(h / STAGE_H) * 100}%`,
})
const LAYOUT = Array.from({ length: BLOCKS }, (_, i) => {
  const col = i % 4
  const row = Math.floor(i / 4)
  const barH = 120 + ((i * 37) % 100) * 2.8 + i * 8
  return {
    tone: COLUMN_TONES[col],
    loose: { ...box({ x: 200 + seeded(i, 1) * 1520, y: 150 + seeded(i, 2) * 780, w: 150 + seeded(i, 3) * 220, h: 46 }), rotation: (seeded(i, 4) - 0.5) * 44 },
    table: { ...box({ x: 440 + col * 350, y: 250 + row * 112, w: 310, h: 66 }), rotation: 0 },
    chart: { ...box({ x: 330 + i * 52.5, y: 868 - barH / 2, w: 36, h: barH }), rotation: 0 },
  }
})

function Process() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray('.process-block')
      const tone = (i) => getComputedStyle(blocks[i]).getPropertyValue('--tone').trim()
      blocks.forEach((el, i) => gsap.set(el, { ...LAYOUT[i].loose, backgroundColor: '#d8c9b3' }))
      gsap.set('.process-window', { opacity: 0, y: 30, scale: 0.96 })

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
      // blocos soltos flutuam um pouco enquanto ainda estão soltos
      tl.to(blocks, { y: (i) => `${(seeded(i, 5) - 0.5) * 60}%`, duration: 0.4, ease: 'sine.inOut' })
      tl.to(blocks, {
        left: (i) => LAYOUT[i].table.left,
        top: (i) => LAYOUT[i].table.top,
        width: (i) => LAYOUT[i].table.width,
        height: (i) => LAYOUT[i].table.height,
        rotation: 0,
        y: 0,
        backgroundColor: (i) => tone(i),
        duration: 1,
        stagger: { each: 0.025, from: 'random' },
      })
      tl.to({}, { duration: 0.35 })
      tl.to('.process-window', { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' })
      tl.to(
        blocks,
        {
          left: (i) => LAYOUT[i].chart.left,
          top: (i) => LAYOUT[i].chart.top,
          width: (i) => LAYOUT[i].chart.width,
          height: (i) => LAYOUT[i].chart.height,
          duration: 1,
          stagger: 0.02,
        },
        '<0.1',
      )
      tl.to({}, { duration: 0.35 })
    }, stageRef)
    return () => ctx.revert()
  }, [reduce])

  return (
    <section className={`process${reduce ? ' process--static' : ''}`} aria-labelledby="process-title">
      <div className="process-track" ref={trackRef}>
        <div className="process-sticky">
          <div className="process-text">
            <h2 id="process-title" className="process-title">{t.processTitle}</h2>
            <ol className="process-steps">
              {t.processSteps.map((item, i) => (
                <li key={item.title} className="process-step" aria-current={!reduce && i === step ? 'step' : undefined}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            <div className="process-bars" aria-hidden="true">
              {t.processSteps.map((item, i) => (
                <span key={item.title} data-on={i <= step ? '' : undefined} />
              ))}
            </div>
          </div>
          <div className="process-stage" ref={stageRef} aria-hidden="true">
            <div className="process-window" style={reduce ? { opacity: 1 } : undefined}>
              <div className="process-window__bar">
                <i className="panel--coral" />
                <i className="panel--butter" />
                <i className="panel--mint" />
                <b />
              </div>
              <span className="process-window__base" />
            </div>
            {LAYOUT.map((item, i) => (
              <span
                key={i}
                className={`process-block panel--${item.tone}`}
                style={reduce ? { ...item.chart, backgroundColor: 'var(--tone)' } : item.loose}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/*
  Faixa com as ferramentas. Não anda sozinha: as duas linhas deslizam em sentidos
  opostos conforme a rolagem. Decorativa (a lista real está em "Ferramentas").
*/
const MARQUEE = [
  ['React', 'TypeScript', 'Next.js', 'Node.js', 'Remotion', 'GSAP', 'SQL', 'Firebase'],
  ['Flutter', 'Kotlin', 'Docker', 'GitHub Actions', 'Vercel', 'Tailwind', 'Express', 'Google Sheets API'],
]
const DOTS = ['mint', 'sky', 'butter', 'coral', 'lilac', 'pink']

function StackMarquee() {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      const opts = { ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }
      gsap.fromTo('.marquee-row:nth-child(1) .marquee-inner', { xPercent: 0 }, { xPercent: -30, ...opts })
      gsap.fromTo('.marquee-row:nth-child(2) .marquee-inner', { xPercent: -30 }, { xPercent: 0, ...opts })
    }, ref)
    return () => ctx.revert()
  }, [reduce])

  return (
    <div className="marquee" ref={ref} aria-hidden="true">
      {MARQUEE.map((row, r) => (
        <div className="marquee-row" key={r}>
          <div className="marquee-inner">
            {[...row, ...row, ...row].map((item, i) => (
              <Fragment key={`${item}-${i}`}>
                <span className="marquee-item">{item}</span>
                <span className={`marquee-dot panel--${DOTS[(i + r * 3) % DOTS.length]}`} />
              </Fragment>
            ))}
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
      <h3 className="journey__title">{t.experienceKicker}</h3>
      <div className="journey__track">
        <span className="journey__rail" aria-hidden="true">
          <span className="journey__fill" />
        </span>
        <ol className="journey__list">
          {experience.map((item) => (
            <li key={item.company + item.period.pt} className="journey__item">
              <span className="journey__period num">{item.period[lang]}</span>
              <div className="journey__body">
                <h4>{item.role[lang]}</h4>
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
  const { lang, t } = useLang()
  return (
    <section className="about" id="sobre" aria-labelledby="about-title">
      <h2 id="about-title" className="about-title">{t.aboutTitle}</h2>
      <div className="about-intro">
        <div className="about-body">
          {t.aboutBody.map((p) => (
            <RevealText key={p.slice(0, 20)} text={p} />
          ))}
        </div>
        <dl className="facts-card">
          {t.facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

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
  const { lang } = useLang()
  const { hash } = useLocation()
  useStagger([lang])

  useEffect(() => {
    document.title = 'Roberto Miranda · Full Stack Developer'
  }, [])

  useEffect(() => {
    if (!hash) return undefined
    const id = window.setTimeout(() => scrollToTarget(hash), 120)
    return () => window.clearTimeout(id)
  }, [hash])

  return (
    <>
      <Hero />
      <WorkIndex />
      <Process />
      <StackMarquee />
      <About />
      <Contact />
    </>
  )
}
