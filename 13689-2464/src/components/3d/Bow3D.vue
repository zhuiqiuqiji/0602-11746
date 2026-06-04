<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, inject } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  bowType: 'recurve' | 'compound' | 'traditional'
  drawStrength: number
  aimAngle: number
}>()

const parentScene = inject<THREE.Scene>('threeScene')
const bowGroup = ref<THREE.Group | null>(null)
const stringLine = ref<THREE.Line | null>(null)
const sightGroup = ref<THREE.Group | null>(null)

const BOW_COLORS: Record<string, { limb: number; riser: number; string: number }> = {
  recurve: { limb: 0x8b4513, riser: 0xd2691e, string: 0xf5f5dc },
  compound: { limb: 0x333333, riser: 0x555555, string: 0xcccccc },
  traditional: { limb: 0x654321, riser: 0x8b6914, string: 0xdeb887 }
}

const createRecurveBow = (): THREE.Group => {
  const group = new THREE.Group()
  const colors = BOW_COLORS.recurve

  const limbCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.8, 0),
    new THREE.Vector3(0.3, 0, 0),
    new THREE.Vector3(0, 0.8, 0)
  )
  const limbGeometry = new THREE.TubeGeometry(limbCurve, 20, 0.02, 8, false)
  const limbMaterial = new THREE.MeshStandardMaterial({ color: colors.limb, roughness: 0.6 })
  const limb = new THREE.Mesh(limbGeometry, limbMaterial)
  group.add(limb)

  const riserGeometry = new THREE.CylinderGeometry(0.025, 0.03, 0.2, 8)
  const riserMaterial = new THREE.MeshStandardMaterial({ color: colors.riser, roughness: 0.4 })
  const riser = new THREE.Mesh(riserGeometry, riserMaterial)
  group.add(riser)

  const sight = createCrosshair()
  sight.position.set(0.35, 0, 0)
  group.add(sight)
  sightGroup.value = sight

  return group
}

const createCompoundBow = (): THREE.Group => {
  const group = new THREE.Group()
  const colors = BOW_COLORS.compound

  const limbGeometry = new THREE.BoxGeometry(0.04, 1.2, 0.03)
  const limbMaterial = new THREE.MeshStandardMaterial({ color: colors.limb, metalness: 0.7, roughness: 0.3 })
  const limb = new THREE.Mesh(limbGeometry, limbMaterial)
  group.add(limb)

  const camGeometry = new THREE.TorusGeometry(0.06, 0.015, 8, 16)
  const camMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.9, roughness: 0.1 })
  const topCam = new THREE.Mesh(camGeometry, camMaterial)
  topCam.position.set(0.04, 0.6, 0)
  group.add(topCam)
  const bottomCam = new THREE.Mesh(camGeometry, camMaterial)
  bottomCam.position.set(0.04, -0.6, 0)
  group.add(bottomCam)

  const sight = createReddot()
  sight.position.set(0.4, 0, 0)
  group.add(sight)
  sightGroup.value = sight

  return group
}

const createTraditionalBow = (): THREE.Group => {
  const group = new THREE.Group()
  const colors = BOW_COLORS.traditional

  const limbCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.9, 0),
    new THREE.Vector3(0.4, 0, 0),
    new THREE.Vector3(0, 0.9, 0)
  )
  const limbGeometry = new THREE.TubeGeometry(limbCurve, 20, 0.025, 8, false)
  const limbMaterial = new THREE.MeshStandardMaterial({ color: colors.limb, roughness: 0.8 })
  const limb = new THREE.Mesh(limbGeometry, limbMaterial)
  group.add(limb)

  return group
}

const createCrosshair = (): THREE.Group => {
  const group = new THREE.Group()
  const material = new THREE.LineBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.8 })

  const hPoints = [new THREE.Vector3(-0.03, 0, 0), new THREE.Vector3(0.03, 0, 0)]
  const hGeometry = new THREE.BufferGeometry().setFromPoints(hPoints)
  group.add(new THREE.Line(hGeometry, material))

  const vPoints = [new THREE.Vector3(0, -0.03, 0), new THREE.Vector3(0, 0.03, 0)]
  const vGeometry = new THREE.BufferGeometry().setFromPoints(vPoints)
  group.add(new THREE.Line(vGeometry, material))

  const ringGeometry = new THREE.RingGeometry(0.02, 0.025, 16)
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
  group.add(new THREE.Mesh(ringGeometry, ringMaterial))

  return group
}

const createReddot = (): THREE.Group => {
  const group = new THREE.Group()

  const housingGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16)
  const housingMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.2 })
  const housing = new THREE.Mesh(housingGeometry, housingMaterial)
  housing.rotation.z = Math.PI / 2
  group.add(housing)

  const dotGeometry = new THREE.CircleGeometry(0.005, 16)
  const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.9 })
  const dot = new THREE.Mesh(dotGeometry, dotMaterial)
  dot.position.set(0.03, 0, 0)
  group.add(dot)

  return group
}

const createBowString = (group: THREE.Group): THREE.Line => {
  const stringMaterial = new THREE.LineBasicMaterial({ color: BOW_COLORS[props.bowType]?.string ?? 0xf5f5dc })
  const positions = new Float32Array([0, -0.8, 0, 0, 0, 0, 0, 0.8, 0])
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const line = new THREE.Line(geometry, stringMaterial)
  group.add(line)
  return line
}

const updateBowString = () => {
  if (!stringLine.value) return
  const positions = stringLine.value.geometry.attributes.position as THREE.BufferAttribute
  const pull = props.drawStrength * 0.4
  positions.setXYZ(1, -pull, 0, 0)
  positions.needsUpdate = true
}

const updateBowRotation = () => {
  if (!bowGroup.value) return
  bowGroup.value.rotation.z = props.aimAngle
}

const buildBow = () => {
  if (!parentScene || bowGroup.value) return

  let group: THREE.Group
  switch (props.bowType) {
    case 'compound':
      group = createCompoundBow()
      break
    case 'traditional':
      group = createTraditionalBow()
      break
    default:
      group = createRecurveBow()
  }

  stringLine.value = createBowString(group)
  bowGroup.value = group
  parentScene.add(group)
}

watch(() => props.drawStrength, () => {
  updateBowString()
})

watch(() => props.aimAngle, () => {
  updateBowRotation()
})

watch(() => props.bowType, () => {
  if (bowGroup.value && parentScene) {
    parentScene.remove(bowGroup.value)
    bowGroup.value.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose()
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose())
        } else {
          child.material.dispose()
        }
      }
    })
    bowGroup.value = null
    stringLine.value = null
    sightGroup.value = null
  }
  buildBow()
})

onMounted(() => {
  buildBow()
})

onUnmounted(() => {
  if (bowGroup.value && parentScene) {
    parentScene.remove(bowGroup.value)
  }
})
</script>

<template>
  <div class="hidden" />
</template>
