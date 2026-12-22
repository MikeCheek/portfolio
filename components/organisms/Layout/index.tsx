import {ReactNode, useEffect, useRef, useState} from "react"
import Link from "next/link"
import {useRouter} from "next/router"
import Background from "@molecules/Background"
import Footer from "@atoms/Footer"
import Icon from "@atoms/Icon"
import styles from "./index.module.scss"

const items = [
  ["Home", "/"],
  ["Projects", "/projects"],
  ["About", "/#about"],
  ["Experience", "/#mypath"],
  ["Art", "/art"],
]

export default function Layout({children}: {children: ReactNode}) {
  const {pathname, asPath} = useRouter()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [section, setSection] = useState("/")
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setOpen(false)
    setHidden(false)
  }, [asPath])

  useEffect(() => {
    if (open) return
    const scrollPosition = () => {
      const bottom = document.documentElement.scrollHeight - window.innerHeight
      return Math.max(0, Math.min(window.scrollY, bottom))
    }
    let previous = scrollPosition()
    function updateHeader() {
      const current = scrollPosition()
      // Ignore tiny scroll reversals and overscroll at either edge.
      if (current > 0 && Math.abs(current - previous) < 5) return
      setHidden(current > previous)
      previous = current
    }
    window.addEventListener("scroll", updateHeader, {passive: true})
    return () => window.removeEventListener("scroll", updateHeader)
  }, [open, pathname])

  useEffect(() => {
    if (pathname !== "/") return
    const anchors = ["projects", "about", "mypath"].map((id) => document.getElementById(id))
    const update = () => {
      let current = "/"
      for (const anchor of anchors) {
        if (anchor && anchor.getBoundingClientRect().top <= window.innerHeight * 0.32)
          current = anchor.id === "projects" ? "/projects" : "/#" + anchor.id
      }
      setSection(current)
    }
    update()
    window.addEventListener("scroll", update, {passive: true})
    return () => window.removeEventListener("scroll", update)
  }, [pathname])
  const active =
    pathname === "/"
      ? section
      : pathname.startsWith("/project")
      ? "/projects"
      : pathname.startsWith("/art")
      ? "/art"
      : pathname
  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header
        className={styles.header}
        data-hidden={hidden && !open}
        onFocus={() => setHidden(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            setOpen(false)
            menuButton.current?.focus()
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
      >
        <div className={"shell " + styles.bar}>
          <div className={styles.identity}>
            <Link className={styles.brand} href="/" aria-label="Michele Pulvirenti home" onClick={() => setOpen(false)}>
              MP<span>.</span>
            </Link>
            {pathname === "/" && <Background embedded />}
          </div>
          <div className={styles.actions}>
            <Link href="/#contacts" className={styles.contact} onClick={() => setOpen(false)}>
              Get in touch <Icon name="upRight" size={16} />
            </Link>
            <button
              type="button"
              className={styles.toggle}
              ref={menuButton}
              aria-expanded={open}
              aria-controls="primary"
              aria-label={open ? "Close navigation" : "Open navigation"}
              onClick={() => setOpen(!open)}
            >
              <Icon name={open ? "close" : "menu"} size={24} />
            </button>
          </div>
          <nav id="primary" aria-label="Main" className={styles.nav} data-open={open}>
            {items.map(([text, href]) => (
              <Link
                key={text}
                href={href}
                aria-current={active === href ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {text}
                {href === "/art" && <Icon name="upRight" size={13} />}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  )
}
