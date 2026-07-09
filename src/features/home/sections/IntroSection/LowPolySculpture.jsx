import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const facetPalette = [
  0xf4f4f4,
  0xe8e8e8,
  0xd6d6d6,
  0xb8b8b8,
  0x929292,
  0x6f6f6f,
  0x454545,
  0x232323,
  0x161616,
]

const shards = [
  {
    points: [
      [-0.38, 0.54, 0.52],
      [0.52, 0.26, 0.3],
      [4.42, 1.28, 0.1],
      [0.66, -0.34, -0.22],
      [-0.04, 0.12, -0.62],
    ],
    color: 0,
  },
  {
    points: [
      [-0.92, -0.12, 0.42],
      [-0.42, -0.78, 0.18],
      [-4.24, -0.58, 0.34],
      [-0.72, 0.46, -0.32],
      [-0.2, -0.02, -0.72],
    ],
    color: 8,
  },
  {
    points: [
      [-1.34, 0.46, -0.18],
      [-0.08, 0.92, -0.1],
      [-1.68, 4.04, -0.5],
      [-2.78, 3.64, 0.1],
      [-1.86, 0.2, 0.42],
    ],
    color: 3,
  },
  {
    points: [
      [0.56, 0.48, -0.28],
      [1.42, 0.78, -0.44],
      [2.08, 2.2, -0.82],
      [0.08, 1.48, -0.74],
      [0.78, 0.18, 0.18],
    ],
    color: 4,
  },
  {
    points: [
      [0.98, -0.42, -0.2],
      [1.9, -0.78, -0.34],
      [3.82, -0.4, -0.64],
      [1.78, -1.62, -0.62],
      [1.18, -0.82, 0.34],
    ],
    color: 7,
  },
  {
    points: [
      [0.38, -1.0, 0.12],
      [1.0, -1.28, -0.08],
      [1.54, -3.44, -0.44],
      [-0.16, -1.82, -0.5],
      [0.34, -1.28, 0.54],
    ],
    color: 5,
  },
  {
    points: [
      [-0.9, -0.82, -0.1],
      [-1.62, -1.14, -0.26],
      [-2.34, -3.16, -0.34],
      [-0.48, -1.92, -0.56],
      [-1.12, -1.2, 0.46],
    ],
    color: 8,
  },
  {
    points: [
      [-1.8, -0.42, -0.34],
      [-2.3, -0.72, -0.58],
      [-3.48, -2.34, -0.72],
      [-1.42, -1.12, -0.88],
      [-1.92, -0.84, 0.18],
    ],
    color: 7,
  },
  {
    points: [
      [1.5, -1.16, -0.22],
      [2.12, -1.64, -0.42],
      [3.58, -2.02, -0.52],
      [1.7, -2.3, -0.66],
      [1.86, -1.58, 0.16],
    ],
    color: 6,
  },
  {
    points: [
      [0.88, 0.52, 0.26],
      [1.42, 0.88, 0.08],
      [2.08, 1.68, -0.16],
      [0.74, 1.1, -0.46],
      [1.08, 0.5, -0.42],
    ],
    color: 2,
  },
]

function makeMaterial(color, roughness = 0.86) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.02,
    flatShading: true,
    side: THREE.DoubleSide,
  })
}

function createCore(materials) {
  const vertices = [
    [-1.6, 0.1, 0.1],
    [-0.78, 1.25, 0.38],
    [0.34, 1.55, -0.18],
    [1.34, 0.74, 0.2],
    [1.48, -0.58, -0.22],
    [0.38, -1.44, 0.28],
    [-0.98, -1.04, -0.35],
    [-0.18, 0.02, 1.3],
    [0.36, 0.16, -1.38],
    [-0.58, 1.84, -0.92],
    [1.12, -1.32, -0.96],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z))

  const faces = [
    [0, 1, 7, 2],
    [1, 9, 2],
    [2, 3, 7],
    [3, 4, 7],
    [4, 5, 7],
    [5, 6, 7],
    [6, 0, 7],
    [0, 8, 1],
    [1, 8, 9],
    [2, 9, 8],
    [2, 8, 3],
    [3, 8, 4],
    [4, 8, 10],
    [4, 10, 5],
    [5, 10, 6],
    [6, 10, 0],
    [0, 10, 8],
  ]

  const positions = []
  const normals = []
  const geometry = new THREE.BufferGeometry()
  let vertexOffset = 0

  faces.forEach((face, faceIndex) => {
    const anchor = vertices[face[0]]

    for (let index = 1; index < face.length - 1; index += 1) {
      const triangle = [anchor, vertices[face[index]], vertices[face[index + 1]]]
      const normal = new THREE.Triangle(...triangle).getNormal(new THREE.Vector3())

      triangle.forEach((vertex) => {
        positions.push(vertex.x, vertex.y, vertex.z)
        normals.push(normal.x, normal.y, normal.z)
      })

      geometry.addGroup(vertexOffset, 3, faceIndex % materials.length)
      vertexOffset += 3
    }
  })

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.computeBoundingSphere()

  return new THREE.Mesh(geometry, materials)
}

