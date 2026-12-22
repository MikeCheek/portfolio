import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import ArtCategories from "@molecules/ArtCategories"

export default function Art({num}: {num: number}) {
  return (
    <Layout>
      <SEO
        title="Art gallery | Michele Pulvirenti"
        description="Browse my pencil and charcoal drawings, paintings, digital illustrations and manga sketches."
        pathname="/art"
      />
      <ArtCategories randNum={num} />
    </Layout>
  )
}

export function getServerSideProps() {
  return {props: {num: Math.random()}}
}
