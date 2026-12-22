import {Component, useEffect, useRef, useState, type PointerEvent, type ReactNode} from "react"
import {Canvas, useThree} from "@react-three/fiber"
import {Group, Vector3} from "three"
import {type Destination, color} from "./index"
import PlayerShip from "./PlayerShip"
import ChaseCamera from "./ChaseCamera"
import ProjectNode from "./ProjectNode"
import Starfield from "./Starfield"
import Crosshair from "./Crosshair"
import styles from "./index.module.scss"

type Props = {
  projects: Destination[]
  selected: number
  choose: (i: number) => void
  onFailure: () => void
}
class FlightBoundary extends Component<{children: ReactNode; onFailure: () => void}> {
  state = {failed: false}
  static getDerivedStateFromError() {
    return {failed: true}
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
const buttons = [
  ["KeyW", "↑"],
  ["KeyA", "←"],
  ["KeyS", "↓"],
  ["KeyD", "→"],
  ["Space", "Thrust"],
  ["KeyX", "Brake"],
]
const flightKeys = new Set([...buttons.map(([code]) => code), "ShiftLeft", "ShiftRight", "KeyQ", "KeyE"])

function ContextGuard({onFailure}: {onFailure: () => void}) {
  const element = useThree((state) => state.gl.domElement)
  useEffect(() => {
    element.addEventListener("webglcontextlost", onFailure)
    return () => element.removeEventListener("webglcontextlost", onFailure)
  }, [element, onFailure])
  return null
}

export default function Flight({projects, selected, choose, onFailure}: Props) {
  const ship = useRef<Group>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const keys = useRef(new Set<string>())
  const touch = useRef({x: 0, y: 0, throttle: 0})
  const touchStart = useRef({steerX: 0, steerY: 0, thrustY: 0})
  const [touchVisual, setTouchVisual] = useState({x: 0, y: 0, throttle: 0})
  const [mode, setMode] = useState<"pilot" | "landing" | "landed">("pilot")
  const priorSelected = useRef(selected)
  const [hover, setHover] = useState("")
  const [positions] = useState(() =>
    projects.map((_, i) => {
      const column = i === 2 ? 4 : i === 4 ? 2 : i % 6
      return new Vector3((column - 2.5) * 16, (1 - Math.floor(i / 6)) * 14, -49 - 12 * Math.sin(i * 2))
    })
  )
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    viewport.current?.focus({preventScroll: true})
    const clear = () => {
      keys.current.clear()
      touch.current = {x: 0, y: 0, throttle: 0}
      setTouchVisual({x: 0, y: 0, throttle: 0})
    }
    window.addEventListener("blur", clear)
    return () => window.removeEventListener("blur", clear)
  }, [])
  useEffect(() => {
    if (selected === priorSelected.current) return
    priorSelected.current = selected
    setMode("landing")
    keys.current.clear()
  }, [selected])
  function press(code: string) {
    setMode("pilot")
    keys.current.add(code)
  }
  function fly(i: number) {
    choose(i)
    setMode("landing")
    keys.current.clear()
    touch.current = {x: 0, y: 0, throttle: 0}
    setTouchVisual({x: 0, y: 0, throttle: 0})
  }
  function steer(e: PointerEvent<HTMLDivElement>) {
    const x = Math.max(-1, Math.min(1, (e.clientX - touchStart.current.steerX) / 55))
    const y = Math.max(-1, Math.min(1, (touchStart.current.steerY - e.clientY) / 55))
    touch.current.x = x
    touch.current.y = y
    setTouchVisual((value) => ({...value, x, y}))
  }
  function throttle(e: PointerEvent<HTMLDivElement>) {
    const value = Math.max(0.2, Math.min(1, 0.4 + (touchStart.current.thrustY - e.clientY) / 70))
    touch.current.throttle = value
    setTouchVisual((current) => ({...current, throttle: value}))
  }
  return (
    <FlightBoundary onFailure={onFailure}>
      <div
        ref={viewport}
        className={styles.flight}
        tabIndex={0}
        role="group"
        aria-label="Flight controls"
        onPointerDown={() => viewport.current?.focus({preventScroll: true})}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.altKey || e.metaKey || !flightKeys.has(e.code)) return
          e.preventDefault()
          if (!e.repeat) press(e.code)
        }}
        onKeyUp={(e) => keys.current.delete(e.code)}
        onBlur={() => keys.current.clear()}
      >
        <Crosshair />
        <Canvas dpr={[1, 1.5]} camera={{position: [0, 4, 12], far: 1500, fov: 66}}>
          <ContextGuard onFailure={onFailure} />
          <PlayerShip
            key={offset}
            shipRef={ship}
            keys={keys}
            touch={touch}
            targetPlanet={mode === "pilot" ? null : positions[selected]}
            landed={mode === "landed"}
            onLand={() => setMode("landed")}
          />
          <ChaseCamera ship={ship} />
          <ambientLight intensity={1.2} />
          <directionalLight position={[-6, 9, 5]} intensity={3} />
          {projects.map((p, i) => (
            <ProjectNode
              key={p.id}
              id={p.id}
              title={p.title}
              color={color(i)}
              position={positions[i]}
              selected={selected === i}
              onSelect={() => fly(i)}
              hover={setHover}
            />
          ))}
          <Starfield />
        </Canvas>
        <div className={styles.status} role="status">
          {hover ||
            (mode === "pilot"
              ? "Free flight"
              : (mode === "landed" ? "Arrived at " : "Flying to ") + projects[selected].title)}
        </div>
        <div className={styles.touchControls} aria-label="Touch flight controls">
          <div
            className={styles.touchPad}
            aria-label="Steer: press and drag"
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              touchStart.current.steerX = e.clientX
              touchStart.current.steerY = e.clientY
              setMode("pilot")
              steer(e)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e)
            }}
            onLostPointerCapture={() => {
              touch.current.x = 0
              touch.current.y = 0
              setTouchVisual((value) => ({...value, x: 0, y: 0}))
            }}
          >
            <span
              className={styles.touchKnob}
              style={{transform: `translate(${touchVisual.x * 32}px, ${-touchVisual.y * 32}px)`}}
            />
            <span className={styles.touchLabel}>Steer</span>
          </div>
          <div
            className={styles.touchPad}
            aria-label="Accelerate: press and drag up"
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              touchStart.current.thrustY = e.clientY
              setMode("pilot")
              throttle(e)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) throttle(e)
            }}
            onLostPointerCapture={() => {
              touch.current.throttle = 0
              setTouchVisual((value) => ({...value, throttle: 0}))
            }}
          >
            <span className={styles.touchKnob} style={{transform: `translateY(${-touchVisual.throttle * 32}px)`}} />
            <span className={styles.touchLabel}>Thrust</span>
          </div>
        </div>
      </div>
      <div className={styles.flightControls}>
        {buttons.map(([code, label]) => (
          <button
            className={styles.keyboardControl}
            key={code}
            aria-label={
              ({KeyW: "Up", KeyS: "Down", KeyA: "Left", KeyD: "Right"} as Record<string, string>)[code] ?? label
            }
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              press(code)
            }}
            onLostPointerCapture={() => keys.current.delete(code)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") press(code)
            }}
            onKeyUp={() => keys.current.delete(code)}
            onBlur={() => keys.current.delete(code)}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => {
            keys.current.clear()
            touch.current = {x: 0, y: 0, throttle: 0}
            setTouchVisual({x: 0, y: 0, throttle: 0})
            setOffset((n) => n + 1)
            setMode("pilot")
            setHover("")
            viewport.current?.focus({preventScroll: true})
          }}
        >
          Reset
        </button>
        {mode === "pilot" ? (
          <button onClick={() => fly(selected)}>Fly to selection</button>
        ) : (
          <button
            onClick={() => {
              setMode("pilot")
              viewport.current?.focus({preventScroll: true})
            }}
          >
            {mode === "landed" ? "Take off" : "Cancel flight"}
          </button>
        )}
      </div>
      <p className={styles.hint}>
        On touch screens, drag Steer to turn and hold Thrust, dragging up for more speed. With a keyboard, use WASD to
        steer, Shift or Space to accelerate, X to brake and Esc for the map.
      </p>
    </FlightBoundary>
  )
}
