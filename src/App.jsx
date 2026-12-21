import { Route, Routes } from 'react-router-dom'
import { useLang } from './i18n.jsx'
import { useMagnetic, useMediaQuery, useReducedMotion, useSmoothScroll } from './hooks.js'
import { Footer, Header } from './components/Chrome.jsx'
import Home from './pages/Home.jsx'
import CaseStudy from './pages/CaseStudy.jsx'
import NotFound from './pages/NotFound.jsx'
import './styles/main.css'

export default function App() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  useSmoothScroll(!reduce)
  useMagnetic(mouse && !reduce)

  return (
    <>
      <a className="skip-link" href="#conteudo">{t.skip}</a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projetos/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
