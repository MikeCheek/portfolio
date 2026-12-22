import Link from "next/link"
import {projectsList} from "@utilities/info"
import styles from "./index.module.scss"

const skills = Array.from(new Set(projectsList.flatMap((p) => p.technologies ?? []))).sort(
  (a, b) =>
    projectsList.filter((p) => p.technologies?.includes(b)).length -
      projectsList.filter((p) => p.technologies?.includes(a)).length || a.localeCompare(b)
)
export default function Skills() {
  return (
    <section className={styles.skills} id="skills">
      <h3>Technologies</h3>
      <div>
        {skills.slice(0, 12).map((skill) => (
          <Link key={skill} href={{pathname: "/projects", query: {q: skill}}}>
            {skill}
          </Link>
        ))}
      </div>
      <details>
        <summary>More technologies</summary>
        <div>
          {skills.slice(12).map((skill) => (
            <Link key={skill} href={{pathname: "/projects", query: {q: skill}}}>
              {skill}
            </Link>
          ))}
        </div>
      </details>
    </section>
  )
}
