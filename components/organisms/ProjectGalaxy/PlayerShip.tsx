import {useFrame} from "@react-three/fiber"
import {useRef, useState, type RefObject} from "react"
import {THRUST, DAMPING, TURN_SPEED, ROLL_SPEED} from "./constants"
import {Vector3, Group} from "three"

type Props = {
  targetPlanet: Vector3 | null
  landed: boolean
  shipRef: RefObject<Group | null>
  keys: RefObject<Set<string>>
  touch: RefObject<{x: number; y: number; throttle: number}>
  onLand: () => void
}
const PlayerShip = ({targetPlanet, landed, onLand, shipRef, keys, touch}: Props) => {
  const velocity = useRef(new Vector3())
  const forward = useRef(new Vector3())
  const [isThrusting, setIsThrusting] = useState(false)
  useFrame((_, delta) => {
    const ship = shipRef.current
    if (!ship) return
    const dt = Math.min(0.08, delta)
    if (targetPlanet) {
      velocity.current.set(0, 0, 0)
      if (isThrusting) setIsThrusting(false)
      if (landed) return
      ship.lookAt(targetPlanet)
      ship.rotateY(Math.PI)
      const distance = ship.position.distanceTo(targetPlanet)
      if (distance <= 8.05) {
        ship.position.copy(targetPlanet).add(forward.current.set(0, 0, 8).applyQuaternion(ship.quaternion))
        onLand()
        return
      }
      ship.position.lerp(targetPlanet, Math.min(1 - Math.exp(-dt * 1.65), 1 - 8 / distance))
      return
    }
    const held = (code: string) => Number(keys.current.has(code))
    ship.rotateX((held("KeyW") - held("KeyS") + touch.current.y) * TURN_SPEED * dt)
    ship.rotateY((held("KeyA") - held("KeyD") - touch.current.x) * TURN_SPEED * dt)
    ship.rotateZ((held("KeyQ") - held("KeyE")) * ROLL_SPEED * dt)
    const thrust = Boolean(held("Space") || held("ShiftLeft") || held("ShiftRight") || touch.current.throttle > 0)
    if (thrust !== isThrusting) setIsThrusting(thrust)
    if (thrust)
      velocity.current.addScaledVector(
        forward.current.set(0, 0, -1).applyQuaternion(ship.quaternion),
        THRUST * Math.max(touch.current.throttle, held("Space"), held("ShiftLeft"), held("ShiftRight")) * dt
      )
    velocity.current.multiplyScalar(Math.exp(-(held("KeyX") ? 10 : DAMPING) * dt))
    ship.position.addScaledVector(velocity.current, dt)
  })

  return (
    <group ref={shipRef}>
      {/* Ship Body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.5, 1.5, 4, 16]} />
        <meshStandardMaterial color="#a793c9" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Cockpit */}
      <mesh position={[0, 0.5, -0.5]}>
        <boxGeometry args={[0.6, 0.4, 0.8]} />
        <meshStandardMaterial color="#111" roughness={0.2} />
      </mesh>

      {/* Engines */}
      <mesh position={[0.8, 0, 1]}>
        <boxGeometry args={[0.5, 0.5, 1.5]} />
        <meshStandardMaterial color="#8564ab" emissive="#3a184e" />
      </mesh>
      <mesh position={[-0.8, 0, 1]}>
        <boxGeometry args={[0.5, 0.5, 1.5]} />
        <meshStandardMaterial color="#8564ab" emissive="#3a184e" />
      </mesh>

      {/* Thruster Visuals */}
      {isThrusting && (
        <group>
          <mesh position={[0.8, 0, 1.8]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.2, 1.5, 8]} />
            <meshBasicMaterial color="#ffac30" transparent opacity={0.8} />
          </mesh>
          <mesh position={[-0.8, 0, 1.8]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.2, 1.5, 8]} />
            <meshBasicMaterial color="#ffac30" transparent opacity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  )
}

export default PlayerShip
