import Hero from "@organisms/Hero"
import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"

export default function Home() {
  return (
    <Layout>
      <SEO
        title="Michele Pulvirenti | AI Engineer"
        pathname="/"
        googleSiteVerification="I4IPeMDb8LK64z0WfFe8k8Ep4XWwHih824Fu6F8fy64"
        bingSiteVerification="40DAF13A693A13CA237525B8B8F584D1"
      />
      <Hero />
    </Layout>
  )
}
