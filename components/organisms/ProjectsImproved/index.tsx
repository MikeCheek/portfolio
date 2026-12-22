import Image from "next/image"
import Link from "next/link"
import {useRouter} from "next/router"
import {useEffect, useState} from "react"
import Icon from "@atoms/Icon"
import {P_FULLCATEGORY, projectsList} from "@utilities/info"
import type {Project} from "@utilities/info.types"
import styles from "./index.module.scss"

export function ProjectGrid({projects, list = false}: {projects: Project[]; list?: boolean}) {
  return (
    <div className={list ? styles.list : styles.grid}>
      {projects.map((project) => {
        const src = Array.isArray(project.image) ? project.image[0] : project.image
        return (
          <Link className={styles.card} key={project.id} href={"/project/" + project.id} prefetch={false}>
            {!list && (
              <div className={styles.preview}>
                <Image src={src} fill alt="" sizes="(max-width: 650px) 90vw, (max-width: 960px) 44vw, 390px" />
              </div>
            )}
            <div className={styles.content}>
              <h3>
                {project.title} <Icon name="upRight" size={20} />
              </h3>
              <p>{project.summary}</p>
              <div className={styles.tags}>
                {project.technologies?.slice(0, 3).map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

const categories = ["All", "AI", "CV", "LLM", "NLP", "Web", "Low Level"]
const catalog = projectsList.map((project) => {
  const topics = [project.category].flat()
  const stack = project.technologies ?? []
  const title = [project.title, project.id].join(" ").toLowerCase()
  const text = [
    title,
    ...stack,
    ...(project.tools ?? []),
    ...topics,
    ...topics.map((t) => P_FULLCATEGORY[t]),
    project.summary,
    project.description.replace(/<[^>]*>/g, " "),
  ]
    .join(" ")
    .toLowerCase()
  return {project, topics, stack, title, text}
})

function searchProjects(query: string, category: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const score = (item: (typeof catalog)[number]) =>
    words.reduce((total, word) => {
      if (total < 0) return -1
      if (item.stack.some((t) => t.toLowerCase() === word)) return total + 8
      if (word.length <= 2 && !item.text.split(/[^a-z0-9+]+/).includes(word)) return -1
      if (item.title.includes(word)) return total + 5
      return item.text.includes(word) ? total + 1 : -1
    }, 0)
  return catalog
    .filter((item) => category === "All" || item.topics.includes(category))
    .map((item) => ({project: item.project, rank: score(item)}))
    .filter((item) => item.rank >= 0)
    .sort((a, b) => b.rank - a.rank)
    .map((item) => item.project)
}

export default function Projects() {
  const router = useRouter()
  const query = typeof router.query.q === "string" ? router.query.q : ""
  const [input, setInput] = useState(query)
  const category = categories.find((c) => c === router.query.category) ?? "All"
  const list = router.query.view === "list"
  useEffect(() => setInput(query), [query])
  function filter(q: string, topic: string, isList: boolean) {
    const params = new URLSearchParams()
    if (q) params.set("q", q)
    if (topic !== "All") params.set("category", topic)
    if (isList) params.set("view", "list")
    void router.replace({pathname: "/projects", query: params.toString()}, undefined, {shallow: true, scroll: false})
  }
  const projects = searchProjects(input, category)
  return (
    <section className={"shell " + styles.archive}>
      <Link className="textLink" href="/#projects">
        <Icon name="left" />
        Home
      </Link>
      <h1>All projects</h1>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Icon name="search" size={22} />
          <input
            type="search"
            placeholder="Search projects or technologies"
            aria-label="Search projects or technologies"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              filter(event.target.value, category, list)
            }}
          />
        </label>
        <div className={styles.views} role="group" aria-label="Project layout">
          {(["grid", "list"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-label={mode === "grid" ? "Grid view" : "List view"}
              aria-pressed={mode === "list" ? list : !list}
              onClick={() => filter(input, category, mode === "list")}
            >
              <Icon name={mode} size={20} />
            </button>
          ))}
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Project categories">
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            aria-pressed={cat === category}
            title={P_FULLCATEGORY[cat]}
            onClick={() => filter(input, cat, list)}
          >
            {cat === "CV" ? "Computer vision" : cat}
          </button>
        ))}
      </div>
      <div className={styles.results}>
        <span role="status">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </span>
        {(input || category !== "All") && (
          <button
            type="button"
            onClick={() => {
              setInput("")
              filter("", "All", list)
            }}
          >
            Clear filters <Icon name="close" size={15} />
          </button>
        )}
      </div>
      {projects.length ? (
        <ProjectGrid projects={projects} list={list} />
      ) : (
        <div className={styles.empty}>
          <h2>No matching projects</h2>
          <p>Try a different search or clear the filters.</p>
        </div>
      )}
    </section>
  )
}
