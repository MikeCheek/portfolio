import {ArtImage, categories} from "@utilities/artImages"
import ArtGallery from "@molecules/ArtGallery"
import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import Link from "next/link"
import styles from "./index.module.scss"

export default function Gallery({
  title,
  description,
  images,
  pathname,
}: {
  title: string
  description: string
  images: ArtImage[]
  pathname: string
}) {
  return (
    <Layout>
      <SEO
        title={title + " | Michele Pulvirenti"}
        description={description.replace(/<[^>]*>/g, " ")}
        pathname={pathname}
        image={images[0].img}
      />
      <div className={styles.gallery}>
        <Link href="/art" className={styles.back} aria-label="Back to art categories">
          &lt;
        </Link>
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description} dangerouslySetInnerHTML={{__html: description}} />}
        <ArtGallery key={pathname} images={images} />
      </div>
    </Layout>
  )
}
export function getStaticPaths() {
  return {paths: categories.map((cat) => cat.link), fallback: false}
}
export function getStaticProps({params: {slug}}: {params: {slug: string}}) {
  const current = categories.find((cat) => cat.link === "/art/" + slug)
  if (!current) return {notFound: true}
  const images = [...current.images].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
  return {props: {title: current.name, description: current.description ?? "", images, pathname: current.link}}
}
