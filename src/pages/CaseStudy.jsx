import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { useLang } from '../i18n.jsx'
import { findProject, projects } from '../data/projects.js'
import { SplitWords } from '../components/Chrome.jsx'
import { isMorphing, useReducedMotion, useStagger, useTransitionNavigate } from '../hooks.js'
import Icon from '../components/Icon.jsx'
import { hasWebGL } from '../hooks.js'
import NotFound from './NotFound.jsx'

const ObjectViewer = lazy(() => import('../components/ObjectViewer.jsx'))

export default function CaseStudy() {
  const { slug } = useParams()
  const { lang, t } = useLang()
  const go = useTransitionNavigate()
  const reduce = useReducedMotion()
  const project = findProject(slug)
  const rootRef = useRef(null)
  const [webgl] = useState(hasWebGL)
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
      if (rootRef.current?.querySelector('.case-shot')) {
        gsap.fromTo('.case-shot img', { scale: 1.12 }, {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.case-shot', start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
    }, rootRef)
    return () => ctx.revert()
  }, [reduce, project, slug])

  if (!project) return <NotFound />

  const copy = project[lang]
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]

  return (
    <article className={`case case--${project.color}`} ref={rootRef}>
      <header className="case-hero">
        <div className="case-hero__bg" aria-hidden="true" />
        <div className="case-hero__text">
        <Link className="back-link case-fade" to="/" onClick={(e) => { e.preventDefault(); go('/') }}>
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
        {webgl && (
          <figure className="case-object case-fade">
            <div className="case-object__canvas" role="img" aria-label={copy.object}>
              <Suspense fallback={null}>
                <ObjectViewer object={project.object} reduceMotion={reduce} key={project.slug} />
              </Suspense>
            </div>
            <figcaption>
              <span>{copy.object}</span>
              <span className="case-object__hint">{t.caseDrag}</span>
            </figcaption>
          </figure>
        )}
      </header>

      {project.shot !== 'none' && (
        <figure className={`case-shot${project.shot === 'natural' ? ' case-shot--natural' : ''}`}>
          <div className="case-shot__frame">
            <img src={project.image} alt={`${project.title}: ${copy.summary}`} />
          </div>
        </figure>
      )}

      <section className="case-section" aria-labelledby="case-problem">
        <h2 id="case-problem" className="case-label">{t.caseProblem}</h2>
        <p className="case-lead">{copy.problem}</p>
      </section>

      <section className="case-section" aria-labelledby="case-solution">
        <h2 id="case-solution" className="case-label">{t.caseSolution}</h2>
        <p className="case-lead">{copy.solution}</p>
      </section>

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

      <section className="case-section" aria-labelledby="case-results">
        <h2 id="case-results" className="case-label">{t.caseResults}</h2>
        <dl className="case-figures" data-stagger="">
          {project.metrics.map((m) => (
            <div key={m.value + m.pt}>
              <dt className="num">{m.value}</dt>
              <dd>{m[lang]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="case-section case-section--split" aria-labelledby="case-details">
        <h2 id="case-details" className="case-label">{t.caseDetails}</h2>
        <div>
          <ul className="case-details">
            {copy.details.map((d) => <li key={d}>{d}</li>)}
          </ul>
          <h3 className="case-stack-label">{t.caseStack}</h3>
          <ul className="tag-list">
            {project.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </section>

      <Link
        to={`/projetos/${next.slug}`}
        className={`next-project next-project--${next.color}`}
        onClick={(e) => {
          e.preventDefault()
          const card = e.currentTarget
          go(`/projetos/${next.slug}`, { title: card.querySelector('.next-project__title'), surface: card.querySelector('.next-project__bg') })
        }}
      >
        <span className="next-project__bg" aria-hidden="true" />
        <span className="next-project__inner">
          <span className="next-project__title">{next.title}</span>
          <span className="next-project__object">
            <span className="next-project__label">{t.nextProject}</span>
            {next[lang].object} <Icon name="right" size={20} />
          </span>
        </span>
      </Link>
    </article>
  )
}
