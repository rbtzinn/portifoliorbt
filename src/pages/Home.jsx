import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { useLang } from '../i18n.jsx'
import { projects } from '../data/projects.js'
import { LINKS, experience, stack } from '../data/profile.js'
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

function About() {
  const { lang, t } = useLang()
  return (
    <section className="about" id="sobre" aria-labelledby="about-title">
      <h2 id="about-title" className="about-title">{t.aboutTitle}</h2>
      <div className="about-intro">
        <div className="about-body">
          {t.aboutBody.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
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

      <div className="about-grid">
        <div>
          <h3 className="subhead">{t.experienceKicker}</h3>
          <ol className="timeline" data-stagger="">
            {experience.map((item) => (
              <li key={item.company + item.period.pt}>
                <span className="timeline-period num">{item.period[lang]}</span>
                <h4>{item.role[lang]}</h4>
                <p className="timeline-company">{item.company}</p>
                <p>{item.text[lang]}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="subhead">{t.stackKicker}</h3>
          <dl className="stack-list">
            {stack.map((group) => (
              <div key={group.label.pt}>
                <dt>{group.label[lang]}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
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
      <About />
      <Contact />
    </>
  )
}
