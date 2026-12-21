import { Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLang } from '../i18n.jsx'
import { LINKS } from '../data/profile.js'
import Icon from './Icon.jsx'
import { scrollToTarget } from '../hooks.js'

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

export function Header() {
  const { t } = useLang()
  const { pathname } = useLocation()
  const onHome = pathname === '/'

  const sectionLink = (hash, label) =>
    onHome ? (
      <a
        href={hash}
        onClick={(e) => {
          e.preventDefault()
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
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Roberto Miranda, início">
        <span className="brand-dot" aria-hidden="true" />
        RM
      </Link>
      <nav className="site-nav" aria-label={t.navWork}>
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
      <span className="footer-links">
        <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </span>
    </footer>
  )
}
