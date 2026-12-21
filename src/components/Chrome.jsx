import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLang } from '../i18n.jsx'
import { LINKS } from '../data/profile.js'
import Icon from './Icon.jsx'
import { scrollToTarget, useMediaQuery } from '../hooks.js'

// Texto dividido em palavras para a entrada do hero e do case. Leitores de tela recebem a frase inteira.
export function SplitWords({ text, as: Tag = 'span', className, id }) {
  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i, all) => (
          <Fragment key={`${word}-${i}`}>
            <span className="word">
              <span>{word}</span>
            </span>
            {i < all.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}

export function LangToggle() {
  const { lang, setLang, t } = useLang()
  return (
    <div className="lang-toggle" role="group" aria-label={t.langLabel}>
      {['pt', 'en'].map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          lang={code === 'pt' ? 'pt-BR' : 'en'}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

/*
  Navbar em pílula.
  - No topo: barra inteira.
  - Rolando: encolhe para RM + Currículo (+ botão de menu), centralizada.
  - Mouse em cima ou foco de teclado: abre e mostra os menus. No toque, um toque na
    pílula abre (o primeiro toque não navega; Currículo sempre funciona).
  Larguras medidas em px (largura "auto" não anima); a transição fica no CSS.
*/
const PAD = 24 // padding-left + padding-right do header
const GAP = 12 // gap do header
const TOOLS_GAP = 8 // gap de .header-tools
const LANG_PAD = 6 // padding horizontal do .lang-toggle (zerado na pílula)

export function Header() {
  const { lang, t } = useLang()
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const ref = useRef(null)
  const narrow = useMediaQuery('(max-width: 760px)')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  // toque fora fecha
  useEffect(() => {
    if (!open) return undefined
    const away = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => {
      const width = (sel) => el.querySelector(sel).getBoundingClientRect().width
      const content = (sel) => el.querySelector(sel).scrollWidth
      const brand = width('.brand')
      const resume = width('.pill-link')
      // nav e idioma medidos pelo conteúdo (na pílula eles ficam com largura e padding zero)
      const compact = PAD + brand + GAP * 2 + TOOLS_GAP + resume
      const opened = PAD + brand + GAP + content('.site-nav') + GAP + content('.lang-toggle') + LANG_PAD + TOOLS_GAP + resume + GAP
      el.style.setProperty('--w-compact', `${Math.ceil(compact)}px`)
      el.style.setProperty('--w-open', `${Math.ceil(opened)}px`)
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [lang])

  const mode = !scrolled && !narrow ? 'full' : open ? 'open' : scrolled ? 'compact' : 'full'
  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // toque: com a pílula fechada, o toque abre em vez de navegar
  const tapToOpen = (e) => {
    if (finePointer() || mode === 'open' || e.target.closest('.pill-link')) return
    if (mode === 'full' && !narrow) return
    e.preventDefault()
    e.stopPropagation()
    setOpen(true)
  }

  const sectionLink = (hash, label) =>
    onHome ? (
      <a
        href={hash}
        onClick={(e) => {
          e.preventDefault()
          setOpen(false)
          scrollToTarget(hash)
          history.replaceState(null, '', hash)
        }}
      >
        {label}
      </a>
    ) : (
      <Link to={`/${hash}`}>{label}</Link>
    )

  return (
    <header
      className="site-header"
      data-mode={mode}
      ref={ref}
      onMouseEnter={() => finePointer() && setOpen(true)}
      onMouseLeave={() => finePointer() && setOpen(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onClickCapture={tapToOpen}
    >
      <Link className="brand" to="/" aria-label="Roberto Miranda, início">
        <span className="brand-dot" aria-hidden="true" />
        RM
      </Link>
      <nav className="site-nav" id="site-nav" aria-label={t.navWork}>
        {sectionLink('#projetos', t.navWork)}
        {sectionLink('#sobre', t.navAbout)}
        {sectionLink('#contato', t.navContact)}
      </nav>
      <div className="header-tools">
        <LangToggle />
        <a className="pill-link" href={LINKS.resume} target="_blank" rel="noreferrer">
          {t.resume} <Icon name="out" size={15} />
        </a>
      </div>
    </header>
  )
}

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="site-footer">
      <span>© 2026 Roberto Miranda</span>
      <span>{t.footer}</span>
      <LangToggle />
      <span className="footer-links">
        <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </span>
    </footer>
  )
}
