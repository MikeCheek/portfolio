import Link from "next/link"
import Image from "next/image"
import dynamic from "next/dynamic"
import {useEffect, useRef, useState} from "react"
import Icon from "@atoms/Icon"
import styles from "./index.module.scss"

export type Destination = {id: string; title: string; summary: string; related: string[]}
const Flight = dynamic(() => import("./Flight"), {ssr: false, loading: () => <p role="status">Preparing flight…</p>})
export function color(index: number) {
  return ["#bb87ff", "#ffac30", "#8ad9f8", "#ffa5ce", "#93a2ff", "#ffe4a0"][index % 6]
}
function position(index: number, cols: number, count: number) {
  const row = Math.floor(index / cols)
  const column = index % cols
  return {
    x: ((column + 0.5 + 0.065 * Math.sin(row * 7 + column)) * 100) / cols,
    y: ((row + 0.44 + 0.105 * Math.sin(column * 4 + row * 2)) * 100) / Math.ceil(count / cols),
  }
}

export default function ProjectGalaxy({projects}: {projects: Destination[]}) {
  const [selected, setSelected] = useState(projects.findIndex((p) => p.id === "segmentationpointcloud"))
  const [view, setView] = useState<"checking" | "3d" | "2d">("checking")
  const [supported, setSupported] = useState<boolean>()
  const [cols, setCols] = useState(6)
  const panel = useRef<HTMLDivElement>(null)
  const launch = useRef<HTMLButtonElement>(null)
  const current = projects[selected]
  const flying = view === "3d"
  const points = projects.map((_, i) => position(i, cols, projects.length))
  const origin = points[selected]
  const neighbors = current.related.map((id) => projects.findIndex((p) => p.id === id))

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      setCols(w < 321 ? 2 : w < 580 ? 3 : w < 930 ? 4 : 6)
    })
    observer.observe(panel.current!)
    const gl = document.createElement("canvas").getContext("webgl2")
    setSupported(Boolean(gl))
    setView(gl ? "3d" : "2d")
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
    return () => observer.disconnect()
  }, [])
  function exit() {
    setView("2d")
    requestAnimationFrame(() => launch.current?.focus({preventScroll: true}))
  }

  return (
    <section
      className={"shell " + styles.galaxy}
      onKeyDown={(e) => {
        if (flying && e.key === "Escape") exit()
      }}
    >
      <div className={styles.heading}>
        <h1>Project Galaxy</h1>
        <Link href="/projects" className="textLink">
          All projects <Icon name="right" />
        </Link>
      </div>
      <div className={styles.toolbar}>
        <select aria-label="Select destination" value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
          {projects.map((p, i) => (
            <option value={i} key={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        {flying ? (
          <button className="primary" onClick={exit}>
            View 2D map
          </button>
        ) : (
          supported && (
            <button ref={launch} className="primary" onClick={() => setView("3d")}>
              Explore in 3D <Icon name="right" />
            </button>
          )
        )}
      </div>
      <div ref={panel} className={styles.space}>
        {view === "checking" ? (
          <div className={styles.loading} role="status">
            Preparing galaxy…
          </div>
        ) : flying ? (
          <Flight
            projects={projects}
            selected={selected}
            choose={setSelected}
            onFailure={() => {
              setSupported(false)
              setView("2d")
            }}
          />
        ) : (
          <div className={styles.map} style={{height: Math.max(470, Math.ceil(projects.length / cols) * 107)}}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {neighbors.map((i) => (
                <path
                  key={i}
                  d={`M${origin.x} ${origin.y} Q${(origin.x + points[i].x) / 2 + (points[i].y - origin.y) * 0.15} ${
                    (origin.y + points[i].y) / 2 - (points[i].x - origin.x) * 0.15
                  } ${points[i].x} ${points[i].y}`}
                  fill="none"
                  stroke="#ffc675"
                  strokeOpacity=".7"
                  strokeDasharray="4 5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {projects.map((p, i) => (
              <button
                key={p.id}
                style={{left: points[i].x + "%", top: points[i].y + "%", width: 94 / cols + "%"}}
                aria-pressed={i === selected}
                data-related={neighbors.includes(i)}
                onClick={() => setSelected(i)}
              >
                <i style={{color: color(i)}}>
                  <Image src={`/galaxy-icons/${p.id}.svg`} alt="" width={32} height={32} unoptimized />
                </i>
                <span>{p.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {view === "2d" && (
        <p className={styles.hint}>
          {supported === false ? "3D flight needs WebGL 2. " : ""}Select a planet to highlight the three most similar
          project descriptions.
        </p>
      )}
      <div className={styles.details}>
        <div aria-live="polite">
          <h2>
            <Link href={"/project/" + current.id}>
              {current.title} <Icon name="upRight" size={22} />
            </Link>
          </h2>
          <p>{current.summary}</p>
          <Link className="textLink" href={"/project/" + current.id}>
            Open project <Icon name="right" />
          </Link>
        </div>
        <div>
          <h3>Related destinations</h3>
          {neighbors.map((i) => (
            <button
              key={i}
              onClick={() => {
                setSelected(i)
                panel.current?.scrollIntoView({block: "start"})
              }}
            >
              {projects[i].title} <Icon name="right" size={15} />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
