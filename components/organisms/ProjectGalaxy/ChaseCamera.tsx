import {useFrame} from "@react-three/fiber"
import {useMemo, type RefObject} from "react"
import {Group, Vector3} from "three"

export default function ChaseCamera({ship}: {ship: RefObject<Group | null>}) {
  const offset = useMemo(() => new Vector3(), [])
  useFrame(({camera}, dt) => {
    const player = ship.current
    if (!player) return
    offset.set(0, 4, 12).applyQuaternion(player.quaternion).add(player.position)
    const blend = 1 - Math.exp(-9 * dt)
    camera.position.lerp(offset, blend)
    camera.quaternion.slerp(player.quaternion, blend)
    camera.rotateX(-0.15 * blend)
  })
  return null
}
