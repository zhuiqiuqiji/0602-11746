import * as THREE from 'three'
import type { VRControllerState } from '../../shared/types'

export async function isWebXRAvailable(): Promise<boolean> {
  if (!navigator.xr) return false
  try {
    return await navigator.xr.isSessionSupported('immersive-vr')
  } catch {
    return false
  }
}

export async function requestVRSession(
  renderer: THREE.WebGLRenderer
): Promise<XRSession | null> {
  if (!navigator.xr) return null
  try {
    const session = await navigator.xr.requestSession('immersive-vr', {
      requiredFeatures: ['local-floor'],
      optionalFeatures: ['hand-tracking']
    })
    renderer.xr.enabled = true
    renderer.xr.setSession(session)
    return session
  } catch {
    return null
  }
}

export function getControllerState(
  controller: XRInputSource
): VRControllerState | null {
  if (!controller.gripSpace) return null

  const handedness = controller.handedness as 'left' | 'right'

  return {
    hand: handedness,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    trigger: 0,
    grip: false,
    thumbstick: { x: 0, y: 0 }
  }
}

export function calculateDrawStrength(
  leftPos: { x: number; y: number; z: number },
  rightPos: { x: number; y: number; z: number }
): number {
  const dx = rightPos.x - leftPos.x
  const dy = rightPos.y - leftPos.y
  const dz = rightPos.z - leftPos.z
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
  return Math.min(1, Math.max(0, distance / 0.7))
}

export function calculateAimDirection(
  leftPos: { x: number; y: number; z: number },
  rightPos: { x: number; y: number; z: number },
  headQuat: { x: number; y: number; z: number; w: number }
): { x: number; y: number; z: number } {
  const midX = (leftPos.x + rightPos.x) / 2
  const midY = (leftPos.y + rightPos.y) / 2
  const midZ = (leftPos.z + rightPos.z) / 2

  const quat = new THREE.Quaternion(headQuat.x, headQuat.y, headQuat.z, headQuat.w)
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(quat)

  return {
    x: midX + forward.x,
    y: midY + forward.y,
    z: midZ + forward.z
  }
}

export function triggerHaptic(
  controller: XRInputSource,
  intensity: number,
  duration: number
): void {
  if (!controller.gamepad || !controller.gamepad.hapticActuators) return

  const actuator = controller.gamepad.hapticActuators[0]
  if (actuator && 'pulse' in actuator) {
    (actuator as GamepadHapticActuator).pulse(intensity, duration)
  }
}
