import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { useLang } from '../i18n.jsx'
import { projects } from '../data/projects.js'
import { LINKS, experience, stack } from '../data/profile.js'
import { SplitWords } from '../components/Chrome.jsx'
import Icon from '../components/Icon.jsx'
import { hasWebGL, scrollToTarget, useMediaQuery, useReducedMotion, useStagger, useTransitionNavigate } from '../hooks.js'

const Desk = lazy(() => import('../components/Desk.jsx'))

/*
  Momento principal: o hero fica preso (sticky) enquanto a página rola.
  Nesse trecho a câmera sai da vista em ângulo e termina olhando a mesa de cima,
  e o nome sobe e perde o foco. O progresso (0 a 1) vai para a cena por ref
  e para o CSS pela variável --p.
*/
function Hero() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const reduce = useReducedMotion()
  const compact = useMediaQuery('(max-width: 760px), (pointer: coarse)')
  const [active, setActive] = useState(null)
  const [webgl] = useState(hasWebGL)
  const wrapRef = useRef(null)
  const heroRef = useRef(null)
  const progress = useRef(0)
  const scrolled = !compact && !reduce && webgl

  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      gsap.from('.hero-title .word > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 })
      gsap.from('.hero-fade', { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out', stagger: 0.08, delay: 0.45, clearProps: 'opacity,transform' })
      gsap.from('.hero-stage', { opacity: 0, duration: 1.2, ease: 'power2.out' })
    }, heroRef)
    return () => ctx.revert()
  }, [reduce])

  useEffect(() => {
    const wrap = wrapRef.current
    const hero = heroRef.current
    if (!scrolled || !wrap || !hero) {
      progress.current = 0
      hero?.style.setProperty('--p', '0')
      return undefined
    }
    let frame = 0
    const update = () => {
      frame = 0
      const rect = wrap.getBoundingClientRect()
      const travel = Math.max(1, wrap.offsetHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, -rect.top / travel))
      progress.current = p
      hero.style.setProperty('--p', p.toFixed(4))
      // texto quase transparente não pode continuar recebendo clique
      hero.classList.toggle('is-scrolled', p > 0.35)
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
  }, [scrolled])

  // clique no objeto 3D: a etiqueta do hover é o título que voa até o case
  const open = (slug, source) => go(`/projetos/${slug}`, source ?? { title: document.querySelector('.desk-label strong') })

  return (
    <div className={`hero-wrap${scrolled ? ' hero-wrap--scrolled' : ''}`} ref={wrapRef}>
      <section className="hero" ref={heroRef} aria-labelledby="hero-title">
        <div className="hero-stage">
          {webgl ? (
            <div className="desk-canvas" role="img" aria-label={t.deskLabel}>
              <Suspense fallback={<p className="desk-loading">{t.loadingDesk}</p>}>
                <Desk
                  projects={projects}
                  lang={lang}
                  active={active}
                  onHover={setActive}
                  onSelect={open}
                  compact={compact}
                  reduceMotion={reduce}
                  progress={progress}
                />
              </Suspense>
            </div>
          ) : (
            <p className="desk-fallback-note">{t.noWebgl}</p>
          )}
        </div>

        <div className="hero-copy">
          <div className="hero-copy__main">
            <h1 id="hero-title" className="hero-title">
              <SplitWords text={t.heroTitleA} className="hero-title__a" />
              <SplitWords text={t.heroTitleB} className="hero-title__b" />
            </h1>
            <p className="hero-role hero-fade">{t.heroRole}</p>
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
          </dl>
        </div>

        <div className="hero-dock hero-fade">
          <div className="hero-dock__intro">
            <p className="hero-lead">{t.heroLead}</p>
            <p className="hero-hint">{compact ? t.heroHintTouch : t.heroHintDesktop}</p>
          </div>
          <nav className="desk-index" aria-label={t.onTheDesk}>
            <ul>
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    to={`/projetos/${project.slug}`}
                    className={`chip chip--${project.color}`}
                    aria-current={active === project.slug ? 'true' : undefined}
                    onMouseEnter={() => setActive(project.slug)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(project.slug)}
                    onBlur={() => setActive(null)}
                    onClick={(e) => {
                      e.preventDefault()
                      open(project.slug, { title: e.currentTarget.querySelector('.chip-title') })
                    }}
                  >
                    <span className="chip-dot" aria-hidden="true" />
                    <span className="chip-title">{project.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </div>
  )
}

function WorkIndex() {
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduce = useReducedMotion()
  const [hovered, setHovered] = useState(null)
  const previewRef = useRef(null)

  useEffect(() => {
    if (!fine || !previewRef.current) return undefined
    const moveX = gsap.quickTo(previewRef.current, 'x', { duration: reduce ? 0 : 0.6, ease: 'expo.out' })
    const moveY = gsap.quickTo(previewRef.current, 'y', { duration: reduce ? 0 : 0.6, ease: 'expo.out' })
    const onMove = (e) => {
      moveX(e.clientX)
      moveY(e.clientY)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [fine, reduce])

  const current = projects.find((p) => p.slug === hovered)

  return (
    <section className="work" id="projetos" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">{t.workTitle}</h2>
      <ol className="work-list" data-stagger="" onMouseLeave={() => setHovered(null)}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link
              to={`/projetos/${project.slug}`}
              className={`work-row work-row--${project.color}`}
              onMouseEnter={() => setHovered(project.slug)}
              onFocus={() => setHovered(project.slug)}
              onClick={(e) => {
                e.preventDefault()
                const row = e.currentTarget
                go(`/projetos/${project.slug}`, { title: row.querySelector('.work-title'), surface: row.querySelector('.work-row__bg') })
              }}
            >
              <span className="work-row__bg" aria-hidden="true" />
              <span className="work-main">
                <span className="work-title">{project.title}</span>
                <span className="work-summary">{project[lang].summary}</span>
              </span>
              <span className="work-side">
                <span className="work-kind">{project[lang].kind}</span>
                <span className="work-client">{project.client}, <span className="num">{project.year}</span></span>
              </span>
              <Icon name="right" size={24} className="work-arrow" />
              <span className="sr-only">{t.openCase}</span>
            </Link>
          </li>
        ))}
      </ol>
      {fine && (
        <div ref={previewRef} className={`work-preview${current ? ' is-visible' : ''}`} aria-hidden="true">
          {projects.map((p) => (
            <img key={p.slug} src={p.image} alt="" className={p.slug === hovered ? 'is-current' : ''} loading="lazy" />
          ))}
        </div>
      )}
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
