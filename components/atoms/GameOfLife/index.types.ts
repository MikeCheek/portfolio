import type {RefObject} from "react"

export default interface GameOfLifeProps {
  size: number
  speed: number
  reset: number
  pattern: number
  embedded: boolean
  background: boolean
  step: RefObject<() => void>
}
