import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { projects } from '../data/projects.js'
import { useLang } from '../i18n.jsx'
import { useReducedMotion, useTransitionNavigate } from '../hooks.js'

/*
  O nome ocupa a largura toda e abre espaço para os projetos passarem.
  ROBERTO e MIRANDA têm 7 letras cada. A fonte (Anybody) tem eixo de largura de 50 a 150:
  quando uma janela abre no meio da linha, as letras espremem; quando fecha, esticam.
  Perto do mouse a letra alarga e as vizinhas cedem. A soma sempre dá a largura da tela.

  Tudo é posicionado por transform a partir de larguras medidas uma vez (tabela `adv`),
  então a cada quadro só há conta e escrita de estilo, sem leitura de layout.
*/
const LINES = ['ROBERTO', 'MIRANDA']
const AXIS = [50, 75, 100, 125, 150]
const SLOT_AFTER = [[3, 1, 5], [2, 5, 4]] // depois de qual letra a janela abre, por linha
const STACKED = '(max-width: 759px), (orientation: portrait)' // igual ao CSS
const HOLD = 2.6
const OPEN = 1.1
const shotOf = (p) => p.gallery?.device === 'phone' ? p.gallery.images[1] : p.image

const widthAt = (table, axis) => {
  const k = Math.min(3, Math.max(0, Math.floor((axis - 50) / 25)))
  const f = (axis - AXIS[k]) / 25
  return table[k] + (table[k + 1] - table[k]) * f
}
const clampAxis = (v) => Math.min(150, Math.max(50, v))

