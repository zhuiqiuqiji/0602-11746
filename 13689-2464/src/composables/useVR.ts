import { ref, reactive, onUnmounted } from 'vue'
import type { VRControllerState } from '../../shared/types'
import { clamp, distance as dist2D } from '../utils/math'

const MAX_DRAW_DISTANCE = 0.8
const HAPTIC_DURATION = 100
const HAPTIC_STRONG = 1.0
const HAPTIC_MEDIUM = 0.5
const HAPTIC_LIGHT = 0.2

interface ControllerPose {
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number; w: number }
}

export function useVR() {
  const isVRAvailable = ref(false)
  const isVRActive = ref(false)

  const leftController = reactive<VRControllerState>({
    hand: 'left',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    trigger: 0,
    grip: false,
    thumbstick: { x: 0, y: 0 }
  })

  const rightController = reactive<VRControllerState>({
    hand: 'right',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    trigger: 0,
    grip: false,
    thumbstick: { x: 0, y: 0 }
  })

  const vrDrawStrength = ref(0)
  const vrAimDirection = reactive({ x: 0, y: 0, z: -1 })

  let vrSession: XRSession | null = null
  let xrReferenceSpace: XRReferenceSpace | null = null
  let gl: WebGLRenderingContext | null = null

  const checkVRAvailability = async () => {
    if (!navigator.xr) {
      isVRAvailable.value = false
      return
    }
    try {
      isVRAvailable.value = await navigator.xr.isSessionSupported('immersive-vr')
    } catch {
      isVRAvailable.value = false
    }
  }

  checkVRAvailability()

  const extractPose = (pose: XRPose | null): ControllerPose => {
    if (!pose) return { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } }
    const { position, orientation } = pose.transform
    return {
      position: { x: position.x, y: position.y, z: position.z },
      rotation: { x: orientation.x, y: orientation.y, z: orientation.z, w: orientation.w }
    }
  }

  const updateControllerFromInput = (
    controller: VRControllerState,
    pose: ControllerPose,
    inputSource: XRInputSource
  ) => {
    controller.position = pose.position
    controller.rotation = pose.rotation

    const gamepad = inputSource.gamepad
    if (gamepad && gamepad.buttons.length > 0) {
      controller.trigger = gamepad.buttons[0]?.value ?? 0
      controller.grip = gamepad.buttons[1]?.pressed ?? false
      if (gamepad.axes.length >= 2) {
        controller.thumbstick.x = gamepad.axes[0]
        controller.thumbstick.y = gamepad.axes[1]
      }
    }
  }

  const calculateDrawStrengthFromHands = (): number => {
    const lx = leftController.position.x
    const ly = leftController.position.y
    const lz = leftController.position.z
    const rx = rightController.position.x
    const ry = rightController.position.y
    const rz = rightController.position.z
    const d = Math.sqrt((rx - lx) ** 2 + (ry - ly) ** 2 + (rz - lz) ** 2)
    return clamp(d / MAX_DRAW_DISTANCE, 0, 1)
  }

  const calculateAimDirectionFromHands = (): { x: number; y: number; z: number } => {
    const lx = leftController.position.x
    const ly = leftController.position.y
    const lz = leftController.position.z
    const rx = rightController.position.x
    const ry = rightController.position.y
    const rz = rightController.position.z

    const dx = rx - lx
    const dy = ry - ly
    const dz = rz - lz
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if (length < 0.001) return { x: 0, y: 0, z: -1 }

    return { x: dx / length, y: dy / length, z: dz / length }
  }

  const updateControllers = (frame: XRFrame) => {
    if (!vrSession || !xrReferenceSpace) return

    for (const inputSource of vrSession.inputSources) {
      const pose = frame.getPose(inputSource.targetRaySpace, xrReferenceSpace)
      const controllerPose = extractPose(pose)

      if (inputSource.handedness === 'left') {
        updateControllerFromInput(leftController, controllerPose, inputSource)
      } else if (inputSource.handedness === 'right') {
        updateControllerFromInput(rightController, controllerPose, inputSource)
      }
    }

    if (leftController.grip && rightController.grip) {
      vrDrawStrength.value = calculateDrawStrengthFromHands()
      const aim = calculateAimDirectionFromHands()
      vrAimDirection.x = aim.x
      vrAimDirection.y = aim.y
      vrAimDirection.z = aim.z
    } else {
      vrDrawStrength.value = 0
    }
  }

  const triggerHaptic = (hand: 'left' | 'right', intensity: number, duration: number = HAPTIC_DURATION) => {
    if (!vrSession) return
    for (const inputSource of vrSession.inputSources) {
      if (inputSource.handedness === hand) {
        const hapticActuator = (inputSource.gamepad?.hapticActuators as GamepadHapticActuator[] | undefined)?.[0]
        if (hapticActuator) {
          hapticActuator.pulse(intensity, duration)
        }
      }
    }
  }

  const startVR = async (renderer: WebGLRenderingContext): Promise<boolean> => {
    if (!navigator.xr) return false

    try {
      const session = await navigator.xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
      })

      session.addEventListener('end', () => {
        isVRActive.value = false
        vrSession = null
        xrReferenceSpace = null
      })

      gl = renderer
      const context = gl.getContextAttributes?.()

      await gl.makeXRCompatible?.()

      const baseLayer = new XRWebGLLayer(session, gl)
      session.updateRenderState({ baseLayer })

      xrReferenceSpace = await session.requestReferenceSpace('local-floor')

      vrSession = session
      isVRActive.value = true
      return true
    } catch {
      isVRActive.value = false
      return false
    }
  }

  const stopVR = () => {
    if (vrSession) {
      vrSession.end()
      vrSession = null
      xrReferenceSpace = null
      isVRActive.value = false
    }
  }

  onUnmounted(() => {
    stopVR()
  })

  return {
    isVRAvailable,
    isVRActive,
    leftController,
    rightController,
    vrDrawStrength,
    vrAimDirection,
    startVR,
    stopVR,
    updateControllers,
    triggerHaptic
  }
}
