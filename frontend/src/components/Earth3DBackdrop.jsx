import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const MONITORING_HUBS = [
  { lat: 13.08, lon: 80.27 },  // Chennai
  { lat: 9.93, lon: 76.27 },   // Kochi
  { lat: 12.97, lon: 77.59 },  // Bengaluru
  { lat: 17.69, lon: 83.22 },  // Visakhapatnam
  { lat: 19.08, lon: 72.88 },  // Mumbai
  { lat: 28.61, lon: 77.21 },  // Delhi
  { lat: 1.35, lon: 103.82 },  // Singapore
  { lat: 35.68, lon: 139.69 }, // Tokyo
  { lat: 51.51, lon: -0.13 },  // London
  { lat: 40.71, lon: -74.01 }, // New York
  { lat: -33.87, lon: 151.21 },// Sydney
  { lat: 25.20, lon: 55.27 },  // Dubai
]

function latLonToVec3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function createEarthTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  // Deep midnight purple ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#13092b')
  grad.addColorStop(0.5, '#0e0720')
  grad.addColorStop(1, '#140a2e')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 512)

  // Subtle geospatial graticule
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.10)'
  ctx.lineWidth = 0.8
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 512)
    ctx.stroke()
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1024, y)
    ctx.stroke()
  }

  // Stylized continental silhouettes in royal violet with golden rim
  const continents = [
    // Americas
    [[210, 95], [290, 110], [315, 165], [275, 225], [295, 275], [345, 325], [325, 420], [290, 445], [265, 355], [235, 255], [185, 165]],
    // Europe + Africa
    [[475, 95], [565, 90], [585, 145], [545, 185], [580, 235], [595, 305], [555, 395], [515, 390], [495, 300], [465, 230], [470, 155]],
    // Asia + India
    [[585, 85], [785, 85], [845, 145], [810, 215], [745, 240], [720, 285], [690, 245], [645, 235], [600, 185]],
    // Australia
    [[795, 315], [875, 320], [885, 375], [820, 390], [785, 355]],
  ]

  continents.forEach((poly) => {
    ctx.beginPath()
    poly.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.closePath()
    ctx.fillStyle = 'rgba(76, 44, 133, 0.72)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)'
    ctx.lineWidth = 1.4
    ctx.stroke()
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createCloudTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, 512, 256)

  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256
    const r = 18 + (i % 24)
    const g = ctx.createRadialGradient(x, y, 2, x, y, r)
    g.addColorStop(0, 'rgba(233, 213, 255, 0.16)')
    g.addColorStop(1, 'rgba(233, 213, 255, 0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export default function Earth3DBackdrop({ opacityClass = 'opacity-75' }) {
  const mountRef = useRef(null)
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const lowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || window.innerWidth < 640
    if (reducedMotion || lowEnd) {
      setSupported(false)
      return
    }

    const container = mountRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setSupported(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(container.clientWidth, container.clientHeight)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100)
    camera.position.set(-0.6, 0.35, 5.1)

    // Lighting: Royal Purple ambient + Warm Golden key light
    scene.add(new THREE.AmbientLight(0x9f7aea, 1.15))
    const goldLight = new THREE.DirectionalLight(0xfacc15, 1.65)
    goldLight.position.set(5, 3, 4)
    scene.add(goldLight)
    const rimLight = new THREE.DirectionalLight(0x7c3aed, 1.1)
    rimLight.position.set(-5, -2, -3)
    scene.add(rimLight)

    const globeGroup = new THREE.Group()
    globeGroup.position.set(1.15, -0.05, 0)
    scene.add(globeGroup)

    // 1. Earth Sphere
    const earthTex = createEarthTexture()
    const earthGeo = new THREE.SphereGeometry(1.55, 48, 48)
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.18,
    })
    const earthMesh = new THREE.Mesh(earthGeo, earthMat)
    globeGroup.add(earthMesh)

    // 2. Atmospheric Cloud Layer
    const cloudTex = createCloudTexture()
    const cloudGeo = new THREE.SphereGeometry(1.59, 40, 40)
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat)
    globeGroup.add(cloudMesh)

    // 3. Purple Atmospheric Halo
    const atmoGeo = new THREE.SphereGeometry(1.70, 40, 40)
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    })
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat))

    // 4. Golden Monitoring Hubs + Satellite Connection Arcs
    const hubGeo = new THREE.SphereGeometry(0.028, 12, 12)
    const hubMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    const hubVectors = MONITORING_HUBS.map((h) => {
      const v = latLonToVec3(h.lat, h.lon, 1.565)
      const dot = new THREE.Mesh(hubGeo, hubMat)
      dot.position.copy(v)
      globeGroup.add(dot)
      return v
    })

    const arcMat = new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.35 })
    for (let i = 0; i < hubVectors.length - 1; i += 2) {
      const start = hubVectors[i]
      const end = hubVectors[(i + 3) % hubVectors.length]
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.95)
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32))
      globeGroup.add(new THREE.Line(arcGeo, arcMat))
    }

    // 5. Orbital Rings & Satellites
    const orbitGeo = new THREE.TorusGeometry(2.05, 0.006, 8, 96)
    const orbitMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.25 })
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat)
    orbitRing.rotation.x = Math.PI / 2.6
    orbitRing.rotation.y = 0.35
    globeGroup.add(orbitRing)

    const satMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }))
    orbitRing.add(satMesh)

    // 6. Golden Star/Particle Field
    const starCount = 400
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 12
      starPositions[i * 3 + 2] = -2 - Math.random() * 8
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMat = new THREE.PointsMaterial({ color: 0xfde68a, size: 0.032, transparent: true, opacity: 0.55 })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    let frameId = 0
    let angle = 0
    const animate = () => {
      if (!document.hidden) {
        angle += 0.0035
        globeGroup.rotation.y += 0.0018
        cloudMesh.rotation.y += 0.0007
        satMesh.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, 0)
        stars.rotation.y += 0.0002
        renderer.render(scene, camera)
      }
      frameId = requestAnimationFrame(animate)
    }
    animate()

    const handleResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      earthTex.dispose()
      cloudTex.dispose()
      earthGeo.dispose()
      earthMat.dispose()
      cloudGeo.dispose()
      cloudMat.dispose()
      atmoGeo.dispose()
      atmoMat.dispose()
      hubGeo.dispose()
      hubMat.dispose()
      arcMat.dispose()
      orbitGeo.dispose()
      orbitMat.dispose()
      starGeo.dispose()
      starMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  if (!supported) return null

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none fixed inset-0 z-0 hidden dark:block ${opacityClass}`}
      aria-hidden="true"
    />
  )
}
