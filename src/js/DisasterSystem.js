import * as THREE from 'three'

export class DisasterSystem {
  constructor(sceneManager, townBuilder) {
    this.sceneManager = sceneManager
    this.scene = null
    this.townBuilder = townBuilder
    
    this.currentDisaster = null
    this.disasterIntensity = 0
    
    this.tornado = null
    this.hail = null
    this.flood = null
    
    this.debrisParticles = []
    this.hailImpacts = []
    this.floatingDebris = []
  }
  
  init() {
    this.scene = this.sceneManager.scene
    this.createTornado()
    this.createHail()
    this.createFlood()
  }
  
  createTornado() {
    const tornadoGroup = new THREE.Group()
    tornadoGroup.visible = false
    
    const funnelCount = 5000
    const funnelGeometry = new THREE.BufferGeometry()
    const funnelPositions = new Float32Array(funnelCount * 3)
    const funnelVelocities = new Float32Array(funnelCount * 3)
    const funnelSizes = new Float32Array(funnelCount)
    const funnelPhases = new Float32Array(funnelCount)
    
    for (let i = 0; i < funnelCount; i++) {
      const height = Math.random()
      const angle = Math.random() * Math.PI * 2
      const radius = 2 + height * 15
      
      funnelPositions[i * 3] = Math.cos(angle) * radius
      funnelPositions[i * 3 + 1] = height * 60
      funnelPositions[i * 3 + 2] = Math.sin(angle) * radius
      
      funnelVelocities[i * 3] = (Math.random() - 0.5) * 2
      funnelVelocities[i * 3 + 1] = Math.random() * 2
      funnelVelocities[i * 3 + 2] = (Math.random() - 0.5) * 2
      
      funnelSizes[i] = 0.3 + Math.random() * 0.7
      funnelPhases[i] = Math.random() * Math.PI * 2
    }
    
    funnelGeometry.setAttribute('position', new THREE.BufferAttribute(funnelPositions, 3))
    funnelGeometry.setAttribute('velocity', new THREE.BufferAttribute(funnelVelocities, 3))
    funnelGeometry.setAttribute('size', new THREE.BufferAttribute(funnelSizes, 1))
    funnelGeometry.setAttribute('phase', new THREE.BufferAttribute(funnelPhases, 1))
    
    const funnelMaterial = new THREE.PointsMaterial({
      color: 0x5a5a6a,
      size: 0.8,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true
    })
    
    const funnel = new THREE.Points(funnelGeometry, funnelMaterial)
    tornadoGroup.add(funnel)
    
    const debrisCount = 2000
    const debrisGeometry = new THREE.BufferGeometry()
    const debrisPositions = new Float32Array(debrisCount * 3)
    const debrisVelocities = new Float32Array(debrisCount * 3)
    const debrisSizes = new Float32Array(debrisCount)
    const debrisRotations = new Float32Array(debrisCount * 3)
    
    for (let i = 0; i < debrisCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1 + Math.random() * 8
      
      debrisPositions[i * 3] = Math.cos(angle) * radius
      debrisPositions[i * 3 + 1] = Math.random() * 10
      debrisPositions[i * 3 + 2] = Math.sin(angle) * radius
      
      debrisVelocities[i * 3] = 0
      debrisVelocities[i * 3 + 1] = 0
      debrisVelocities[i * 3 + 2] = 0
      
      debrisSizes[i] = 0.1 + Math.random() * 0.3
      
      debrisRotations[i * 3] = Math.random() * Math.PI
      debrisRotations[i * 3 + 1] = Math.random() * Math.PI
      debrisRotations[i * 3 + 2] = Math.random() * Math.PI
    }
    
    debrisGeometry.setAttribute('position', new THREE.BufferAttribute(debrisPositions, 3))
    debrisGeometry.setAttribute('velocity', new THREE.BufferAttribute(debrisVelocities, 3))
    debrisGeometry.setAttribute('size', new THREE.BufferAttribute(debrisSizes, 1))
    debrisGeometry.setAttribute('rotation', new THREE.BufferAttribute(debrisRotations, 3))
    
    const debrisColors = [0x8b4513, 0x696969, 0x556b2f, 0x8b0000, 0x4a4a4a]
    const debrisColorArray = new Float32Array(debrisCount * 3)
    for (let i = 0; i < debrisCount; i++) {
      const color = new THREE.Color(debrisColors[Math.floor(Math.random() * debrisColors.length)])
      debrisColorArray[i * 3] = color.r
      debrisColorArray[i * 3 + 1] = color.g
      debrisColorArray[i * 3 + 2] = color.b
    }
    debrisGeometry.setAttribute('color', new THREE.BufferAttribute(debrisColorArray, 3))
    
    const debrisMaterial = new THREE.PointsMaterial({
      size: 0.4,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      vertexColors: true
    })
    
    const debris = new THREE.Points(debrisGeometry, debrisMaterial)
    tornadoGroup.add(debris)
    
    const tornadoCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 8, 60, 16, 32, true),
      new THREE.MeshBasicMaterial({
        color: 0x3a3a4a,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
      })
    )
    tornadoCore.position.y = 30
    tornadoGroup.add(tornadoCore)
    
    this.tornado = {
      group: tornadoGroup,
      funnel,
      debris,
      core: tornadoCore,
      position: new THREE.Vector3(0, 0, 0),
      targetPosition: new THREE.Vector3(0, 0, 0),
      rotationSpeed: 0,
      forwardSpeed: 0,
      active: false
    }
    
    this.scene.add(tornadoGroup)
  }
  
  createHail() {
    const hailGroup = new THREE.Group()
    hailGroup.visible = false
    
    const hailCount = 3000
    const hailGeometry = new THREE.BufferGeometry()
    const hailPositions = new Float32Array(hailCount * 3)
    const hailVelocities = new Float32Array(hailCount * 3)
    const hailSizes = new Float32Array(hailCount)
    const hailRotations = new Float32Array(hailCount * 3)
    const hailRotationSpeeds = new Float32Array(hailCount * 3)
    
    for (let i = 0; i < hailCount; i++) {
      hailPositions[i * 3] = (Math.random() - 0.5) * 200
      hailPositions[i * 3 + 1] = 50 + Math.random() * 100
      hailPositions[i * 3 + 2] = (Math.random() - 0.5) * 200
      
      hailVelocities[i * 3] = 0
      hailVelocities[i * 3 + 1] = -15 - Math.random() * 10
      hailVelocities[i * 3 + 2] = 0
      
      hailSizes[i] = 0.2 + Math.random() * 0.5
      
      hailRotations[i * 3] = Math.random() * Math.PI * 2
      hailRotations[i * 3 + 1] = Math.random() * Math.PI * 2
      hailRotations[i * 3 + 2] = Math.random() * Math.PI * 2
      
      hailRotationSpeeds[i * 3] = (Math.random() - 0.5) * 10
      hailRotationSpeeds[i * 3 + 1] = (Math.random() - 0.5) * 10
      hailRotationSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    
    hailGeometry.setAttribute('position', new THREE.BufferAttribute(hailPositions, 3))
    hailGeometry.setAttribute('velocity', new THREE.BufferAttribute(hailVelocities, 3))
    hailGeometry.setAttribute('size', new THREE.BufferAttribute(hailSizes, 1))
    hailGeometry.setAttribute('rotation', new THREE.BufferAttribute(hailRotations, 3))
    hailGeometry.setAttribute('rotationSpeed', new THREE.BufferAttribute(hailRotationSpeeds, 3))
    
    const hailMaterial = new THREE.PointsMaterial({
      color: 0xe8f4ff,
      size: 0.5,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    })
    
    const hailPoints = new THREE.Points(hailGeometry, hailMaterial)
    hailGroup.add(hailPoints)
    
    const iceGeo = new THREE.IcosahedronGeometry(1, 1)
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xe0f0ff,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
      metalness: 0.3
    })
    
    for (let i = 0; i < 200; i++) {
      const ice = new THREE.Mesh(iceGeo, iceMat.clone())
      const scale = 0.2 + Math.random() * 0.4
      ice.scale.setScalar(scale)
      ice.position.set(
        (Math.random() - 0.5) * 200,
        50 + Math.random() * 100,
        (Math.random() - 0.5) * 200
      )
      ice.userData.velocity = new THREE.Vector3(0, -15 - Math.random() * 10, 0)
      ice.userData.rotationSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5
      )
      ice.userData.isHail = true
      hailGroup.add(ice)
    }
    
    this.hail = {
      group: hailGroup,
      points: hailPoints,
      iceMeshes: hailGroup.children.filter(c => c.userData.isHail),
      active: false
    }
    
    this.scene.add(hailGroup)
  }
  
  createFlood() {
    const floodGroup = new THREE.Group()
    floodGroup.visible = false
    
    const waterGeometry = new THREE.PlaneGeometry(500, 500, 100, 100)
    const waterMaterial = new THREE.MeshStandardMaterial({
      color: 0x1565c0,
      transparent: true,
      opacity: 0.75,
      roughness: 0.1,
      metalness: 0.4,
      side: THREE.DoubleSide
    })
    
    const water = new THREE.Mesh(waterGeometry, waterMaterial)
    water.rotation.x = -Math.PI / 2
    water.position.y = -0.5
    water.receiveShadow = true
    floodGroup.add(water)
    
    const debrisCount = 100
    for (let i = 0; i < debrisCount; i++) {
      const debrisTypes = [
        { geo: new THREE.BoxGeometry(0.8, 0.1, 0.3), color: 0x8b4513 },
        { geo: new THREE.BoxGeometry(0.5, 0.1, 0.5), color: 0x696969 },
        { geo: new THREE.ConeGeometry(0.3, 1, 6), color: 0x556b2f },
        { geo: new THREE.SphereGeometry(0.25, 8, 8), color: 0x4a4a4a }
      ]
      
      const type = debrisTypes[Math.floor(Math.random() * debrisTypes.length)]
      const debris = new THREE.Mesh(type.geo, new THREE.MeshStandardMaterial({ color: type.color }))
      
      debris.position.set(
        (Math.random() - 0.5) * 150,
        0.1,
        (Math.random() - 0.5) * 150
      )
      
      debris.userData.floatOffset = Math.random() * Math.PI * 2
      debris.userData.floatSpeed = 0.5 + Math.random() * 1
      debris.userData.rotationSpeed = (Math.random() - 0.5) * 2
      debris.userData.driftDirection = new THREE.Vector3(
        Math.random() - 0.5,
        0,
        Math.random() - 0.5
      ).normalize()
      debris.userData.driftSpeed = 0.5 + Math.random() * 1
      
      floodGroup.add(debris)
      this.floatingDebris.push(debris)
    }
    
    const waveGeometry = new THREE.RingGeometry(1, 1.2, 32)
    const waveMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    })
    
    for (let i = 0; i < 50; i++) {
      const wave = new THREE.Mesh(waveGeometry, waveMaterial.clone())
      wave.rotation.x = -Math.PI / 2
      wave.position.set(
        (Math.random() - 0.5) * 150,
        0.02,
        (Math.random() - 0.5) * 150
      )
      wave.userData.expandSpeed = 0.5 + Math.random() * 0.5
      wave.userData.life = Math.random()
      floodGroup.add(wave)
    }
    
    this.flood = {
      group: floodGroup,
      water,
      waterMaterial,
      targetHeight: 0,
      currentHeight: 0,
      flowDirection: new THREE.Vector3(1, 0, 0.5).normalize(),
      flowSpeed: 0,
      active: false,
      waves: floodGroup.children.filter(c => c.geometry && c.geometry.type === 'RingGeometry')
    }
    
    this.scene.add(floodGroup)
  }
  
  startDisaster(type, intensity = 3) {
    if (this.currentDisaster) {
      this.stopDisaster()
    }
    
    this.currentDisaster = type
    this.disasterIntensity = Math.max(1, Math.min(5, intensity))
    
    switch(type) {
      case 'tornado':
        this.startTornado()
        break
      case 'hail':
        this.startHail()
        break
      case 'flood':
        this.startFlood()
        break
    }
  }
  
  stopDisaster() {
    if (!this.currentDisaster) return
    
    switch(this.currentDisaster) {
      case 'tornado':
        this.stopTornado()
        break
      case 'hail':
        this.stopHail()
        break
      case 'flood':
        this.stopFlood()
        break
    }
    
    this.currentDisaster = null
    this.disasterIntensity = 0
  }
  
  startTornado() {
    if (!this.tornado) return
    
    this.tornado.group.visible = true
    this.tornado.active = true
    
    const intensity = this.disasterIntensity
    this.tornado.rotationSpeed = 2 + intensity * 0.5
    this.tornado.forwardSpeed = 2 + intensity
    
    const startX = (Math.random() - 0.5) * 100
    const startZ = (Math.random() - 0.5) * 100
    this.tornado.position.set(startX, 0, startZ)
    this.tornado.targetPosition.set(startX, 0, startZ)
    this.tornado.group.position.copy(this.tornado.position)
    
    this.tornado.funnel.material.opacity = 0.4 + intensity * 0.1
    this.tornado.core.material.opacity = 0.1 + intensity * 0.05
    this.tornado.debris.material.opacity = 0.5 + intensity * 0.1
  }
  
  stopTornado() {
    if (!this.tornado) return
    this.tornado.active = false
    this.tornado.group.visible = false
  }
  
  startHail() {
    if (!this.hail) return
    
    this.hail.group.visible = true
    this.hail.active = true
    
    const intensity = this.disasterIntensity
    this.hail.points.material.opacity = 0.5 + intensity * 0.1
    
    const positions = this.hail.points.geometry.attributes.position.array
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 200
      positions[i + 1] = 50 + Math.random() * 100
      positions[i + 2] = (Math.random() - 0.5) * 200
    }
    this.hail.points.geometry.attributes.position.needsUpdate = true
    
    this.hail.iceMeshes.forEach(ice => {
      ice.position.set(
        (Math.random() - 0.5) * 200,
        50 + Math.random() * 100,
        (Math.random() - 0.5) * 200
      )
      ice.visible = Math.random() < (0.3 + intensity * 0.15)
    })
  }
  
  stopHail() {
    if (!this.hail) return
    this.hail.active = false
    this.hail.group.visible = false
  }
  
  startFlood() {
    if (!this.flood) return
    
    this.flood.group.visible = true
    this.flood.active = true
    
    const intensity = this.disasterIntensity
    this.flood.targetHeight = -0.5 + intensity * 1.5
    this.flood.flowSpeed = intensity * 0.5
    
    this.flood.waterMaterial.color.setHex(0x1565c0)
    this.flood.waterMaterial.opacity = 0.6 + intensity * 0.05
  }
  
  stopFlood() {
    if (!this.flood) return
    this.flood.targetHeight = -0.5
    this.flood.active = false
  }
  
  setDisasterIntensity(intensity) {
    this.disasterIntensity = Math.max(1, Math.min(5, intensity))
    
    if (!this.currentDisaster) return
    
    switch(this.currentDisaster) {
      case 'tornado':
        this.tornado.rotationSpeed = 2 + intensity * 0.5
        this.tornado.forwardSpeed = 2 + intensity
        this.tornado.funnel.material.opacity = 0.4 + intensity * 0.1
        this.tornado.core.material.opacity = 0.1 + intensity * 0.05
        this.tornado.debris.material.opacity = 0.5 + intensity * 0.1
        break
      case 'hail':
        this.hail.points.material.opacity = 0.5 + intensity * 0.1
        this.hail.iceMeshes.forEach(ice => {
          ice.visible = Math.random() < (0.3 + intensity * 0.15)
        })
        break
      case 'flood':
        this.flood.targetHeight = -0.5 + intensity * 1.5
        this.flood.flowSpeed = intensity * 0.5
        break
    }
  }
  
  createHailImpact(x, z, size) {
    const impactCount = Math.floor(5 + size * 10)
    const impactGeo = new THREE.BufferGeometry()
    const positions = new Float32Array(impactCount * 3)
    const velocities = new Float32Array(impactCount * 3)
    
    for (let i = 0; i < impactCount; i++) {
      positions[i * 3] = x + (Math.random() - 0.5) * 0.5
      positions[i * 3 + 1] = 0.1
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.5
      
      const angle = Math.random() * Math.PI * 2
      const speed = 2 + Math.random() * 4
      velocities[i * 3] = Math.cos(angle) * speed
      velocities[i * 3 + 1] = 3 + Math.random() * 5
      velocities[i * 3 + 2] = Math.sin(angle) * speed
    }
    
    impactGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    impactGeo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3))
    
    const impactMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    })
    
    const impact = new THREE.Points(impactGeo, impactMat)
    this.scene.add(impact)
    
    this.hailImpacts.push({
      mesh: impact,
      life: 1.0,
      maxLife: 1.0
    })
  }
  
  checkRoofCollision(x, z) {
    if (!this.townBuilder || !this.townBuilder.roofs) return false
    
    for (const roof of this.townBuilder.roofs) {
      const roofPos = roof.mesh.getWorldPosition(new THREE.Vector3())
      const dx = Math.abs(x - roofPos.x)
      const dz = Math.abs(z - roofPos.z)
      
      if (dx < 10 && dz < 10) {
        return true
      }
    }
    return false
  }
  
  update(delta) {
    if (this.currentDisaster === 'tornado' && this.tornado.active) {
      this.updateTornado(delta)
    }
    
    if (this.currentDisaster === 'hail' && this.hail.active) {
      this.updateHail(delta)
    }
    
    if (this.flood.active) {
      this.updateFlood(delta)
    }
    
    this.updateHailImpacts(delta)
  }
  
  updateTornado(delta) {
    const time = Date.now() * 0.001
    const intensity = this.disasterIntensity
    
    this.tornado.targetPosition.x += Math.sin(time * 0.5) * this.tornado.forwardSpeed * delta
    this.tornado.targetPosition.z += Math.cos(time * 0.3) * this.tornado.forwardSpeed * delta
    
    this.tornado.targetPosition.x = Math.max(-80, Math.min(80, this.tornado.targetPosition.x))
    this.tornado.targetPosition.z = Math.max(-80, Math.min(80, this.tornado.targetPosition.z))
    
    this.tornado.position.lerp(this.tornado.targetPosition, delta * 0.5)
    this.tornado.group.position.copy(this.tornado.position)
    
    const funnelPositions = this.tornado.funnel.geometry.attributes.position.array
    const funnelPhases = this.tornado.funnel.geometry.attributes.phase.array
    
    for (let i = 0; i < funnelPositions.length; i += 3) {
      const idx = i / 3
      const height = funnelPositions[i + 1] / 60
      const radius = 2 + height * (15 + intensity * 2)
      const angle = funnelPhases[idx] + time * this.tornado.rotationSpeed * (1 + height * 2)
      
      funnelPositions[i] = Math.cos(angle) * radius + Math.sin(time * 3 + idx) * 0.5
      funnelPositions[i + 2] = Math.sin(angle) * radius + Math.cos(time * 2 + idx) * 0.5
      funnelPositions[i + 1] += (0.5 + intensity * 0.2) * delta * 10
      
      if (funnelPositions[i + 1] > 60) {
        funnelPositions[i + 1] = 0
      }
    }
    this.tornado.funnel.geometry.attributes.position.needsUpdate = true
    
    const debrisPositions = this.tornado.debris.geometry.attributes.position.array
    const debrisVelocities = this.tornado.debris.geometry.attributes.velocity.array
    
    for (let i = 0; i < debrisPositions.length; i += 3) {
      const idx = i / 3
      const px = debrisPositions[i]
      const py = debrisPositions[i + 1]
      const pz = debrisPositions[i + 2]
      
      const dx = px
      const dz = pz
      const dist = Math.sqrt(dx * dx + dz * dz)
      const height = py / 60
      
      const angle = Math.atan2(dz, dx) + this.tornado.rotationSpeed * delta * 2
      const newRadius = Math.max(1, dist - delta * (5 - height * 3))
      
      debrisPositions[i] = Math.cos(angle) * newRadius
      debrisPositions[i + 2] = Math.sin(angle) * newRadius
      debrisPositions[i + 1] += (1 + height * 2 + intensity * 0.5) * delta * 8
      
      if (py > 60 || dist > 30) {
        const angle = Math.random() * Math.PI * 2
        const radius = 1 + Math.random() * 5
        debrisPositions[i] = Math.cos(angle) * radius
        debrisPositions[i + 1] = Math.random() * 2
        debrisPositions[i + 2] = Math.sin(angle) * radius
      }
    }
    this.tornado.debris.geometry.attributes.position.needsUpdate = true
    
    this.tornado.core.rotation.y += this.tornado.rotationSpeed * delta
    const coreScale = 1 + Math.sin(time * 2) * 0.1
    this.tornado.core.scale.set(coreScale, 1, coreScale)
  }
  
  updateHail(delta) {
    const gravity = -20
    const intensity = this.disasterIntensity
    
    const positions = this.hail.points.geometry.attributes.position.array
    const velocities = this.hail.points.geometry.attributes.velocity.array
    const sizes = this.hail.points.geometry.attributes.size.array
    
    for (let i = 0; i < positions.length; i += 3) {
      velocities[i + 1] += gravity * delta * (1 + intensity * 0.2)
      
      positions[i] += velocities[i] * delta
      positions[i + 1] += velocities[i + 1] * delta
      positions[i + 2] += velocities[i + 2] * delta
      
      if (positions[i + 1] < 0.1) {
        const size = sizes[i / 3]
        
        if (this.checkRoofCollision(positions[i], positions[i + 2])) {
          this.createHailImpact(positions[i], positions[i + 2], size)
        }
        
        positions[i + 1] = 80 + Math.random() * 70
        positions[i] = (Math.random() - 0.5) * 200
        positions[i + 2] = (Math.random() - 0.5) * 200
        velocities[i + 1] = -15 - Math.random() * 10 - intensity * 2
      }
    }
    this.hail.points.geometry.attributes.position.needsUpdate = true
    
    this.hail.iceMeshes.forEach(ice => {
      if (!ice.visible) return
      
      ice.userData.velocity.y += gravity * delta * 0.5
      ice.position.add(ice.userData.velocity.clone().multiplyScalar(delta))
      
      ice.rotation.x += ice.userData.rotationSpeed.x * delta
      ice.rotation.y += ice.userData.rotationSpeed.y * delta
      ice.rotation.z += ice.userData.rotationSpeed.z * delta
      
      if (ice.position.y < 0.5) {
        const size = ice.scale.x
        
        if (this.checkRoofCollision(ice.position.x, ice.position.z)) {
          this.createHailImpact(ice.position.x, ice.position.z, size)
        }
        
        ice.userData.velocity.y = -ice.userData.velocity.y * 0.6
        ice.position.y = 0.5
        
        if (Math.abs(ice.userData.velocity.y) < 2) {
          ice.position.set(
            (Math.random() - 0.5) * 200,
            80 + Math.random() * 70,
            (Math.random() - 0.5) * 200
          )
          ice.userData.velocity.set(0, -15 - Math.random() * 10, 0)
        }
      }
    })
  }
  
  updateFlood(delta) {
    const time = Date.now() * 0.001
    
    this.flood.currentHeight += (this.flood.targetHeight - this.flood.currentHeight) * delta * 0.3
    this.flood.water.position.y = this.flood.currentHeight
    
    const positions = this.flood.water.geometry.attributes.position.array
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]
      const z = positions[i + 2]
      positions[i + 1] = Math.sin(x * 0.1 + time * this.flood.flowSpeed) * 0.1 + 
                          Math.cos(z * 0.1 + time * this.flood.flowSpeed * 0.7) * 0.1
    }
    this.flood.water.geometry.attributes.position.needsUpdate = true
    this.flood.water.geometry.computeVertexNormals()
    
    this.flood.water.position.x += this.flood.flowDirection.x * this.flood.flowSpeed * delta * 0.5
    this.flood.water.position.z += this.flood.flowDirection.z * this.flood.flowSpeed * delta * 0.5
    
    if (Math.abs(this.flood.water.position.x) > 50) this.flood.water.position.x = 0
    if (Math.abs(this.flood.water.position.z) > 50) this.flood.water.position.z = 0
    
    this.floatingDebris.forEach(debris => {
      debris.position.y = this.flood.currentHeight + 0.1 + 
        Math.sin(time * debris.userData.floatSpeed + debris.userData.floatOffset) * 0.1
      
      debris.rotation.y += debris.userData.rotationSpeed * delta
      debris.rotation.x = Math.sin(time * debris.userData.floatSpeed * 0.5 + debris.userData.floatOffset) * 0.1
      debris.rotation.z = Math.cos(time * debris.userData.floatSpeed * 0.7 + debris.userData.floatOffset) * 0.1
      
      debris.position.x += debris.userData.driftDirection.x * debris.userData.driftSpeed * delta
      debris.position.z += debris.userData.driftDirection.z * debris.userData.driftSpeed * delta
      
      if (Math.abs(debris.position.x) > 80) debris.userData.driftDirection.x *= -1
      if (Math.abs(debris.position.z) > 80) debris.userData.driftDirection.z *= -1
    })
    
    this.flood.waves.forEach(wave => {
      wave.userData.life += delta * wave.userData.expandSpeed
      if (wave.userData.life > 1) {
        wave.userData.life = 0
        wave.position.set(
          (Math.random() - 0.5) * 150,
          this.flood.currentHeight + 0.02,
          (Math.random() - 0.5) * 150
        )
      }
      
      const scale = 1 + wave.userData.life * 5
      wave.scale.setScalar(scale)
      wave.material.opacity = 0.4 * (1 - wave.userData.life)
      wave.position.y = this.flood.currentHeight + 0.02
    })
    
    if (!this.flood.active && this.flood.currentHeight < -0.4) {
      this.flood.group.visible = false
    }
  }
  
  updateHailImpacts(delta) {
    for (let i = this.hailImpacts.length - 1; i >= 0; i--) {
      const impact = this.hailImpacts[i]
      impact.life -= delta
      
      const positions = impact.mesh.geometry.attributes.position.array
      const velocities = impact.mesh.geometry.attributes.velocity.array
      
      for (let j = 0; j < positions.length; j += 3) {
        velocities[j + 1] -= 15 * delta
        positions[j] += velocities[j] * delta
        positions[j + 1] += velocities[j + 1] * delta
        positions[j + 2] += velocities[j + 2] * delta
      }
      impact.mesh.geometry.attributes.position.needsUpdate = true
      
      impact.mesh.material.opacity = (impact.life / impact.maxLife) * 0.9
      
      if (impact.life <= 0) {
        this.scene.remove(impact.mesh)
        this.hailImpacts.splice(i, 1)
      }
    }
  }
  
  getFloodHeight() {
    return this.flood ? this.flood.currentHeight : -0.5
  }
  
  getDisasterInfo() {
    return {
      type: this.currentDisaster,
      intensity: this.disasterIntensity,
      active: this.currentDisaster !== null
    }
  }
}
