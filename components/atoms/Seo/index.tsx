import Head from "next/head"
import config from "../../../properties"
import {SEOProps} from "./index.types"

export default function SEO({
  description = config.description,
  title,
  pathname = "/",
  image = "/project-visuals/heritage.webp",
  googleSiteVerification,
  bingSiteVerification,
}: SEOProps) {
  const canonical = new URL(pathname, config.siteUrl).href
  const preview = new URL(image, config.siteUrl).href
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: config.author.name,
    jobTitle: "AI Engineer",
    url: config.siteUrl,
    sameAs: ["https://www.linkedin.com/in/michele-pulvirenti/", "https://github.com/MikeCheek"],
  }
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={config.author.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={preview} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={preview} />
      {googleSiteVerification && <meta name="google-site-verification" content={googleSiteVerification} />}
      {bingSiteVerification && <meta name="msvalidate.01" content={bingSiteVerification} />}
      {pathname === "/" && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(person)}} />
      )}
      {pathname === "/404" && <meta name="robots" content="noindex" />}
    </Head>
  )
}
