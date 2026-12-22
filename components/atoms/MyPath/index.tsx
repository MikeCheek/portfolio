import * as React from "react"
import styles from "./index.module.scss"

export default function MyPath(): React.JSX.Element {
  const events = [
    {
      title: "AI Engineer, Reply – Concept Engineering",
      date: "2026 – Present",
      description: "Turin, Italy",
    },
    {
      title: "MSc in Artificial Intelligence and Data Analytics",
      date: "2023 – 2025",
      description: "Politecnico di Torino · Turin, Italy",
      thesis: {
        title: "Leveraging AI for the Analysis of Historical Monuments and the Processing of Cultural Heritage Data.",
        url: "https://webthesis.biblio.polito.it/37726/",
      },
      article: {
        title: "Semantic Segmentation of Heritage Point Cloud",
        url: "/Semantic_Segmentation_of_Heritage_Point_Cloud.pdf",
      },
      subEvents: [
        {
          title: "Machine Learning Engineer Intern, A-BIME",
          date: "2025 (6 months)",
          description: "Paris, France",
        },
        {
          title: "Erasmus in Data & AI, ESILV",
          date: "2024 – 2025",
          description: "Paris, France",
        },
      ],
    },
    {
      title: "BSc in Computer Engineering",
      date: "2019 – 2023",
      description: "Politecnico di Torino · Turin, Italy",
      subEvents: [
        {
          title: "Backend Development, VLC2",
          date: "2022 (3 months)",
          description: "Turin, Italy",
        },
      ],
    },
    {
      title: "Born in Catania, Sicily",
      date: "2000",
    },
  ]
  return (
    <section className={styles.container} aria-label="Timeline">
      <ol className={styles.timeline}>
        {events.map((ev, idx) => (
          <li key={idx} className={styles.item}>
            <span className={styles.marker} aria-hidden="true" />
            <div className={styles.card}>
              <header className={styles.cardHeader}>
                <h3 className={styles.title}>{ev.title}</h3>
                <time className={styles.date}>{ev.date}</time>
              </header>
              {ev.description && <p className={styles.description}>{ev.description}</p>}
              {/* Render Thesis if it exists */}
              {ev.thesis && (
                <div className={styles.thesis}>
                  <strong>Master’s thesis</strong>{" "}
                  <a href={ev.thesis.url} target="_blank" rel="noopener noreferrer" className={"link"}>
                    {ev.thesis.title}
                  </a>
                </div>
              )}
              {/* Render Article if it exists */}
              {ev.article && (
                <div className={styles.thesis}>
                  <strong>Paper (PDF)</strong>{" "}
                  <a href={ev.article.url} target="_blank" rel="noopener noreferrer" className={"link"}>
                    {ev.article.title}
                  </a>
                </div>
              )}
              {/* Render hierarchical sub-events if they exist */}
              {ev.subEvents && ev.subEvents.length > 0 && (
                <div className={styles.subEvents}>
                  {ev.subEvents.map((sub, subIdx) => (
                    <div key={subIdx} className={styles.subEvent}>
                      <header className={styles.subHeader}>
                        <h4 className={styles.subTitle}>{sub.title}</h4>
                        <time className={styles.subDate}>{sub.date}</time>
                      </header>
                      {sub.description && <p className={styles.subDescription}>{sub.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
