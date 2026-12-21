import { Link } from 'react-router-dom'
import { useLang } from '../i18n.jsx'

export default function NotFound() {
  const { t } = useLang()
  return (
    <section className="not-found">
      <p className="not-found__code num">404</p>
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundBody}</p>
      <Link className="pill-button" to="/">{t.backToDesk}</Link>
    </section>
  )
}
