import Layout from "@organisms/Layout"
import SEO from "@atoms/Seo"
import React from "react"
import Link from "next/link"

export default function Cookies() {
  const target = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = target.current!
    const script = document.createElement("script")
    script.src = "https://consent.cookiebot.com/c84fc9aa-4627-4323-8c9a-151289867272/cd.js"
    script.id = "CookieDeclaration"
    el.appendChild(script)
    return () => el.replaceChildren()
  }, [])
  return (
    <Layout>
      <SEO
        title="Cookie policy | Michele Pulvirenti"
        description="Information about cookies on Michele Pulvirenti’s portfolio."
        pathname="/cookies"
      />
      <div className="prose">
        <h1>Cookie policy</h1>
        <p>
          Cookiebot provides the declaration below. If it does not load, you can also review the{" "}
          <Link href="/privacy" className="link">
            privacy policy
          </Link>{" "}
          or{" "}
          <Link className="link" href="/#contacts">
            contact me
          </Link>
          .
        </p>
        <div ref={target} />
      </div>
    </Layout>
  )
}
