import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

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
  Os nomes são postos só durante a transição: nome fixo no h1 duplicaria o nome
  quando o case novo vem de outro case (link "próximo projeto") e a transição abortaria.
*/
let morphing = false
export const isMorphing = () => morphing

const MORPH_NAMES = ['case-title', 'case-surface', 'case-content', 'case-object']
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
        flushSync(() => navigate(to))
        window.scrollTo(0, 0)
        lenisInstance?.scrollTo(0, { immediate: true })
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!document.startViewTransition || reduce) {
        go()
        return
      }

      clearMorphNames()
      const withMorph = Boolean(source?.title)
      if (withMorph) {
        nameElement(source.title, MORPH_NAMES[0])
        nameElement(source.surface, MORPH_NAMES[1])
        morphing = true
        document.documentElement.classList.add('vt-morph')
      }

      const transition = document.startViewTransition(() => {
        clearMorphNames()
        go()
        if (withMorph) {
          nameElement(document.querySelector('.case-title'), MORPH_NAMES[0])
          if (source.surface) {
            nameElement(document.querySelector('.case-hero__bg'), MORPH_NAMES[1])
            // o conteúdo do topo vira camada própria, acima da cor, para surgir durante a viagem
            nameElement(document.querySelector('.case-hero__text'), MORPH_NAMES[2])
            nameElement(document.querySelector('.case-object'), MORPH_NAMES[3])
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

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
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
