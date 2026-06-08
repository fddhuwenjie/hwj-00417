import * as THREE from 'three'

export class TownBuilder {
  constructor(sceneManager) {
    this.sceneManager = sceneManager
    this.scene = null
    
    this.townGroup = new THREE.Group()
    this.buildings = []
    this.trees = []
    this.roofs = []
    this.lake = null
    this.lakeMaterial = null
    this.ground = null
    this.groundMaterial = null
    this.roadMaterial = null
    this.streetLights = []
    this.buildingLights = []
    
    this.snowAmount = 0
    this.isFrozen = false
  }
  
  build() {
    this.scene = this.sceneManager.scene
    this.scene.add(this.townGroup)
    
    this.createGround()
    this.createRoads()
    this.createBuildings()
    this.createTrees()
    this.createLake()
    this.createMountains()
    this.createStreetLights()
  }
  
  createGround() {
    const groundGeometry = new THREE.PlaneGeometry(500, 500, 50, 50)
    
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    gradient.addColorStop(0, '#4a7c39')
    gradient.addColorStop(0.5, '#3d6630')
    gradient.addColorStop(1, '#2d4d24')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)
    
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 60 + 30}, ${Math.random() * 80 + 80}, ${Math.random() * 40 + 20}, 0.3)`
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 3 + 1, 0, Math.PI * 2)
      ctx.fill()
    }
    
    const grassTexture = new THREE.CanvasTexture(canvas)
    grassTexture.wrapS = THREE.RepeatWrapping
    grassTexture.wrapT = THREE.RepeatWrapping
    grassTexture.repeat.set(20, 20)
    
    this.groundMaterial = new THREE.MeshStandardMaterial({
      map: grassTexture,
      roughness: 0.9,
      metalness: 0.1
    })
    
    this.ground = new THREE.Mesh(groundGeometry, this.groundMaterial)
    this.ground.rotation.x = -Math.PI / 2
    this.ground.receiveShadow = true
    this.townGroup.add(this.ground)
  }
  
  createRoads() {
    const roadCanvas = document.createElement('canvas')
    roadCanvas.width = 512
    roadCanvas.height = 512
    const rctx = roadCanvas.getContext('2d')
    
    rctx.fillStyle = '#333'
    rctx.fillRect(0, 0, 512, 512)
    
    rctx.strokeStyle = '#ffff00'
    rctx.lineWidth = 8
    rctx.setLineDash([30, 20])
    rctx.beginPath()
    rctx.moveTo(256, 0)
    rctx.lineTo(256, 512)
    rctx.stroke()
    
    const roadTexture = new THREE.CanvasTexture(roadCanvas)
    roadTexture.wrapS = THREE.RepeatWrapping
    roadTexture.wrapT = THREE.RepeatWrapping
    roadTexture.repeat.set(1, 10)
    
    this.roadMaterial = new THREE.MeshStandardMaterial({
      map: roadTexture,
      roughness: 0.8
    })
    
    const mainRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 200),
      this.roadMaterial
    )
    mainRoad.rotation.x = -Math.PI / 2
    mainRoad.position.y = 0.01
    mainRoad.receiveShadow = true
    this.townGroup.add(mainRoad)
    
    const roadTexture2 = roadTexture.clone()
    roadTexture2.repeat.set(10, 1)
    const roadMaterial2 = new THREE.MeshStandardMaterial({
      map: roadTexture2,
      roughness: 0.8
    })
    
    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 12),
      roadMaterial2
    )
    crossRoad.rotation.x = -Math.PI / 2
    crossRoad.position.y = 0.01
    crossRoad.receiveShadow = true
    this.townGroup.add(crossRoad)
  }
  
  createBuildings() {
    const buildingConfigs = [
      { x: -30, z: -20, width: 15, height: 20, depth: 15, color: 0x8b4513 },
      { x: -30, z: 10, width: 12, height: 15, depth: 12, color: 0xdeb887 },
      { x: -30, z: 35, width: 18, height: 25, depth: 18, color: 0xd2691e },
      { x: 30, z: -25, width: 14, height: 18, depth: 14, color: 0xbc8f8f },
      { x: 30, z: 5, width: 16, height: 22, depth: 16, color: 0x708090 },
      { x: 30, z: 35, width: 13, height: 16, depth: 13, color: 0x9e9e9e },
      { x: 0, z: -40, width: 20, height: 30, depth: 15, color: 0x4a4a4a },
      { x: 0, z: 40, width: 22, height: 28, depth: 18, color: 0x6d4c41 }
    ]
    
    buildingConfigs.forEach(config => {
      this.createBuilding(config)
    })
  }
  
  createBuilding(config) {
    const buildingGroup = new THREE.Group()
    
    const bodyGeometry = new THREE.BoxGeometry(config.width, config.height, config.depth)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: 0.7
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = config.height / 2
    body.castShadow = true
    body.receiveShadow = true
    buildingGroup.add(body)
    
    const roofHeight = 5
    const roofGeometry = new THREE.ConeGeometry(config.width * 0.8, roofHeight, 4)
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b0000,
      roughness: 0.6
    })
    const roof = new THREE.Mesh(roofGeometry, roofMaterial)
    roof.position.y = config.height + roofHeight / 2
    roof.rotation.y = Math.PI / 4
    roof.castShadow = true
    buildingGroup.add(roof)
    
    this.roofs.push({ mesh: roof, originalColor: roofMaterial.color.clone() })
    
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x87ceeb,
      emissive: 0x1a1a2e,
      emissiveIntensity: 0
    })
    
    const windowRows = Math.floor(config.height / 4)
    const windowCols = Math.floor(config.width / 5)
    
    for (let row = 0; row < windowRows; row++) {
      for (let col = 0; col < windowCols; col++) {
        const w = 2
        const h = 2.5
        const windowGeom = new THREE.PlaneGeometry(w, h)
        const windowMesh = new THREE.Mesh(windowGeom, windowMaterial.clone())
        
        windowMesh.position.set(
          (col - windowCols / 2 + 0.5) * 4,
          row * 4 + 3,
          config.depth / 2 + 0.01
        )
        buildingGroup.add(windowMesh)
        this.buildingLights.push({
          mesh: windowMesh,
          material: windowMesh.material,
          baseEmissive: new THREE.Color(0xffff88),
          nightEmissive: new THREE.Color(0xffffaa)
        })
        
        const windowMesh2 = windowMesh.clone()
        windowMesh2.position.z = -config.depth / 2 - 0.01
        windowMesh2.rotation.y = Math.PI
        buildingGroup.add(windowMesh2)
        this.buildingLights.push({
          mesh: windowMesh2,
          material: windowMesh2.material,
          baseEmissive: new THREE.Color(0xffff88),
          nightEmissive: new THREE.Color(0xffffaa)
        })
      }
    }
    
    buildingGroup.position.set(config.x, 0, config.z)
    this.townGroup.add(buildingGroup)
    this.buildings.push({
      group: buildingGroup,
      bodyMesh: body,
      bodyMaterial: bodyMaterial,
      originalColor: bodyMaterial.color.clone(),
      height: config.height
    })
  }
  
  createTrees() {
    const treePositions = [
      { x: -45, z: -30 }, { x: -45, z: -10 }, { x: -45, z: 10 },
      { x: -45, z: 30 }, { x: -45, z: 50 },
      { x: 45, z: -30 }, { x: 45, z: -10 }, { x: 45, z: 10 },
      { x: 45, z: 30 }, { x: 45, z: 50 },
      { x: -15, z: -50 }, { x: 15, z: -50 },
      { x: -15, z: 55 }, { x: 15, z: 55 },
      { x: -60, z: 0 }, { x: 60, z: 0 },
      { x: -20, z: -15 }, { x: 20, z: -15 },
      { x: -20, z: 25 }, { x: 20, z: 25 }
    ]
    
    treePositions.forEach(pos => {
      this.createTree(pos.x, pos.z)
    })
  }
  
  createTree(x, z) {
    const treeGroup = new THREE.Group()
    
    const trunkHeight = 4 + Math.random() * 3
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, trunkHeight, 8)
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.9
    })
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial)
    trunk.position.y = trunkHeight / 2
    trunk.castShadow = true
    trunk.receiveShadow = true
    treeGroup.add(trunk)
    
    const foliageLayers = 3
    for (let i = 0; i < foliageLayers; i++) {
      const radius = (3 - i) * 1.5 + 1
      const height = 4
      const foliageGeometry = new THREE.ConeGeometry(radius, height, 8)
      const foliageMaterial = new THREE.MeshStandardMaterial({
        color: 0x228b22,
        roughness: 0.8
      })
      const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial)
      foliage.position.y = trunkHeight + i * 2.5 + height / 2
      foliage.castShadow = true
      foliage.receiveShadow = true
      treeGroup.add(foliage)
      
      this.trees.push({
        mesh: foliage,
        material: foliageMaterial,
        originalColor: foliageMaterial.color.clone(),
        isFoliage: true
      })
    }
    
    treeGroup.position.set(x, 0, z)
    this.townGroup.add(treeGroup)
    
    this.trees.push({
      mesh: trunk,
      material: trunkMaterial,
      originalColor: trunkMaterial.color.clone(),
      isFoliage: false
    })
  }
  
  createLake() {
    const lakeGeometry = new THREE.CircleGeometry(25, 64)
    
    this.lakeMaterial = new THREE.MeshStandardMaterial({
      color: 0x1e90ff,
      transparent: true,
      opacity: 0.85,
      roughness: 0.1,
      metalness: 0.3
    })
    
    this.lake = new THREE.Mesh(lakeGeometry, this.lakeMaterial)
    this.lake.rotation.x = -Math.PI / 2
    this.lake.position.set(-55, 0.05, -55)
    this.lake.receiveShadow = true
    this.townGroup.add(this.lake)
  }
  
  createMountains() {
    const mountainGroup = new THREE.Group()
    
    const mountainPositions = [
      { x: -200, z: -150, height: 80, radius: 60 },
      { x: 100, z: -180, height: 100, radius: 70 },
      { x: 200, z: -100, height: 70, radius: 50 },
      { x: -150, z: 180, height: 90, radius: 65 },
      { x: 50, z: 200, height: 85, radius: 60 },
      { x: 200, z: 150, height: 75, radius: 55 },
      { x: -220, z: 0, height: 95, radius: 65 },
      { x: 230, z: -20, height: 88, radius: 60 }
    ]
    
    mountainPositions.forEach(pos => {
      const mountainGeometry = new THREE.ConeGeometry(pos.radius, pos.height, 8)
      const mountainMaterial = new THREE.MeshStandardMaterial({
        color: 0x6b6b6b,
        roughness: 0.9
      })
      const mountain = new THREE.Mesh(mountainGeometry, mountainMaterial)
      mountain.position.set(pos.x, pos.height / 2, pos.z)
      mountain.castShadow = true
      mountain.receiveShadow = true
      mountainGroup.add(mountain)
      
      const snowCapGeometry = new THREE.ConeGeometry(pos.radius * 0.4, pos.height * 0.3, 8)
      const snowCapMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.8
      })
      const snowCap = new THREE.Mesh(snowCapGeometry, snowCapMaterial)
      snowCap.position.set(pos.x, pos.height * 0.85, pos.z)
      mountainGroup.add(snowCap)
    })
    
    this.townGroup.add(mountainGroup)
  }
  
  createStreetLights() {
    const lightPositions = [
      { x: -20, z: 0 }, { x: 20, z: 0 },
      { x: 0, z: -25 }, { x: 0, z: 25 },
      { x: -35, z: -5 }, { x: 35, z: -5 },
      { x: -35, z: 20 }, { x: 35, z: 20 }
    ]
    
    lightPositions.forEach(pos => {
      const poleGeometry = new THREE.CylinderGeometry(0.15, 0.2, 6, 8)
      const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 })
      const pole = new THREE.Mesh(poleGeometry, poleMaterial)
      pole.position.set(pos.x, 3, pos.z)
      pole.castShadow = true
      this.townGroup.add(pole)
      
      const armGeometry = new THREE.BoxGeometry(1.5, 0.1, 0.1)
      const arm = new THREE.Mesh(armGeometry, poleMaterial)
      arm.position.set(pos.x + 0.75, 5.8, pos.z)
      this.townGroup.add(arm)
      
      const lampGeometry = new THREE.SphereGeometry(0.4, 16, 16)
      const lampMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffaa,
        emissive: 0xffffaa,
        emissiveIntensity: 0
      })
      const lamp = new THREE.Mesh(lampGeometry, lampMaterial)
      lamp.position.set(pos.x + 1.5, 5.6, pos.z)
      this.townGroup.add(lamp)
      
      const spotLight = new THREE.PointLight(0xffffaa, 0, 20, 0.5)
      spotLight.position.set(pos.x + 1.5, 5.5, pos.z)
      spotLight.castShadow = true
      spotLight.shadow.mapSize.width = 1024
      spotLight.shadow.mapSize.height = 1024
      this.townGroup.add(spotLight)
      
      this.streetLights.push({
        light: spotLight,
        lampMesh: lamp,
        lampMaterial: lampMaterial
      })
    })
  }
  
  setLightsEnabled(enabled) {
    this.streetLights.forEach(sl => {
      sl.light.intensity = enabled ? 1.5 : 0
      sl.lampMaterial.emissiveIntensity = enabled ? 2 : 0
    })
    
    this.buildingLights.forEach(bl => {
      bl.material.emissive.copy(enabled ? bl.nightEmissive : new THREE.Color(0x1a1a2e))
      bl.material.emissiveIntensity = enabled ? 0.8 : 0
    })
  }
  
  setSnowAmount(amount) {
    this.snowAmount = amount
    
    if (this.groundMaterial) {
      const snowColor = new THREE.Color(0xffffff)
      const originalGroundColor = new THREE.Color(0x4a7c39)
      const mixedColor = originalGroundColor.clone().lerp(snowColor, amount)
      this.groundMaterial.color.copy(mixedColor)
    }
    
    this.trees.forEach(tree => {
      if (tree.isFoliage) {
        const snowColor = new THREE.Color(0xffffff)
        tree.material.color.copy(tree.originalColor.clone().lerp(snowColor, amount))
      }
    })
    
    this.buildings.forEach(building => {
      const snowColor = new THREE.Color(0xf0f0f0)
      building.bodyMaterial.color.copy(
        building.originalColor.clone().lerp(snowColor, amount * 0.3)
      )
    })
    
    this.roofs.forEach(roof => {
      const snowColor = new THREE.Color(0xffffff)
      roof.mesh.material.color.copy(
        roof.originalColor.clone().lerp(snowColor, amount)
      )
    })
    
    if (this.lakeMaterial) {
      if (amount > 0.5) {
        this.lakeMaterial.color.setHex(0xe8f4f8)
        this.lakeMaterial.opacity = 0.95
        this.lakeMaterial.roughness = 0.3
        this.isFrozen = true
      } else {
        this.lakeMaterial.color.setHex(0x1e90ff)
        this.lakeMaterial.opacity = 0.85
        this.lakeMaterial.roughness = 0.1
        this.isFrozen = false
      }
    }
  }
  
  setWetness(amount) {
    if (this.groundMaterial) {
      this.groundMaterial.roughness = 0.9 - amount * 0.5
      this.groundMaterial.metalness = 0.1 + amount * 0.3
    }
    
    if (this.roadMaterial) {
      this.roadMaterial.roughness = 0.8 - amount * 0.4
    }
    
    if (this.lakeMaterial && !this.isFrozen) {
      this.lakeMaterial.opacity = 0.85 + amount * 0.1
    }
  }
  
  update(delta) {
    if (this.lake && !this.isFrozen) {
      this.lake.rotation.z += delta * 0.1
    }
  }
}
