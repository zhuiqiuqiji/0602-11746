import { shallowRef, onUnmounted } from 'vue'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import type { SceneType } from '../../shared/types'
import { SCENE_TYPES } from '../../shared/types'
import { randomRange, lerp } from '../utils/math'
import { SCENE_SCALE, DEFAULT_FOV, CAMERA_NEAR, CAMERA_FAR } from '../utils/constants'
import { disposeObject3D } from '../utils/threeHelpers'

const GROUND_SIZE = 200
const GROUND_SEGMENTS = 32
const SKY_RADIUS = 500
const TARGET_DISTANCE = 70
const TARGET_Y = 1.5
const TARGET_RADIUS_3D = 0.6

const LIGHTING_CONFIGS: Record<string, { ambient: number; directional: number; skyColor: number; groundColor: number }> = {
  day: { ambient: 0.6, directional: 1.0, skyColor: 0x87ceeb, groundColor: 0x444444 },
  sunset: { ambient: 0.4, directional: 0.8, skyColor: 0xff7733, groundColor: 0x553322 },
  night: { ambient: 0.15, directional: 0.3, skyColor: 0x111133, groundColor: 0x111111 }
}

export function useThreeScene() {
  const scene = shallowRef(new THREE.Scene())
  const camera = shallowRef(new THREE.PerspectiveCamera(DEFAULT_FOV, 1, CAMERA_NEAR, CAMERA_FAR))
  const renderer = shallowRef<THREE.WebGLRenderer | null>(null)

  let composer: EffectComposer | null = null
  let animationFrameId = 0
  let currentSceneType: SceneType | null = null
  const arrowsMap = new Map<number, THREE.Group>()
  let targetGroup: THREE.Group | null = null
  const envObjects: THREE.Object3D[] = []
  const lights: THREE.Light[] = []
  let clock: THREE.Clock | null = null
  let canvasElement: HTMLCanvasElement | null = null

  const clearEnvironment = () => {
    envObjects.forEach(obj => {
      scene.value.remove(obj)
      disposeObject3D(obj)
    })
    envObjects.length = 0
    lights.forEach(light => scene.value.remove(light))
    lights.length = 0
    if (targetGroup) {
      scene.value.remove(targetGroup)
      disposeObject3D(targetGroup)
      targetGroup = null
    }
    const existingGround = scene.value.getObjectByName('ground')
    if (existingGround) {
      scene.value.remove(existingGround)
      disposeObject3D(existingGround)
    }
    const existingSky = scene.value.getObjectByName('sky')
    if (existingSky) {
      scene.value.remove(existingSky)
      disposeObject3D(existingSky)
    }
  }

  const createGround = (color: number): THREE.Mesh => {
    const geometry = new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE, GROUND_SEGMENTS, GROUND_SEGMENTS)
    const positions = geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const z = positions.getZ(i)
      positions.setZ(i, z + randomRange(-0.05, 0.05))
    }
    geometry.computeVertexNormals()
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.0 })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.receiveShadow = true
    mesh.name = 'ground'
    return mesh
  }

  const createSky = (topColor: number, bottomColor: number): THREE.Mesh => {
    const geometry = new THREE.SphereGeometry(SKY_RADIUS, 32, 32)
    const material = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(topColor) },
        bottomColor: { value: new THREE.Color(bottomColor) }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(h, 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = 'sky'
    return mesh
  }

  const createTree = (x: number, z: number): THREE.Group => {
    const group = new THREE.Group()
    const trunkHeight = randomRange(2, 5)
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.25, trunkHeight, 8)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 })
    const trunk = new THREE.Mesh(trunkGeo, trunkMat)
    trunk.position.y = trunkHeight / 2
    trunk.castShadow = true
    group.add(trunk)

    const foliageRadius = randomRange(1.5, 3)
    const foliageGeo = new THREE.ConeGeometry(foliageRadius, foliageRadius * 2, 8)
    const foliageMat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.3, randomRange(0.5, 0.8), randomRange(0.3, 0.5)), roughness: 0.8 })
    const foliage = new THREE.Mesh(foliageGeo, foliageMat)
    foliage.position.y = trunkHeight + foliageRadius * 0.8
    foliage.castShadow = true
    group.add(foliage)

    group.position.set(x, 0, z)
    group.rotation.y = randomRange(0, Math.PI * 2)
    return group
  }

  const createRock = (x: number, z: number): THREE.Group => {
    const group = new THREE.Group()
    const scale = randomRange(0.5, 2.5)
    const geo = new THREE.DodecahedronGeometry(scale, 1)
    const positions = geo.attributes.position
    for (let i = 0; i < positions.count; i++) {
      positions.setX(i, positions.getX(i) * randomRange(0.7, 1.3))
      positions.setY(i, positions.getY(i) * randomRange(0.5, 1.0))
      positions.setZ(i, positions.getZ(i) * randomRange(0.7, 1.3))
    }
    geo.computeVertexNormals()
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0, 0, randomRange(0.35, 0.65)),
      roughness: 0.95, metalness: 0.05
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.y = scale * 0.3
    mesh.castShadow = true
    group.add(mesh)
    group.position.set(x, 0, z)
    return group
  }

  const createRuin = (x: number, z: number): THREE.Group => {
    const group = new THREE.Group()
    const pillarHeight = randomRange(2, 6)
    const pillarGeo = new THREE.CylinderGeometry(0.3, 0.35, pillarHeight, 8)
    const ruinMat = new THREE.MeshStandardMaterial({ color: 0x999988, roughness: 0.85, metalness: 0.1 })
    const pillar = new THREE.Mesh(pillarGeo, ruinMat)
    pillar.position.y = pillarHeight / 2
    pillar.castShadow = true
    if (Math.random() > 0.5) {
      pillar.rotation.x = randomRange(-0.3, 0.3)
      pillar.rotation.z = randomRange(-0.3, 0.3)
    }
    group.add(pillar)

    if (Math.random() > 0.4) {
      const wallGeo = new THREE.BoxGeometry(randomRange(1, 3), randomRange(1, 2.5), 0.3)
      const wall = new THREE.Mesh(wallGeo, ruinMat)
      wall.position.set(randomRange(-1.5, 1.5), randomRange(0.5, 1.2), randomRange(-1, 1))
      wall.rotation.y = randomRange(0, Math.PI)
      wall.castShadow = true
      group.add(wall)
    }

    group.position.set(x, 0, z)
    return group
  }

  const createStand = (x: number, z: number): THREE.Group => {
    const group = new THREE.Group()
    const standMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.7, metalness: 0.3 })
    const seatGeo = new THREE.BoxGeometry(8, 0.3, 3)
    const seat = new THREE.Mesh(seatGeo, standMat)
    seat.position.y = 1.5
    seat.castShadow = true
    group.add(seat)

    for (let i = -3; i <= 3; i += 2) {
      const legGeo = new THREE.BoxGeometry(0.2, 1.5, 0.2)
      const leg = new THREE.Mesh(legGeo, standMat)
      leg.position.set(i, 0.75, 0)
      group.add(leg)
    }

    const backGeo = new THREE.BoxGeometry(8, 2, 0.2)
    const back = new THREE.Mesh(backGeo, standMat)
    back.position.set(0, 2.5, -1.4)
    back.castShadow = true
    group.add(back)

    group.position.set(x, 0, z)
    return group
  }

  const createTarget3D = (): THREE.Group => {
    const group = new THREE.Group()
    const ringColors = [0xffff00, 0xffff00, 0xff0000, 0xff0000, 0x0088ff, 0x0088ff, 0x000000, 0x000000, 0xffffff, 0xffffff]
    const ringWidth = TARGET_RADIUS_3D / 5
    for (let i = ringColors.length - 1; i >= 0; i--) {
      const radius = (i + 1) * ringWidth
      const ringGeo = new THREE.CylinderGeometry(radius, radius, 0.05, 32)
      const ringMat = new THREE.MeshStandardMaterial({ color: ringColors[i], roughness: 0.6, metalness: 0.1 })
      const ring = new THREE.Mesh(ringGeo, ringMat)
      ring.rotation.x = Math.PI / 2
      ring.position.z = 0.025 * (ringColors.length - i)
      group.add(ring)
    }
    const backingGeo = new THREE.CylinderGeometry(TARGET_RADIUS_3D * 1.1, TARGET_RADIUS_3D * 1.1, 0.3, 32)
    const backingMat = new THREE.MeshStandardMaterial({ color: 0x886644, roughness: 0.9 })
    const backing = new THREE.Mesh(backingGeo, backingMat)
    backing.rotation.x = Math.PI / 2
    backing.position.z = -0.15
    group.add(backing)

    group.position.set(0, TARGET_Y, -TARGET_DISTANCE * SCENE_SCALE)
    return group
  }

  const setupLighting = (lighting: string) => {
    const config = LIGHTING_CONFIGS[lighting] || LIGHTING_CONFIGS.day
    const ambient = new THREE.AmbientLight(config.skyColor, config.ambient)
    scene.value.add(ambient)
    lights.push(ambient)

    const directional = new THREE.DirectionalLight(config.skyColor, config.directional)
    directional.position.set(50, 80, 30)
    directional.castShadow = true
    directional.shadow.mapSize.width = 2048
    directional.shadow.mapSize.height = 2048
    directional.shadow.camera.near = 0.5
    directional.shadow.camera.far = 300
    directional.shadow.camera.left = -100
    directional.shadow.camera.right = 100
    directional.shadow.camera.top = 100
    directional.shadow.camera.bottom = -100
    scene.value.add(directional)
    lights.push(directional)

    const hemi = new THREE.HemisphereLight(config.skyColor, config.groundColor, 0.3)
    scene.value.add(hemi)
    lights.push(hemi)
  }

  const buildEnvironment = (env: string) => {
    switch (env) {
      case 'range': {
        const ground = createGround(0x4a8c3f)
        scene.value.add(ground)
        envObjects.push(ground)
        const sky = createSky(0x87ceeb, 0xccddff)
        scene.value.add(sky)
        envObjects.push(sky)
        for (let i = -2; i <= 2; i++) {
          const stand = createStand(i * 12, 8)
          scene.value.add(stand)
          envObjects.push(stand)
          const stand2 = createStand(i * 12, -8)
          stand2.rotation.y = Math.PI
          scene.value.add(stand2)
          envObjects.push(stand2)
        }
        break
      }
      case 'forest': {
        const ground = createGround(0x3a6b2f)
        scene.value.add(ground)
        envObjects.push(ground)
        const sky = createSky(0x228833, 0x88cc88)
        scene.value.add(sky)
        envObjects.push(sky)
        for (let i = 0; i < 40; i++) {
          const angle = randomRange(0, Math.PI * 2)
          const dist = randomRange(10, 80)
          const x = Math.cos(angle) * dist
          const z = Math.sin(angle) * dist
          if (Math.abs(z) < 5 && Math.abs(x) < 5) continue
          const tree = createTree(x, z)
          scene.value.add(tree)
          envObjects.push(tree)
        }
        break
      }
      case 'mountain': {
        const ground = createGround(0x8899aa)
        scene.value.add(ground)
        envObjects.push(ground)
        const sky = createSky(0x6688bb, 0xccccdd)
        scene.value.add(sky)
        envObjects.push(sky)
        for (let i = 0; i < 25; i++) {
          const angle = randomRange(0, Math.PI * 2)
          const dist = randomRange(8, 70)
          const x = Math.cos(angle) * dist
          const z = Math.sin(angle) * dist
          const rock = createRock(x, z)
          scene.value.add(rock)
          envObjects.push(rock)
        }
        break
      }
      case 'battlefield': {
        const ground = createGround(0x6b5544)
        scene.value.add(ground)
        envObjects.push(ground)
        const sky = createSky(0xff6633, 0x553322)
        scene.value.add(sky)
        envObjects.push(sky)
        for (let i = 0; i < 12; i++) {
          const angle = randomRange(0, Math.PI * 2)
          const dist = randomRange(12, 60)
          const x = Math.cos(angle) * dist
          const z = Math.sin(angle) * dist
          const ruin = createRuin(x, z)
          scene.value.add(ruin)
          envObjects.push(ruin)
        }
        for (let i = 0; i < 8; i++) {
          const angle = randomRange(0, Math.PI * 2)
          const dist = randomRange(8, 50)
          const rock = createRock(Math.cos(angle) * dist, Math.sin(angle) * dist)
          scene.value.add(rock)
          envObjects.push(rock)
        }
        break
      }
    }
  }

  const init = (canvas: HTMLCanvasElement) => {
    canvasElement = canvas
    const webglRenderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false
    })
    webglRenderer.setPixelRatio(window.devicePixelRatio)
    webglRenderer.setSize(canvas.clientWidth, canvas.clientHeight)
    webglRenderer.shadowMap.enabled = true
    webglRenderer.shadowMap.type = THREE.PCFSoftShadowMap
    webglRenderer.toneMapping = THREE.ACESFilmicToneMapping
    webglRenderer.toneMappingExposure = 1.0
    renderer.value = webglRenderer

    camera.value.aspect = canvas.clientWidth / canvas.clientHeight
    camera.value.updateProjectionMatrix()
    camera.value.position.set(0, 2, 5)
    camera.value.lookAt(0, TARGET_Y, -TARGET_DISTANCE * SCENE_SCALE)

    try {
      composer = new EffectComposer(webglRenderer)
      const renderPass = new RenderPass(scene.value, camera.value)
      composer.addPass(renderPass)
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(canvas.clientWidth, canvas.clientHeight),
        0.3, 0.4, 0.85
      )
      composer.addPass(bloomPass)
    } catch {
      composer = null
    }

    clock = new THREE.Clock()
    const onResize = () => {
      if (!canvasElement) return
      const width = canvasElement.clientWidth
      const height = canvasElement.clientHeight
      camera.value.aspect = width / height
      camera.value.updateProjectionMatrix()
      webglRenderer.setSize(width, height)
      if (composer) composer.setSize(width, height)
    }
    window.addEventListener('resize', onResize)
  }

  const loadScene = (sceneId: string) => {
    const sceneConfig = SCENE_TYPES.find(s => s.id === sceneId)
    if (!sceneConfig) return
    currentSceneType = sceneConfig

    clearEnvironment()

    while (scene.value.children.length > 0) {
      scene.value.remove(scene.value.children[0])
    }

    scene.value.fog = null

    setupLighting(sceneConfig.lighting)
    buildEnvironment(sceneConfig.environment)

    targetGroup = createTarget3D()
    scene.value.add(targetGroup)

    camera.value.position.set(0, 2, 5)
    camera.value.lookAt(0, TARGET_Y, -TARGET_DISTANCE * SCENE_SCALE)
  }

  const addArrow = (arrow: THREE.Group) => {
    const id = arrowsMap.size
    arrowsMap.set(id, arrow)
    scene.value.add(arrow)
  }

  const removeArrow = (id: number) => {
    const arrow = arrowsMap.get(id)
    if (arrow) {
      scene.value.remove(arrow)
      disposeObject3D(arrow)
      arrowsMap.delete(id)
    }
  }

  const updateTarget3D = (position?: THREE.Vector3) => {
    if (!targetGroup) return
    if (position) {
      targetGroup.position.copy(position)
    }
  }

  const update = (dt: number) => {
    if (!renderer.value) return
    if (composer) {
      composer.render()
    } else {
      renderer.value.render(scene.value, camera.value)
    }
  }

  const startAnimationLoop = () => {
    if (!clock) return
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      const dt = clock!.getDelta()
      update(dt)
    }
    animate()
  }

  const stopAnimationLoop = () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = 0
    }
  }

  const dispose = () => {
    stopAnimationLoop()
    arrowsMap.forEach((arrow) => {
      scene.value.remove(arrow)
      disposeObject3D(arrow)
    })
    arrowsMap.clear()
    clearEnvironment()
    if (composer) {
      composer.dispose()
      composer = null
    }
    if (renderer.value) {
      renderer.value.dispose()
      renderer.value = null
    }
    clock = null
    canvasElement = null
  }

  onUnmounted(() => {
    dispose()
  })

  return {
    scene,
    camera,
    renderer,
    init,
    loadScene,
    addArrow,
    removeArrow,
    updateTarget3D,
    update,
    startAnimationLoop,
    stopAnimationLoop,
    dispose
  }
}