export default function NameStage() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const go = useTransitionNavigate()
  const ref = useRef(null)
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const [shown, setShown] = useState([0, 0]) // qual projeto cada linha mostra
  pausedRef.current = paused

  useEffect(() => {
    const root = ref.current
    if (!root) return undefined
    let alive = true
    let cleanup = () => {}

    const start = () => {
      if (!alive) return
      const rows = Array.from(root.querySelectorAll('.name-row')).map((el) => ({
        el,
        letters: Array.from(el.querySelectorAll('.name-letter')),
        slot: el.querySelector('.name-slot'),
        open: 0,
        turn: 0,
        heat: 0,
      }))

      // largura de cada letra (em) nos 5 pontos do eixo
      const probe = document.createElement('span')
      probe.className = 'name-probe'
      root.appendChild(probe)
      rows.forEach((row) => {
        row.adv = row.letters.map((letter) =>
          AXIS.map((axis) => {
            probe.textContent = letter.textContent
            probe.style.fontVariationSettings = `'wdth' ${axis}, 'wght' 800`
            return probe.getBoundingClientRect().width / 100
          }),
        )
      })
      probe.remove()

      const ctx2d = document.createElement('canvas').getContext('2d')
      ctx2d.font = "800 100px 'Anybody Variable'"
      const m = ctx2d.measureText('H')
      const cap = m.actualBoundingBoxAscent / 100
      const shift = cap / 2 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200

      let W = 0
      let size = 0
      let slotW = 0
      let stacked = false
      const pointer = { x: 0, row: -1 }

      const measure = () => {
        W = root.clientWidth
        stacked = window.matchMedia(STACKED).matches
        const minEm = Math.max(...rows.map((r) => r.adv.reduce((s, a) => s + a[0], 0)))
        if (stacked) {
          size = W / (minEm * 1.28)
        } else {
          const room = window.innerHeight - 330 // cabeçalho, frase e respiro
          size = Math.min(Math.max(room / 2, 130) / cap, (W * 0.74) / minEm)
        }
        const rowH = size * cap
        slotW = Math.min(rowH * 1.55, W - minEm * size * 1.02)
        root.style.setProperty('--name-size', `${size}px`)
        root.style.setProperty('--row-h', `${rowH}px`)
        root.style.setProperty('--name-shift', `${shift * size}px`)
        root.style.setProperty('--slot-w', `${slotW}px`)
      }

      const layout = () => {
        rows.forEach((row, r) => {
          const slot = stacked ? 0 : slotW * row.open
          const avail = (W - slot) / size
          const n = row.letters.length
          const boost = (i) => {
            if (row.heat < 0.01) return 0
            const d = (pointer.x / W) * n - (i + 0.5)
            return row.heat * 62 * Math.exp(-(d * d) / 1.4)
          }
          let lo = -20
          let hi = 150
          for (let k = 0; k < 16; k += 1) {
            const mid = (lo + hi) / 2
            const sum = row.adv.reduce((s, a, i) => s + widthAt(a, clampAxis(mid + boost(i))), 0)
            if (sum > avail) hi = mid
            else lo = mid
          }
          let x = 0
          const cut = SLOT_AFTER[r][row.turn % 3]
          row.letters.forEach((letter, i) => {
            const axis = clampAxis(lo + boost(i))
            letter.style.fontVariationSettings = `'wdth' ${axis.toFixed(1)}, 'wght' 800`
            letter.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
            x += widthAt(row.adv[i], axis) * size
            if (i === cut && !stacked) {
              row.slot.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
              x += slot
            }
          })
          if (stacked) row.slot.style.transform = ''
          row.slot.style.setProperty('--open', row.open.toFixed(4))
          row.slot.style.visibility = row.open > 0.02 ? 'visible' : 'hidden'
        })
      }

      measure()
      if (reduce) {
        rows.forEach((row) => { row.open = 1 })
        layout()
      }

      const show = (r, turn) => {
        rows[r].turn = turn
        setShown((s) => s.map((v, i) => (i === r ? turn % 3 : v)))
      }

      // linhas se alternam: uma abre enquanto a outra fecha
      let step = 0
      let wait = 0.9
      let inView = true
      let hovering = false
      const advance = () => {
        const r = step % 2
        show(r, Math.floor(step / 2))
        gsap.to(rows[r], { open: 1, duration: OPEN, ease: 'expo.inOut' })
        gsap.to(rows[1 - r], { open: 0, duration: OPEN, ease: 'expo.inOut' })
        step += 1
        wait = OPEN + HOLD
      }

      let last = ''
      const tick = (time, delta) => {
        if (!inView) return
        const dt = Math.min(delta, 60) / 1000
        if (!pausedRef.current && !hovering) {
          wait -= dt
          if (wait <= 0) advance()
        }
        rows.forEach((row, r) => {
          row.heat += ((pointer.row === r ? 1 : 0) - row.heat) * Math.min(1, dt * 7)
        })
        const key = rows.map((row) => `${row.open.toFixed(4)}|${row.heat.toFixed(3)}|${row.turn}`).join() + pointer.x + W
        if (key !== last) layout()
        last = key
      }

      const move = (e) => {
        if (e.pointerType !== 'mouse') return
        const box = root.getBoundingClientRect()
        pointer.x = e.clientX - box.left
        pointer.row = rows.findIndex(({ el }) => {
          const b = el.getBoundingClientRect()
          return e.clientY >= b.top && e.clientY <= b.bottom
        })
        hovering = Boolean(e.target.closest('.name-slot'))
        // em cima da janela as letras ficam quietas, para o clique não fugir
        if (hovering) pointer.row = -1
      }
      const leave = () => { pointer.row = -1; hovering = false }
      const resize = () => { measure(); layout() }
      const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting })

      layout()
      root.classList.add('is-ready')
      window.addEventListener('resize', resize)
      if (!reduce) {
        gsap.ticker.add(tick)
        root.addEventListener('pointermove', move)
        root.addEventListener('pointerleave', leave)
        io.observe(root)
      }
      cleanup = () => {
        gsap.ticker.remove(tick)
        gsap.killTweensOf(rows)
        window.removeEventListener('resize', resize)
        root.removeEventListener('pointermove', move)
        root.removeEventListener('pointerleave', leave)
        io.disconnect()
      }
    }

    Promise.all([document.fonts.load("800 100px 'Anybody Variable'", 'ROBERTMIANDA'), document.fonts.ready]).then(start, start)
    return () => {
      alive = false
      cleanup()
    }
  }, [reduce])

  return (
    <div className="name-stage" ref={ref}>
      <h1 className="sr-only" id="hero-title">Roberto Miranda</h1>
      {LINES.map((line, r) => (
        <div className="name-row" key={line}>
          {line.split('').map((ch, i) => (
            <span className="name-letter" aria-hidden="true" key={`${ch}${i}`}>{ch}</span>
          ))}
          <div className="name-slot">
            {projects.filter((_, i) => i % 2 === r).map((p, i) => (
              <Link
                key={p.slug}
                to={`/projetos/${p.slug}`}
                className={`name-shot tone--${p.color}`}
                data-on={shown[r] === i ? '' : undefined}
                tabIndex={-1}
                aria-hidden="true"
                onClick={(e) => { e.preventDefault(); go(`/projetos/${p.slug}`, { surface: e.currentTarget }) }}
              >
                <img src={shotOf(p)} alt="" className={p.gallery?.device === 'phone' ? 'is-phone' : undefined} />
              </Link>
            ))}
          </div>
        </div>
      ))}
      {!reduce && (
        <button type="button" className="name-toggle" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
          {paused ? t.reelPlay : t.reelPause}
        </button>
      )}
    </div>
  )
}
