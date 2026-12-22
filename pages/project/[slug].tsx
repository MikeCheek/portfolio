import {projectsList} from "@utilities/info"
import embeddings from "@utilities/projects-with-embeddings.json"
import SEO from "@atoms/Seo"
import Project from "@molecules/Project"
import Layout from "@organisms/Layout"
import type {Project as Work} from "@utilities/info.types"

export default function Detail({project, related}: {project: Work; related: Work[]}) {
  const preview = Array.isArray(project.image) ? project.image[0] : project.image
  return (
    <Layout>
      <SEO
        title={project.title + " | Michele Pulvirenti"}
        description={project.summary}
        image={preview.src}
        pathname={"/project/" + project.id}
      />
      <Project key={project.id} project={project} related={related} fullpage />
    </Layout>
  )
}

export function getStaticPaths() {
  return {paths: projectsList.map(({id}) => ({params: {slug: id}})), fallback: false}
}

export function getStaticProps({params: {slug}}: {params: {slug: string}}) {
  const project = projectsList.find((item) => item.id === slug)
  if (!project) return {notFound: true}
  // MiniLM vectors are normalized. Rank once at build time instead of
  // sending the complete embedding index and a worker to every visitor.
  const current = embeddings.find((item) => item.id === slug)
  const scores = new Map(
    embeddings.map((item) => [item.id, current?.embedding.reduce((sum, n, i) => sum + n * item.embedding[i], 0) ?? 0])
  )
  const related = projectsList
    .filter((item) => item.id !== slug)
    .sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0))
    .slice(0, 3)
  return {props: {project, related}}
}
