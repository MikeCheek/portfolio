import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import InfoHero from "@organisms/InfoHero"

export default function Info() {
  return (
    <Layout>
      <SEO
        title="Portfolio stats | Michele Pulvirenti"
        description="Explore projects by specialty and technology, and see how this portfolio was built."
        pathname="/info"
      />
      <InfoHero />
    </Layout>
  )
}
