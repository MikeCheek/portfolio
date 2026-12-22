import Icon from "@atoms/Icon"
import ProjectShowcase from "@molecules/ProjectShowcase"
import Github from "@assets/github.svg"
import Linkedin from "@assets/linkedin.svg"
import {email, github, linkedin} from "@utilities/info"
import styles from "./index.module.scss"

export default function BigHeading() {
  return (
    <section className={styles.hero} aria-labelledby="name">
      <div className={"shell " + styles.inner}>
        <div className={styles.intro}>
          <div className={styles.meta}>
            <span className="eyebrow">AI Engineer</span>
            <span>
              <Icon name="pin" size={16} />
              Turin, Italy
            </span>
          </div>
          <h1 id="name">
            Michele
            <br />
            Pulvirenti<span>.</span>
          </h1>
          <p>I build computer vision systems for edge devices and AI agents that run locally.</p>
          <div className={styles.actions}>
            <a href="#projects" className="primary">
              View projects <Icon name="down" />
            </a>
            <div className={styles.social}>
              <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
                <Github width={22} height={22} aria-hidden="true" />
              </a>
              <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
                <Linkedin width={21} height={21} aria-hidden="true" />
              </a>
              <a href={"mailto:" + email} aria-label="Email Michele" title="Email Michele">
                <Icon name="mail" size={23} />
              </a>
            </div>
          </div>
        </div>
        <ProjectShowcase />
      </div>
    </section>
  )
}
