import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { useLang } from '../i18n.jsx'
import { findProject, projects } from '../data/projects.js'
import { SplitWords } from '../components/Chrome.jsx'
import { isMorphing, useReducedMotion, useStagger, useTransitionNavigate } from '../hooks.js'
import Icon from '../components/Icon.jsx'
import Reel from '../components/Reel.jsx'
import NotFound from './NotFound.jsx'

export default function CaseStudy() {
  const { slug } = useParams()
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const reduce = useReducedMotion()
  const project = findProject(slug)
  const rootRef = useRef(null)
  useStagger([slug, lang])

  useEffect(() => {
    if (project) document.title = `${project.title} · Roberto Miranda`
  }, [project])

  useEffect(() => {
    if (reduce || !project) return undefined
    const ctx = gsap.context(() => {
      // chegando por transição compartilhada, o título já vem voando: não anima de novo
      if (!isMorphing()) {
        gsap.from('.case-hero .word > span', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.06 })
      }
      gsap.from('.case-fade', { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out', stagger: 0.07, delay: 0.2 })
    }, rootRef)
    return () => ctx.revert()
  }, [reduce, project, slug])

  if (!project) return <NotFound />

  const copy = project[lang]
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]

  return (
    <article className={`case tone--${project.color}`} ref={rootRef}>
      <header className="case-hero">
        <div className="case-hero__bg" aria-hidden="true" />
        <div className="case-hero__text">
        <Link className="back-link case-fade" to="/" onClick={(e) => {
          e.preventDefault()
          const hero = e.currentTarget.closest('.case-hero')
          go('/', { back: slug, title: hero.querySelector('.case-title'), surface: hero.querySelector('.case-hero__bg') })
        }}>
          <Icon name="left" size={18} /> {t.backToDesk}
        </Link>
        <SplitWords as="h1" text={project.title} className="case-title" />
        <p className="case-summary case-fade">{copy.summary}</p>
        <dl className="case-meta case-fade">
          <div><dt>{t.caseKind}</dt><dd>{copy.kind}</dd></div>
          <div><dt>{t.caseClient}</dt><dd>{project.client}</dd></div>
          <div><dt>{t.caseYear}</dt><dd className="num">{project.year}</dd></div>
          <div><dt>{t.caseRole}</dt><dd>{copy.role}</dd></div>
        </dl>
        <a className="pill-button case-fade" href={project.link} target="_blank" rel="noreferrer">
          {copy.linkLabel} <Icon name="out" size={16} />
        </a>
        </div>
      </header>

      <Reel key={slug} className="case-reel" project={project} label={t.caseReel} />

      <dl className="case-figures">
        {project.metrics.map((m) => (
          <div key={m.value + m.pt}>
            <dt>{m.value}</dt>
            <dd>{m[lang]}</dd>
          </div>
        ))}
      </dl>

      <div className="case-story">
        <section aria-labelledby="case-problem">
          <h2 id="case-problem" className="case-label">{t.caseProblem}</h2>
          <p>{copy.problem}</p>
        </section>
        <section aria-labelledby="case-solution">
          <h2 id="case-solution" className="case-label">{t.caseSolution}</h2>
          <p>{copy.solution}</p>
        </section>
      </div>

      {project.gallery && (
        <section className={`case-gallery case-gallery--${project.gallery.device}`} aria-labelledby="case-screens">
          <div className="case-gallery__head">
            <h2 id="case-screens" className="case-label">{t.caseScreens}</h2>
            <p>{project.gallery.caption[lang]}</p>
          </div>
          <ul data-stagger="">
            {project.gallery.images.map((src, i) => (
              <li key={src}>
                <img src={src} alt={`${project.gallery.caption[lang]} (${i + 1}/${project.gallery.images.length})`} loading="lazy" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="case-inside" aria-labelledby="case-details">
        <h2 id="case-details" className="case-label">{t.caseDetails}</h2>
        <ul className="case-details">
          {copy.details.map((d) => <li key={d}>{d}</li>)}
        </ul>
        <div className="case-stack">
          <h3>{t.caseStack}</h3>
          <p>{project.stack.join(', ')}</p>
        </div>
      </section>

      <Link
        to={`/projetos/${next.slug}`}
        className={`next-project tone--${next.color}`}
        onClick={(e) => {
          e.preventDefault()
          const card = e.currentTarget
          go(`/projetos/${next.slug}`, { title: card.querySelector('.next-project__title'), surface: card.querySelector('.next-project__bg') })
        }}
      >
        <span className="next-project__bg" aria-hidden="true" />
        <span className="next-project__inner">
          <span className="next-project__label">{t.nextProject}</span>
          <span className="next-project__title">{next.title}</span>
        </span>
      </Link>
    </article>
  )
}
