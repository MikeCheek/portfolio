import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import dynamic from "next/dynamic"
import styles from "./index.module.scss"

const Mermaid = dynamic(() => import("./mermaid"), {ssr: false})

export default function ReadmeViewer({repoUrl: repo, raw, content}: {repoUrl: string; raw: string; content: string}) {
  return (
    <section className={styles.readmeContainer}>
      <div className={styles.topBar}>
        <a className={styles.fileName} href={repo + "#readme"} target="_blank" rel="noopener noreferrer">
          README.md on GitHub ↗
        </a>
      </div>
      <div className={styles.markdownWrapper}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          skipHtml
          components={{
            a: ({href, children}) => {
              if (!href) return children
              const base = href.startsWith("#") ? repo : repo + "/blob/HEAD/"
              if (!URL.canParse(href, base)) return children
              const url = new URL(href, base)
              return (
                <a className="link" href={url.href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              )
            },
            img: ({src, alt}) => {
              if (typeof src !== "string" || !src || !URL.canParse(src, raw)) return null
              // Arbitrary remote dimensions in a Markdown document.
              // eslint-disable-next-line @next/next/no-img-element
              return <img src={new URL(src, raw).href} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" />
            },
            code: ({className, children}) =>
              className === "language-mermaid" ? (
                <Mermaid chart={String(children)} />
              ) : (
                <code className={className}>{children}</code>
              ),
            h1: ({children}) => <h2>{children}</h2>,
            h2: ({children}) => <h3>{children}</h3>,
            h3: ({children}) => <h4>{children}</h4>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </section>
  )
}
