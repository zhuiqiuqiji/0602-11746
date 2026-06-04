import * as THREE from 'three'

export function disposeObject3D(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose()
      if (Array.isArray(child.material)) {
        child.material.forEach(mat => mat.dispose())
      } else {
        child.material?.dispose()
      }
    }
  })
}

export function createStandardMaterial(
  color: number,
  options: { roughness?: number; metalness?: number; transparent?: boolean; opacity?: number } = {}
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.7,
    metalness: options.metalness ?? 0.1,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0
  })
}

export function setMeshShadow(mesh: THREE.Mesh, cast: boolean = true, receive: boolean = true) {
  mesh.castShadow = cast
  mesh.receiveShadow = receive
}
