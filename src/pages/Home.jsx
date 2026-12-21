import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { useLang } from '../i18n.jsx'
import { projects } from '../data/projects.js'
import { LINKS, experience, stack } from '../data/profile.js'
import { SplitWords } from '../components/Chrome.jsx'
import Icon from '../components/Icon.jsx'
import { scrollToTarget, useMediaQuery, useReducedMotion, useStagger, useTransitionNavigate } from '../hooks.js'

function Hero() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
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
      <div className="hero-main">
        <h1 id="hero-title" className="hero-title">
          <SplitWords text={t.heroTitleA} className="hero-title__a" />
          <SplitWords text={t.heroTitleB} className="hero-title__b" />
        </h1>
        <p className="hero-statement hero-fade">{t.heroStatement}</p>
      </div>
      <nav className="hero-index hero-fade" aria-label={t.navWork}>
        <ol>
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                to={`/projetos/${project.slug}`}
                className={`hero-index__link panel--${project.color}`}
                onClick={(e) => {
                  e.preventDefault()
                  go(`/projetos/${project.slug}`, { title: e.currentTarget.querySelector('.hero-index__title') })
                }}
              >
                <span className="hero-index__dot" aria-hidden="true" />
                <span className="hero-index__title">{project.title}</span>
                <span className="hero-index__kind">{project[lang].kind.split(' · ')[0]}</span>
                <span className="hero-index__year num">{project.year}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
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
    </section>
  )
}

const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function PanelMedia({ project, lang }) {
  if (project.gallery?.device === 'phone') {
    return (
      <div className="panel__phones">
        {project.gallery.images.slice(1, 4).map((src, i) => (
          <img key={src} src={src} alt={i === 0 ? `${project.title}: ${project.gallery.caption[lang]}` : ''} loading="lazy" />
        ))}
      </div>
    )
  }
  return (
    <div className={`panel__browser${project.shot === 'natural' ? ' panel__browser--natural' : ''}`}>
      <div className="panel__bar" aria-hidden="true">
        <span /><span /><span />
        <em>{hostOf(project.link)}</em>
      </div>
      <img src={project.image} alt={`${project.title}: ${project[lang].summary}`} loading="lazy" />
    </div>
  )
}

/*
  Momento principal: os projetos se empilham. Cada painel fica preso (sticky) e o
  seguinte desliza por cima; o de baixo recua e escurece um pouco. O quanto um painel
  está coberto (0 a 1) vai para o CSS como --cover.
*/
function WorkStack() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const reduce = useReducedMotion()
  const roomy = useMediaQuery('(min-width: 900px) and (min-height: 680px)')
  const stacked = roomy && !reduce
  const listRef = useRef(null)

  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? [])
    if (!stacked) {
      items.forEach((li) => li.style.removeProperty('--cover'))
      return undefined
    }
    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      items.forEach((li, i) => {
        const next = items[i + 1]
        if (!next) return
        const top = next.getBoundingClientRect().top
        const cover = Math.min(1, Math.max(0, (vh - top) / vh))
        li.style.setProperty('--cover', cover.toFixed(4))
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [stacked])

  const open = (e, project) => {
    e.preventDefault()
    const card = e.currentTarget.closest('.panel__card')
    go(`/projetos/${project.slug}`, {
      title: card.querySelector('.panel__title'),
      surface: card.querySelector('.panel__bg'),
    })
  }

  return (
    <section className="work" id="projetos" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">{t.workTitle}</h2>
      <ol className={`stack${stacked ? ' stack--sticky' : ''}`} ref={listRef}>
        {projects.map((project) => {
          const copy = project[lang]
          return (
            <li key={project.slug} className={`panel panel--${project.color}`}>
              <article className="panel__card" aria-labelledby={`panel-${project.slug}`}>
                <span className="panel__bg" aria-hidden="true" />
                <span className="panel__shade" aria-hidden="true" />
                <div className="panel__text">
                  <h3 id={`panel-${project.slug}`} className="panel__title">{project.title}</h3>
                  <p className="panel__summary">{copy.summary}</p>
                  <dl className="panel__figures">
                    {project.metrics.slice(0, 2).map((m) => (
                      <div key={m.value + m.pt}>
                        <dt className="num">{m.value}</dt>
                        <dd>{m[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="panel__meta">
                    {copy.kind}
                    <span aria-hidden="true"> · </span>
                    {project.client}, <span className="num">{project.year}</span>
                  </p>
                  <Link className="pill-button panel__cta" to={`/projetos/${project.slug}`} onClick={(e) => open(e, project)}>
                    {t.openCase} <Icon name="right" size={18} />
                    <span className="sr-only">: {project.title}</span>
                  </Link>
                </div>
                <Link
                  className="panel__media"
                  to={`/projetos/${project.slug}`}
                  onClick={(e) => open(e, project)}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <PanelMedia project={project} lang={lang} />
                </Link>
              </article>
            </li>
          )
        })}
      </ol>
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
      <WorkStack />
      <About />
      <Contact />
    </>
  )
}
