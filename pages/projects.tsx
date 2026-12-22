import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import Projects from "@organisms/ProjectsImproved"

export default function Archive() {
  return (
    <Layout>
      <SEO
        title="Projects | Michele Pulvirenti"
        pathname="/projects"
        description="Browse projects in edge computer vision, local AI, language models, embedded systems and web development."
      />
      <Projects />
    </Layout>
  )
}
