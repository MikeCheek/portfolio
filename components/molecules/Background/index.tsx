import {useEffect, useRef, useState} from "react"
import {createPortal} from "react-dom"
import styles from "./index.module.scss"
import {P_CATEGORY, patterns} from "@utilities/gameOfLife"
import GameOfLife from "@atoms/GameOfLife"
import Icon from "@atoms/Icon"

export default function Simulation({embedded = false}: {embedded?: boolean}) {
  const [size, setSize] = useState(16)
  const [speed, setSpeed] = useState(6)
  const [pattern, setPattern] = useState(-1)
  const [running, setRunning] = useState(false)
  const [full, setFull] = useState(false)
  const [reset, setReset] = useState(0)
  const [mounted, setMounted] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const step = useRef(() => {})
  const background = embedded && !full

  useEffect(() => {
    setMounted(true)
    if (!embedded) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    setRunning(!motion.matches)
    const stop = () => {
      if (motion.matches) setRunning(false)
    }
    motion.addEventListener("change", stop)
    return () => motion.removeEventListener("change", stop)
  }, [embedded])

  useEffect(() => {
    if (!full) return
    const trigger = opener.current
    const outside = embedded
      ? [document.getElementById("__next")!]
      : Array.from(document.querySelectorAll<HTMLElement>("header,footer,.shell > a,.shell > button,a[href='#main']"))
    const enabled = outside.filter((el) => !el.inert && !el.closest("[data-life-full]"))
    for (const node of enabled) node.inert = true
    close.current?.focus({preventScroll: true})
    return () => {
      for (const node of enabled) node.inert = false
      trigger?.focus({preventScroll: true})
    }
  }, [full, embedded])

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
      if (e.key === "Escape" && full) {
        setFull(false)
        return
      }
      if (e.target instanceof HTMLElement && e.target.closest("select,input,textarea,[contenteditable=true],a,summary"))
        return
      if (e.key.toLowerCase() === "r") setReset((r) => r + 1)
      if (e.key.toLowerCase() === "p" || (!background && e.key === " " && !(e.target instanceof HTMLButtonElement))) {
        e.preventDefault()
        setRunning((r) => !r)
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [background, full])

  function loadPattern(value: number) {
    setPattern(value)
    if (value !== -1) setRunning(false)
    setReset((r) => r + 1)
  }
  const action = running ? "Pause" : "Play"
  const controls = (
    <div className={styles.controls}>
      <button className="primary" onClick={() => setRunning((r) => !r)}>
        <Icon name={running ? "pause" : "play"} />
        {action}
      </button>
      <button
        onClick={() => {
          setRunning(false)
          step.current()
        }}
      >
        Step
      </button>
      <button onClick={() => setReset((r) => r + 1)}>Restart</button>
      <button onClick={() => loadPattern(-2)}>Clear</button>
      <select aria-label="Pattern" value={pattern} onChange={(e) => loadPattern(Number(e.target.value))}>
        <option value={-1}>Random</option>
        <option value={-2}>Empty board</option>
        {Object.values(P_CATEGORY).map((cat) => (
          <optgroup key={cat} label={cat}>
            {patterns.map(
              (p, i) =>
                p.category === cat && (
                  <option key={i} value={i}>
                    {p.name}
                  </option>
                )
            )}
          </optgroup>
        ))}
      </select>
      <select aria-label="Cell size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
        {[5, 10, 16, 20, 30].map((n) => (
          <option key={n} value={n}>
            {n} px
          </option>
        ))}
      </select>
      <select aria-label="Speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
        {[1, 3, 6, 10, 30, 60].map((n) => (
          <option key={n} value={n}>
            {n} steps/s
          </option>
        ))}
      </select>
      {full && (
        <button ref={close} className={styles.exit} onClick={() => setFull(false)}>
          <Icon name="close" />
          {embedded ? "Back to site" : "Exit fullscreen"}
        </button>
      )}
    </div>
  )

  // Keep the board mounted outside the page's stacking context in both modes.
  const board = (
    <section
      className={styles.layer}
      data-life-full={full}
      data-background={background}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
      aria-hidden={background || undefined}
      aria-label="Conway’s Game of Life"
    >
      {!background && controls}
      <div className={styles.field}>
        <GameOfLife
          embedded={embedded}
          size={size}
          pattern={pattern}
          reset={reset}
          speed={running ? speed : 0}
          background={background}
          step={step}
        />
      </div>
      {!background && (
        <p className={styles.hint}>
          Click or drag to draw. P to play or pause, R to restart{full ? ", Esc to return" : ""}.
        </p>
      )}
    </section>
  )

  if (embedded)
    return (
      <>
        <div className={styles.launcher}>
          <button
            ref={opener}
            aria-label="Open Game of Life"
            aria-haspopup="dialog"
            title="Bring Game of Life to the foreground"
            onClick={() => setFull(true)}
          >
            <svg width="19" height="19" viewBox="0 0 17 17" fill="currentColor" aria-hidden="true">
              <path d="M6 0h5v5H6zM12 6h5v5h-5zM0 12h5v5H0zM6 12h5v5H6zM12 12h5v5h-5z" />
            </svg>
            <span>Game of Life</span>
            <Icon name="expand" size={14} />
          </button>
          <button
            aria-label={action + " Game of Life"}
            title={action + " Game of Life"}
            onClick={() => setRunning((r) => !r)}
          >
            <Icon name={running ? "pause" : "play"} size={16} />
          </button>
        </div>
        {mounted && createPortal(board, document.body)}
      </>
    )

  return (
    <section className={"shell " + styles.wrap}>
      <h1>Conway’s Game of Life</h1>
      <button ref={opener} className="textLink" onClick={() => setFull(true)}>
        Fullscreen <Icon name="expand" />
      </button>
      {board}
      <a href="https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life" className="textLink">
        About the simulation ↗
      </a>
    </section>
  )
}
