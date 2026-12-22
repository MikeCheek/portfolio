import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import Background from "@molecules/Background"

export default function GameOfLife() {
  return (
    <Layout>
      <SEO
        title="Game of Life | Michele Pulvirenti"
        pathname="/life"
        description="Explore Conway’s Game of Life by editing cells, changing speed and loading patterns."
      />
      <Background />
    </Layout>
  )
}
