import { useCallback, useEffect, useState } from 'react'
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

// Navegação com View Transitions quando o navegador suporta.
export function useTransitionNavigate() {
  const navigate = useNavigate()
  return useCallback(
    (to) => {
      const go = () => {
        navigate(to)
        window.scrollTo(0, 0)
        lenisInstance?.scrollTo(0, { immediate: true })
      }
      if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(go)
      } else go()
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
