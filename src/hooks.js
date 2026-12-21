import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Todo refresh do ScrollTrigger guarda a rolagem, zera, mede e devolve. A leitura dele vem
// de um cache que às vezes está velho (a página pulava para a posição antiga): aqui o valor
// guardado é trocado pela rolagem real antes de ser usado.
if (typeof window !== 'undefined') {
  ScrollTrigger.addEventListener('refreshInit', () => {
    ScrollTrigger.getScrollFunc(window).rec = window.scrollY
  })
}

export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false)
  const [matches, setMatches] = useState(get)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')

// Lenis só com movimento liberado; sincronizado com o ScrollTrigger.
let lenisInstance = null
export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenisInstance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisInstance = null
    }
  }, [enabled])
}

export function scrollToTarget(target) {
  if (lenisInstance) lenisInstance.scrollTo(target, { offset: -80 })
  else if (typeof target === 'number') window.scrollTo(0, target)
  else document.querySelector(target)?.scrollIntoView()
}

/*
  Navegação com View Transitions.
  Com `source`, vira uma transição de elemento compartilhado: o título clicado
  (source.title) recebe o nome `case-title` e "voa" até o h1 do case; a superfície
  colorida (source.surface) vira o topo do case (`case-surface`).
  Com `source.back` (slug), faz o caminho inverso: o h1 do case volta para a faixa dele na home.
  Os nomes são postos só durante a transição: nome fixo no h1 duplicaria o nome
  quando o case novo vem de outro case (link "próximo projeto") e a transição abortaria.
*/
let morphing = false
export const isMorphing = () => morphing

const MORPH_NAMES = ['case-title', 'case-surface', 'case-content']
function clearMorphNames() {
  document.querySelectorAll('[data-vt]').forEach((el) => {
    el.style.viewTransitionName = ''
    el.removeAttribute('data-vt')
  })
}
function nameElement(el, name) {
  if (!el) return
  el.style.viewTransitionName = name
  el.setAttribute('data-vt', '')
}

export function useTransitionNavigate() {
  const navigate = useNavigate()
  return useCallback(
    (to, source) => {
      const go = () => {
        // flushSync: o DOM novo precisa existir quando o navegador tirar a foto do estado novo
        // stop() derruba a inércia: sem isto a rolagem em curso seguia na página nova
        lenisInstance?.stop()
        flushSync(() => navigate(to, { state: source?.back ? { open: source.back } : null }))
        // voltando para a home, para na faixa do projeto de onde a pessoa veio
        const item = source?.back && document.querySelector(`[data-slug="${source.back}"]`)
        const cols = item?.closest('.work-cols')
        const top = item ? (cols ?? item).getBoundingClientRect().top + window.scrollY - (cols ? 20 : 96) : 0
        // pela função do ScrollTrigger, para o cache de posição dele acompanhar
        ScrollTrigger.getScrollFunc(window)(top)
        lenisInstance?.resize()
        lenisInstance?.start()
        lenisInstance?.scrollTo(top, { immediate: true, force: true })
        return item
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!document.startViewTransition || reduce) {
        go()
        return
      }

      clearMorphNames()
      const withMorph = Boolean(source?.title || source?.surface)
      if (withMorph) {
        nameElement(source.title, MORPH_NAMES[0])
        nameElement(source.surface, MORPH_NAMES[1])
        morphing = true
        document.documentElement.classList.add('vt-morph')
      }

      const transition = document.startViewTransition(() => {
        clearMorphNames()
        const item = go()
        if (withMorph) {
          const find = (inHome, inCase) => (item ? item.querySelector(inHome) : document.querySelector(inCase))
          if (source.title) nameElement(find('.work-title', '.case-title'), MORPH_NAMES[0])
          if (source.surface) {
            nameElement(find('.work-bg', '.case-hero__bg'), MORPH_NAMES[1])
            // o conteúdo vira camada própria, acima da cor, para surgir durante a viagem
            nameElement(find('.work-open, .work-fold', '.case-hero__text'), MORPH_NAMES[2])
          }
        }
      })
      transition.finished.finally(() => {
        clearMorphNames()
        morphing = false
        document.documentElement.classList.remove('vt-morph')
      })
    },
    [navigate],
  )
}


// Listas entram como lista: itens em sequência curta, uma vez, ao chegar na tela.
// O conteúdo é visível por padrão; sem JS ou com movimento reduzido nada some.
export function useStagger(deps = []) {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return undefined
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-stagger]').forEach((list) => {
        const items = Array.from(list.children)
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'expo.out',
          stagger: Math.min(0.07, 0.42 / Math.max(1, items.length)),
          scrollTrigger: { trigger: list, start: 'top 85%', once: true },
        })
      })
    })
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, ...deps])
}

/*
  Botões magnéticos: com mouse, o botão sob o cursor é puxado um pouco na direção dele
  e volta com uma mola ao sair. Delegação no documento, então vale para botões que
  aparecem depois (troca de rota, idioma). Sem efeito com toque ou movimento reduzido.
*/
// Fora do header: ele tem overflow hidden e o botão puxado vazaria pela borda.
const MAGNETIC = '.pill-button, .reel__toggle'
export function useMagnetic(enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    let current = null
    const release = (el) => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' })
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const el = e.target.closest?.(MAGNETIC) ?? null
      if (current && current !== el) release(current)
      current = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      gsap.to(el, { x: dx * 0.28, y: dy * 0.38, duration: 0.45, ease: 'power3.out' })
    }
    const leave = () => {
      if (current) release(current)
      current = null
    }
    document.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])
}