function createShard({ points }, material) {
  const vertices = points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  const faces = [
    [0, 1, 2],
    [0, 2, 3],
    [0, 4, 1],
    [1, 4, 2],
    [2, 4, 3],
    [3, 4, 0],
  ]
  const positions = []
  const normals = []
  const geometry = new THREE.BufferGeometry()

  faces.forEach((face) => {
    const triangle = face.map((index) => vertices[index])
    const normal = new THREE.Triangle(...triangle).getNormal(new THREE.Vector3())

    triangle.forEach((vertex) => {
      positions.push(vertex.x, vertex.y, vertex.z)
      normals.push(normal.x, normal.y, normal.z)
    })
  })

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.computeBoundingSphere()

  return new THREE.Mesh(geometry, material)
}

export function LowPolySculpture() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    const scene = new THREE.Scene()
    scene.background = null

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    camera.position.set(0, 0.05, 10.6)

    let renderer

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      mount.dataset.webglUnavailable = 'true'
      return () => {
        delete mount.dataset.webglUnavailable
      }
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0xf7f7f5, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const sculpture = new THREE.Group()
    sculpture.rotation.set(-0.2, -0.28, -0.08)
    sculpture.scale.setScalar(0.82)
    scene.add(sculpture)

    const materials = facetPalette.map((color, index) => makeMaterial(color, index < 2 ? 0.72 : 0.92))
    const core = createCore(materials)
    core.scale.set(1.28, 1.08, 0.98)
    sculpture.add(core)

    shards.forEach((shard) => {
      sculpture.add(createShard(shard, materials[shard.color]))
    })

    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 1.48))

    const key = new THREE.DirectionalLight(0xffffff, 4.2)
    key.position.set(-3.2, 3.8, 4.4)
    scene.add(key)

    const rim = new THREE.DirectionalLight(0xffffff, 1.8)
    rim.position.set(5.2, -1.6, 2.2)
    scene.add(rim)

    const pointer = new THREE.Vector2(0, 0)
    const target = new THREE.Vector2(0, 0)

    const resize = () => {
      const { clientWidth, clientHeight } = mount
      renderer.setSize(clientWidth, clientHeight)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }

    const onPointerMove = (event) => {
      const rect = mount.getBoundingClientRect()
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    }

    resize()
    window.addEventListener('resize', resize)
    mount.addEventListener('pointermove', onPointerMove)

    let frameId = 0
    const clock = new THREE.Clock()

    const render = () => {
      const elapsed = clock.getElapsedTime()
      pointer.lerp(target, 0.055)
      sculpture.rotation.y = -0.28 + Math.sin(elapsed * 0.32) * 0.11 + pointer.x * 0.18
      sculpture.rotation.x = -0.2 + Math.cos(elapsed * 0.24) * 0.06 - pointer.y * 0.12
      sculpture.rotation.z = -0.08 + Math.sin(elapsed * 0.18) * 0.04
      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(render)
    }

    render()

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      mount.removeEventListener('pointermove', onPointerMove)
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
      materials.forEach((material) => material.dispose())
      sculpture.children.forEach((child) => child.geometry?.dispose())
      renderer.dispose()
    }
  }, [])

  return <div ref={mountRef} className="low-poly-sculpture" aria-label="Three.js low-poly sculpture" />
}
