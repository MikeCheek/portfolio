import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import ProjectGalaxy, {type Destination} from "@organisms/ProjectGalaxy"
import vectors from "@utilities/projects-with-embeddings.json"
import work from "@utilities/projects.json"

export function getStaticProps() {
  // Find neighbors using the whole normalized MiniLM vector. Only ship the IDs.
  const projects = work.map(({id, title, summary}) => {
    const current = vectors.find((p) => p.id === id)!
    const related = vectors
      .filter((p) => p.id !== id)
      .map((p) => ({
        id: p.id,
        score: p.embedding.reduce((sum, n, i) => sum + n * current.embedding[i], 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((p) => p.id)
    return {id, title, summary, related}
  })
  return {props: {projects}}
}

export default function GalaxyPage({projects}: {projects: Destination[]}) {
  return (
    <Layout>
      <SEO
        title="Project Galaxy | Michele Pulvirenti"
        pathname="/projectgalaxy"
        description="Explore related projects on a star map or pilot a ship through the 3D galaxy."
      />
      <ProjectGalaxy projects={projects} />
    </Layout>
  )
}
