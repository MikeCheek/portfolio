import {Suspense, useEffect, useMemo} from "react"
import {useTexture} from "@react-three/drei"
import {CanvasTexture, LinearFilter, type Vector3} from "three"
type Props = {
  id: string
  title: string
  color: string
  position: Vector3
  selected: boolean
  onSelect: () => void
  hover: (title: string) => void
}
function PlanetIcon({id}: {id: string}) {
  const texture = useTexture(`/galaxy-icons/${id}.png`)
  return (
    <sprite position={[0, 0, 0]} scale={[3.15, 3.15, 1]} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  )
}
function PlanetLabel({title}: {title: string}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 512
    canvas.height = 160
    const ctx = canvas.getContext("2d")!
    ctx.clearRect(0, 0, 512, 160)
    ctx.font = "600 64px Arial, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.lineJoin = "round"
    ctx.strokeStyle = "#090511"
    ctx.lineWidth = 12
    const words = title.split(" ")
    const lines: string[] = []
    for (const word of words) {
      const last = lines.length - 1
      if (last >= 0 && ctx.measureText(lines[last] + " " + word).width < 470) lines[last] += " " + word
      else lines.push(word)
    }
    if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(" "))
    ctx.fillStyle = "#fff8ed"
    lines.forEach((line, index) => {
      const y = lines.length === 1 ? 80 : 48 + index * 64
      ctx.strokeText(line, 256, y, 480)
      ctx.fillText(line, 256, y, 480)
    })
    const result = new CanvasTexture(canvas)
    result.minFilter = LinearFilter
    return result
  }, [title])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <sprite position={[0, -4.6, 0]} scale={[13.5, 4.3, 1]} renderOrder={11}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  )
}
export default function ProjectNode({id, title, color, position, selected, onSelect, hover}: Props) {
  return (
    <group position={position}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          hover(title)
        }}
        onPointerOut={() => hover("")}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <sphereGeometry args={[2.6, 32, 24]} />
        <meshStandardMaterial color={color} roughness={0.63} emissive={color} emissiveIntensity={0.12} />
      </mesh>
      <Suspense fallback={null}>
        <PlanetIcon id={id} />
      </Suspense>
      <PlanetLabel title={title} />
      {selected && (
        <mesh rotation={[1.28, 0.2, -0.4]}>
          <ringGeometry args={[3.5, 3.8, 64]} />
          <meshBasicMaterial color="#ffac30" side={2} />
        </mesh>
      )}
    </group>
  )
}
