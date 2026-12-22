import {useEffect, useRef, useState} from "react"
import Link from "next/link"
import Image from "next/image"
import dynamic from "next/dynamic"
import Icon from "@atoms/Icon"
import type {Project} from "@utilities/info.types"
import {ProjectGrid} from "@organisms/ProjectsImproved"
import styles from "./index.module.scss"

const Readme = dynamic(() => import("@atoms/ReadmeViewer"), {
  loading: () => <p role="status">Loading documentation…</p>,
})

function RepositoryReadme({repo}: {repo: string}) {
  const [manualOpen, setManualOpen] = useState<boolean>()
  const [started, setStarted] = useState(false)
  const [content, setContent] = useState<string>()
  const open = manualOpen ?? Boolean(content)
  const [attempt, setAttempt] = useState(0)
  const raw = repo.replace(/\/$/, "").replace("github.com", "raw.githubusercontent.com") + "/HEAD/"

  useEffect(() => {
    const timer = window.setTimeout(() => setStarted(true), 700)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!started) return
    const controller = new AbortController()
    let active = true
    const timer = window.setTimeout(() => controller.abort(), 8000)
    async function load() {
      const options = {signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer"} as const
      try {
        let response = await fetch(raw + "README.md", options)
        if (response.status === 404) {
          const slug = new URL(repo).pathname.replace(/\/$/, "")
          response = await fetch("https://api.github.com/repos" + slug + "/readme", {
            ...options,
            headers: {Accept: "application/vnd.github.raw+json"},
          })
        }
        const markdown = response.ok ? await response.text() : ""
        if (active) setContent(markdown.trim() ? markdown : "")
      } catch {
        if (active) setContent("")
      } finally {
        window.clearTimeout(timer)
      }
    }
    void load()
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [started, raw, repo, attempt])

  return (
    <details className={styles.readme} open={open}>
      <summary
        onClick={(event) => {
          event.preventDefault()
          setManualOpen(!open)
          setStarted(true)
        }}
      >
        Repository README
        {content && <small>{Math.ceil(content.trim().split(/\s+/).length / 220)} min read</small>}
      </summary>
      {open &&
        (content === undefined ? (
          <p role="status">Loading documentation…</p>
        ) : content ? (
          <Readme repoUrl={repo} raw={raw} content={content} />
        ) : (
          <p role="status">
            Preview unavailable.{" "}
            <button
              className="link"
              onClick={() => {
                setContent(undefined)
                setAttempt((n) => n + 1)
              }}
            >
              Retry
            </button>{" "}
            or{" "}
            <a className="link" href={repo + "#readme"}>
              open on GitHub
            </a>
            .
          </p>
        ))}
    </details>
  )
}

function Gallery({project}: {project: Project}) {
  const images = [project.image].flat()
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const src = images[index]
  const alt = project.captions?.[index] ?? project.title + " preview"
  function move(delta: number) {
    setIndex((i) => (i + delta + images.length) % images.length)
  }
  const controls = images.length > 1 && (
    <div className={styles.controls}>
      <button aria-label="Previous image" onClick={() => move(-1)}>
        <Icon name="left" />
      </button>
      <span aria-live="polite">
        {index + 1} / {images.length}
      </span>
      <button aria-label="Next image" onClick={() => move(1)}>
        <Icon name="right" />
      </button>
    </div>
  )
  if (project.video)
    return (
      <video
        className={styles.video}
        controls
        playsInline
        muted
        preload="none"
        poster={src.src}
        src={project.video}
        aria-label={project.title + " demo"}
      />
    )
  return (
    <figure>
      <button className={styles.media} aria-label={"Enlarge " + alt} onClick={() => dialog.current?.showModal()}>
        <Image priority src={src} alt={alt} sizes="(max-width: 860px) 90vw, 660px" fill />
        <span>
          <Icon name="expand" />
        </span>
      </button>
      {project.captions?.[index] && <figcaption className={styles.caption}>{alt}</figcaption>}
      {controls}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={project.title + " gallery"}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1)
          if (e.key === "ArrowRight") move(1)
        }}
      >
        <button className={styles.close} aria-label="Close preview" onClick={() => dialog.current?.close()}>
          <Icon name="close" />
        </button>
        <Image alt={alt} src={src} sizes="95vw" />
        {controls}
      </dialog>
    </figure>
  )
}

export default function ProjectDetails({
  project,
  related = [],
  fullpage = false,
}: {
  project: Project
  related?: Project[]
  fullpage?: boolean
}) {
  if (!fullpage) return <ProjectGrid projects={[project]} />
  return (
    <article className={"shell " + styles.page}>
      <Link href="/projects" className="textLink">
        <Icon name="left" />
        All projects
      </Link>
      <header className={styles.title}>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
      </header>
      <div className={styles.body}>
        <Gallery project={project} />
        <div className={styles.overview}>
          <div dangerouslySetInnerHTML={{__html: project.description}} />
          <div className={styles.links}>
            {project.github && (
              <a href={project.github} className="primary" target="_blank" rel="noopener noreferrer">
                View on GitHub <Icon name="upRight" />
              </a>
            )}
            {project.href && (
              <a className="textLink" href={project.href} target="_blank" rel="noopener noreferrer">
                {project.hrefText ?? "Visit website"} <Icon name="upRight" />
              </a>
            )}
            {project.id === "segmentationpointcloud" && (
              <a className="textLink" href="/Semantic_Segmentation_of_Heritage_Point_Cloud.pdf">
                Read paper (PDF) <Icon name="upRight" />
              </a>
            )}
            {project.id === "local-ai-lab" && (
              <Link className="textLink" href="/project/rag-webapp">
                Explore Reading Room <Icon name="right" />
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className={styles.tags}>
        {Array.from(new Set([...(project.technologies ?? []), ...(project.tools ?? [])])).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {project.github && <RepositoryReadme key={project.github} repo={project.github} />}
      {related.length > 0 && (
        <section className={styles.related}>
          <h2>Related projects</h2>
          <p>Matched by comparing project descriptions with MiniLM.</p>
          <ProjectGrid projects={related} />
        </section>
      )}
    </article>
  )
}
