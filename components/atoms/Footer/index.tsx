import Link from "next/link"
import {email, github, linkedin} from "@utilities/info"
import Icon from "@atoms/Icon"
import styles from "./index.module.scss"

export default function Footer() {
  return (
    <footer id="contacts" className={styles.footer}>
      <div className="shell">
        <h2>
          Get in touch<span>.</span>
        </h2>
        <div className={styles.links}>
          <a className={styles.mail} href={"mailto:" + email}>
            Send me an email <Icon name="upRight" />
          </a>
          <div className={styles.row}>
            {Object.entries({
              GitHub: github,
              LinkedIn: linkedin,
              Kaggle: "https://www.kaggle.com/michelepulvirenti",
            }).map(([label, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {label}
                <Icon name="upRight" size={14} />
              </a>
            ))}
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Michele Pulvirenti</span>
          <div className={styles.row}>
            <Link href="/privacy">Privacy</Link>
            <Link href="/cookies">Cookies</Link>
            <a href="#main">
              Back to top <Icon name="up" size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
