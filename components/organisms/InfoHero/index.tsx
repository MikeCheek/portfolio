import {useEffect, useState} from "react"
import Icon from "@atoms/Icon"
import Link from "next/link"
import {projectsList, P_FULLCATEGORY} from "@utilities/info"
import styles from "./index.module.scss"
const categories = Object.entries(P_FULLCATEGORY)
  .map(([id, name]) => ({id, name, count: projectsList.filter((p) => [p.category].flat().includes(id)).length}))
  .sort((a, b) => b.count - a.count)
const stack = Array.from(new Set(projectsList.flatMap((p) => p.technologies ?? [])))
  .map((name) => ({name, projects: projectsList.filter((p) => p.technologies?.includes(name))}))
  .sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name, "en"))
const total = projectsList.length
const aiCount = projectsList.filter((p) =>
  [p.category].flat().some((c) => ["AI", "LLM", "CV", "NLP"].includes(c))
).length
const metrics = [
  [total, "Projects"],
  [aiCount, "AI, vision & language"],
  [stack.length, "Technologies"],
  [projectsList.filter((p) => p.github).length, "GitHub links"],
]
const repo = "https://github.com/MikeCheek/portfolio"
export default function InfoHero() {
  const [all, setAll] = useState(false)
  const [data, setData] = useState<[string, number][]>()
  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    fetch("https://api.github.com/repos/MikeCheek/portfolio/languages", {signal: controller.signal})
      .then(async (r) => {
        if (!r.ok) throw new Error()
        const entries = Object.entries<number>(await r.json()).filter(([, n]) => typeof n === "number" && n > 0)
        const total = entries.reduce((sum, [, n]) => sum + n, 0)
        if (active) setData(entries.sort((a, b) => b[1] - a[1]).map(([name, n]) => [name, (n / total) * 100]))
      })
      .catch(() => {
        if (active) setData([])
      })
      .finally(() => clearTimeout(timer))
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [])
  return (
    <section className={"shell " + styles.stats}>
      <h1>Portfolio stats</h1>
      <dl className={styles.metrics}>
        {metrics.map(([value, name]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.columns}>
        <section>
          <h2>Projects by field</h2>
          <p>Projects can span several fields. Select a field to browse its projects.</p>
          {categories.map(({name, id, count}) => (
            <Link className={styles.row} key={id} href={{pathname: "/projects", query: {category: id}}}>
              <span>
                {name} <Icon name="upRight" size={14} />
              </span>
              <strong>{count}</strong>
              <meter min={0} max={total} value={count} aria-label={name} />
            </Link>
          ))}
        </section>
        <section>
          <h2>Most used technologies</h2>
          <p>Expand a technology to see the projects that use it.</p>
          {stack.slice(0, all ? stack.length : 6).map(({name, projects}) => (
            <details key={name}>
              <summary className={styles.row}>
                <span>
                  {name} <Icon name="down" size={14} />
                </span>
                <strong>{projects.length}</strong>
                <meter min={0} max={total} value={projects.length} aria-label={name} />
              </summary>
              {projects.map((p) => (
                <Link key={p.id} href={"/project/" + p.id} className="textLink">
                  {p.title} <Icon name="right" size={14} />
                </Link>
              ))}
            </details>
          ))}
          <button className="textLink" onClick={() => setAll(!all)} aria-expanded={all}>
            {all ? "Show top six" : "Show all " + stack.length + " technologies"}
          </button>
        </section>
      </div>
      <section className={styles.languages}>
        <h2>Behind this website</h2>
        <p>Share of source code by file size in the portfolio repository, reported by GitHub.</p>
        {!data ? (
          <p role="status">Loading languages…</p>
        ) : data.length ? (
          <>
            <div className={styles.split} aria-hidden="true">
              {data.map(([name, value], i) => (
                <span key={name} style={{width: value + "%", background: colors[i % colors.length]}} />
              ))}
            </div>
            <ul>
              {data.map(([name, value], i) => (
                <li key={name}>
                  <i style={{background: colors[i % colors.length]}} />
                  {name} <strong>{value < 0.1 ? "<0.1" : value.toFixed(1)}%</strong>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p role="status">GitHub language data is unavailable right now.</p>
        )}
        <a className="textLink" href={repo}>
          View the repository <Icon name="upRight" />
        </a>
      </section>
    </section>
  )
}
const colors = ["#ffac30", "#b589ff", "#70d7cf", "#fa86ad", "#65a4ff", "#e8e4ed"]
