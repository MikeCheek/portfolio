import {useEffect, useRef} from "react"
import {patterns} from "@utilities/gameOfLife"

import type GameOfLifeProps from "./index.types"

export default function GameOfLife({size, speed, reset, pattern, embedded, background, step}: GameOfLifeProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const repaint = useRef(() => {})
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext("2d")!
    const field = el.parentElement!
    const preset = patterns[pattern]
    const width = embedded ? window.innerWidth : field.clientWidth
    const height = embedded ? window.innerHeight : field.clientHeight
    const columns = Math.max(Math.ceil(width / size), (preset?.size.x ?? 0) + 6)
    const rows = Math.max(Math.ceil(height / size), (preset?.size.y ?? 0) + 6)
    el.width = columns * size
    el.height = rows * size
    let cells = new Uint8Array(columns * rows)
    let next = new Uint8Array(cells.length)
    if (preset) {
      const left = Math.floor((columns - preset.size.x) / 2),
        top = Math.floor((rows - preset.size.y) / 2)
      preset.cells.forEach((row, y) => row.forEach((x) => (cells[(y + top) * columns + x + left] = 1)))
    } else if (pattern === -1) {
      for (let i = 0; i < cells.length; i++) cells[i] = Number(Math.random() < 0.3)
    }
    const colors = getComputedStyle(document.documentElement)
    const gradient = ctx.createLinearGradient(0, el.height, el.width, 0)
    gradient.addColorStop(0, colors.getPropertyValue("--orange").trim())
    gradient.addColorStop(0.56, colors.getPropertyValue("--violet-light").trim())
    gradient.addColorStop(1, colors.getPropertyValue("--violet").trim())

    // Repeat one tile instead of redrawing every empty cell on each frame.
    const tile = document.createElement("canvas")
    tile.width = tile.height = size
    const grid = tile.getContext("2d")!
    grid.fillStyle = "#1d1824"
    grid.fillRect(0, 0, size - 1, size - 1)
    const gridPattern = ctx.createPattern(tile, "repeat")!

    function paint() {
      ctx.clearRect(0, 0, el.width, el.height)
      const muted = el.dataset.background === "true"
      if (!muted) {
        ctx.fillStyle = gridPattern
        ctx.fillRect(0, 0, el.width, el.height)
      }
      ctx.fillStyle = gradient
      const gap = size > 8 ? 2 : 1
      for (let i = 0; i < cells.length; i++) {
        if (cells[i]) ctx.fillRect((i % columns) * size, Math.floor(i / columns) * size, size - gap, size - gap)
      }
    }
    function advance() {
      for (let y = 0; y < rows; y++) {
        const above = (y ? y - 1 : rows - 1) * columns,
          below = ((y + 1) % rows) * columns
        for (let x = 0; x < columns; x++) {
          const left = x ? x - 1 : columns - 1,
            right = (x + 1) % columns,
            row = y * columns
          const n =
            cells[above + left] +
            cells[above + x] +
            cells[above + right] +
            cells[row + left] +
            cells[row + right] +
            cells[below + left] +
            cells[below + x] +
            cells[below + right]
          next[row + x] = Number(n === 3 || (n === 2 && cells[row + x] === 1))
        }
      }
      ;[cells, next] = [next, cells]
      paint()
    }
    function fit() {
      // Scale the existing generation, never re-seed on expand, resize or rotation.
      const scaleToFit = el.dataset.background === "true" ? Math.max : Math.min
      const scale = scaleToFit(field.clientWidth / el.width, field.clientHeight / el.height)
      el.style.width = el.width * scale + "px"
      el.style.height = el.height * scale + "px"
    }
    const resize = new ResizeObserver(fit)
    resize.observe(field)
    step.current = advance
    repaint.current = () => {
      fit()
      paint()
    }

    function cellAt(event: MouseEvent) {
      const rect = el.getBoundingClientRect()
      const x = Math.floor(((event.clientX - rect.left) * columns) / rect.width)
      const y = Math.floor(((event.clientY - rect.top) * rows) / rect.height)
      return x < 0 || y < 0 || x >= columns || y >= rows ? -1 : y * columns + x
    }
    let previous = -1,
      ink = 1
    function draw(e: PointerEvent) {
      const index = cellAt(e)
      if (index < 0 || index === previous) return
      if (previous < 0) ink = 1 - cells[index]
      if (previous >= 0) {
        const x = previous % columns,
          y = Math.floor(previous / columns)
        const dx = (index % columns) - x,
          dy = Math.floor(index / columns) - y
        const steps = Math.max(Math.abs(dx), Math.abs(dy))
        for (let i = 1; i < steps; i++)
          cells[Math.round(y + (dy * i) / steps) * columns + Math.round(x + (dx * i) / steps)] = ink
      }
      cells[index] = ink
      previous = index
      paint()
    }
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return
      previous = -1
      el.setPointerCapture(e.pointerId)
      draw(e)
    }
    function move(e: PointerEvent) {
      if (el.hasPointerCapture(e.pointerId)) draw(e)
    }
    function tapBackground(e: MouseEvent) {
      if (el.dataset.background !== "true" || e.defaultPrevented || window.getSelection()?.toString()) return
      if (!(e.target instanceof HTMLElement) || !e.target.matches("main,main section,main div")) return
      if (e.target.closest("a, button, summary, [role=slider], [contenteditable=true]")) return
      const index = cellAt(e)
      if (index >= 0) {
        cells[index] ^= 1
        paint()
      }
    }
    el.addEventListener("pointerdown", start)
    el.addEventListener("pointermove", move)
    document.addEventListener("click", tapBackground)
    return () => {
      resize.disconnect()
      el.removeEventListener("pointerdown", start)
      el.removeEventListener("pointermove", move)
      document.removeEventListener("click", tapBackground)
    }
  }, [embedded, pattern, reset, size, step])
  useEffect(() => repaint.current(), [background, embedded, pattern, reset, size, step])
  useEffect(() => {
    if (!speed) return
    const timer = setInterval(() => {
      if (!document.hidden) step.current()
    }, 1000 / speed)
    return () => clearInterval(timer)
  }, [speed, step])
  return <canvas aria-label="Game of Life board" ref={canvas} data-background={background} />
}
