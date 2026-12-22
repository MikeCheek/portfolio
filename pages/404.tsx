import Link from "next/link"
import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"

export default function NotFound() {
  return (
    <Layout>
      <SEO title="Page not found | Michele Pulvirenti" pathname="/404" />
      <div className="prose">
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p>
          This link may be outdated. Explore the projects or return to the{" "}
          <Link className="link" href="/">
            homepage
          </Link>
          .
        </p>
        <Link className="primary" href="/projects">
          All projects
        </Link>
      </div>
    </Layout>
  )
}
