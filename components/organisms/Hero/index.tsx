import Link from "next/link"
import BigHeading from "@organisms/BigHeading"
import MyPath from "@atoms/MyPath"
import Icon from "@atoms/Icon"
import Skills from "@molecules/Skills"
import {ProjectGrid} from "@organisms/ProjectsImproved"
import {projectsList} from "@utilities/info"
import styles from "./index.module.scss"

export default function Hero() {
  return (
    <>
      <BigHeading />
      <div className="shell">
        <section id="projects" className={styles.block}>
          <div className={styles.title}>
            <h2>Selected projects</h2>
            <Link href="/projects" className="textLink">
              View all projects <Icon name="right" />
            </Link>
          </div>
          <ProjectGrid projects={projectsList.filter((p) => p.featured)} />
        </section>

        <section id="about" className={styles.block}>
          <div className={styles.bio}>
            <h2>About me</h2>
            <div>
              <p>
                I’m an AI engineer at Reply – Concept Engineering in Turin. I’m especially interested in computer vision
                and agentic AI, and in building systems that can understand the world and act on useful information.
              </p>
              <p>
                I also care about the environment and sustainability. I want to help make AI greener by finding ways to
                use less energy and computing power without losing what makes it useful.
              </p>
              <p>
                Outside work, I train in artistic gymnastics and calisthenics, and I draw and paint.{" "}
                <Link className="link" href="/art">
                  Visit my art gallery
                </Link>
              </p>
            </div>
          </div>
          <Skills />
        </section>
        <section id="mypath" className={styles.block}>
          <h2>Experience &amp; education</h2>
          <MyPath />
        </section>
        <section className={styles.block}>
          <h2>Experiments</h2>
          <div className={styles.experiments}>
            <Link href="/life">
              Conway’s Game of Life <Icon name="upRight" />
            </Link>
            <Link href="/projectgalaxy" prefetch={false}>
              Project Galaxy <Icon name="upRight" />
            </Link>
            <Link href="/info">
              Portfolio stats <Icon name="upRight" />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
