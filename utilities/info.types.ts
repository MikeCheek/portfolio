import {StaticImageData} from "next/image"

export type SkillsType = {
  link?: string
  name: string
  percentage?: number
}[]

export interface Project {
  id: string
  title: string
  image: StaticImageData | StaticImageData[]
  image_mobile: StaticImageData | StaticImageData[]
  summary: string
  featured?: boolean
  captions?: string[]
  description: string
  href?: string
  hrefText?: string
  github?: string
  reduce_opacity?: boolean
  video?: string
  technologies?: string[]
  tools?: string[]
  category: string | string[]
  readme?: string
  readmeLink?: string
}

export interface ProjectWithEmbedding extends Project {
  embedding: number[]
  pos: [number, number, number]
}
