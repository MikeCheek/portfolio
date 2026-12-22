import {useEffect, useRef, useState} from "react"
import Image from "next/image"
import Link from "next/link"
import Icon from "@atoms/Icon"
import {projectsList} from "@utilities/info"
import styles from "./index.module.scss"

const details = {
  segmentationpointcloud: "Roof and wall points sampled from the building segmentation",
  gpt2fromscratch: "Token embeddings passing through stacked transformer blocks",
  mlbusinessassistant: "DistilBERT routing a request to one of six business intents",
  "customos-esp32-s3-amoled": "AmoledWatch OS recording a voice memo on the round ESP32-S3 display",
  "calisthenics-quest": "Front lever training with skill progression and coaching",
  "rag-webapp": "A query linked to matching passages in Reading Room",
  segmentationunderwater: "A diver and the seabed in a U-Net segmentation mask",
  "local-ai-lab": "GPU load and video memory use from a sample session",
  edgecraftai: "A TinyML deployment target on an ESP32 chip",
  plantguardian: "Schefflera identified with 92% confidence",
  peopletracker: "Four anonymized observations grouped into one identity",
  jobhunter: "Six job listings scored against a CV",
  nlprecommendation: "BM25 and BERT errors traced from the evaluation chart",
  minerecognition: "YOLO detection of a 3D-printed replica in the demo",
} as const

const slides = Object.entries(details).map(([id, description]) => ({
  id,
  title: projectsList.find((p) => p.id === id)!.title,
  description,
  src: "/project-visuals/" + (id === "segmentationpointcloud" ? "heritage" : id) + ".webp",
}))

export default function ProjectShowcase() {
  const [index, setIndex] = useState(0)
  const [previous, setPrevious] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [stageFocused, setStageFocused] = useState(false)
  const [visible, setVisible] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  const stage = useRef<HTMLAnchorElement>(null)
  const slide = slides[index]
  const next = (index + 1) % slides.length

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    setPlaying(!query.matches)
    const stopMotion = () => {
      if (query.matches) setPlaying(false)
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(stage.current!)
    const updateTabVisibility = () => setTabVisible(!document.hidden)
    updateTabVisibility()
    document.addEventListener("visibilitychange", updateTabVisibility)
    query.addEventListener("change", stopMotion)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", updateTabVisibility)
      query.removeEventListener("change", stopMotion)
    }
  }, [])

  useEffect(() => {
    if (!playing || hovering || stageFocused || !visible || !tabVisible) return
    const timer = window.setTimeout(() => {
      setPrevious(index)
      setIndex(next)
    }, 7500)
    return () => window.clearTimeout(timer)
  }, [hovering, index, next, playing, stageFocused, tabVisible, visible])

  function select(indexToShow: number) {
    setPlaying(false)
    if (indexToShow === index) return
    setPrevious(index)
    setIndex(indexToShow)
  }

  return (
    <section className={styles.showcase} aria-label="AI project showcase">
      <Link
        href={"/project/" + slide.id}
        ref={stage}
        aria-label={slide.title}
        className={styles.stage}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovering(true)
        }}
        onPointerLeave={() => setHovering(false)}
        onFocus={() => setStageFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setStageFocused(false)
        }}
      >
        <div className={styles.layers}>
          {slides.map(({id, src, description}, position) => {
            if (![index, previous, next].includes(position)) return null
            return (
              <div key={id} className={styles.layer} data-active={position === index} aria-hidden={position !== index}>
                <Image
                  src={src}
                  alt={position === index ? description : ""}
                  priority={position === 0 && index === 0}
                  loading={position === 0 && index === 0 ? undefined : "eager"}
                  fill
                  unoptimized
                />
              </div>
            )
          })}
        </div>
        <div className={styles.caption}>
          {slide.title} <Icon name="upRight" size={16} />
        </div>
      </Link>
      <div className={styles.controls}>
        <button
          aria-label="Previous project visual"
          onClick={() => select((index + slides.length - 1) % slides.length)}
        >
          <Icon name="left" size={17} />
        </button>
        <div className={styles.progress} aria-hidden="true">
          {slides.map(({id}, position) => (
            <span key={id} data-active={position === index} />
          ))}
        </div>
        <label className={styles.picker}>
          <span aria-hidden="true">
            {String(index + 1).padStart(2, "0")} / {slides.length}
          </span>
          <Icon name="down" size={13} />
          <select
            aria-label="Choose a project visual"
            value={index}
            onFocus={() => setPlaying(false)}
            onChange={(event) => select(Number(event.target.value))}
          >
            {slides.map(({id, title}, position) => (
              <option key={id} value={position}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <button aria-label="Next project visual" onClick={() => select(next)}>
          <Icon name="right" size={17} />
        </button>
        <button
          aria-label={playing ? "Pause project rotation" : "Play project rotation"}
          onClick={() => setPlaying(!playing)}
        >
          <Icon name={playing ? "pause" : "play"} size={16} />
        </button>
      </div>
    </section>
  )
}
