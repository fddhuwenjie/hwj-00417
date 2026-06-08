import * as THREE from 'three'

export class FPSController {
  constructor(app) {
    this.app = app
    this.sceneManager = app.sceneManager
    this.weatherSystem = app.weatherSystem
    this.disasterSystem = app.disasterSystem
    
    this.isActive = false
    this.camera = null
    
    this.position = new THREE.Vector3(0, 1.7, 30)
    this.rotation = new THREE.Euler(0, 0, 0, 'YXZ')
    
    this.moveSpeed = 15
    this.baseMoveSpeed = 15
    this.mouseSensitivity = 0.002
    
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false
    }
    
    this.isPointerLocked = false
    
    this.walkBobOffset = 0
    this.walkBobSpeed = 8
    this.walkBobAmount = 0.08
    this.isWalking = false
    
    this.rainDrops = null
    this.postProcessing = {
      rainEffect: false,
      sandstormEffect: false,
      blurAmount: 0
    }
    
    this.savedCameraPosition = new THREE.Vector3()
    this.savedControlsTarget = new THREE.Vector3()
    
    this.onExitCallback = null
    
    this.boundKeyDown = this.onKeyDown.bind(this)
    this.boundKeyUp = this.onKeyUp.bind(this)
    this.boundMouseMove = this.onMouseMove.bind(this)
    this.boundPointerLockChange = this.onPointerLockChange.bind(this)
    this.boundClick = this.onClick.bind(this)
    this.boundContextMenu = this.onContextMenu.bind(this)
  }
  
  init() {
    this.camera = this.sceneManager.camera
    this.createRainEffect()
    this.createSandstormEffect()
  }
  
  createRainEffect() {
    const dropCount = 50
    const dropGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(dropCount * 3)
    const sizes = new Float32Array(dropCount)
    const opacities = new Float32Array(dropCount)
    
    for (let i = 0; i < dropCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2
      positions[i * 3 + 2] = -0.5 - Math.random() * 0.5
      
      sizes[i] = 0.01 + Math.random() * 0.02
      opacities[i] = 0.3 + Math.random() * 0.4
    }
    
    dropGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    dropGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    dropGeometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1))
    
    const dropMaterial = new THREE.PointsMaterial({
      color: 0xaaccff,
      size: 0.02,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      depthWrite: false
    })
    
    this.rainDrops = new THREE.Points(dropGeometry, dropMaterial)
    this.rainDrops.visible = false
  }
  
  createSandstormEffect() {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext('2d')
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, 'rgba(232, 196, 156, 0)')
    gradient.addColorStop(0.5, 'rgba(232, 196, 156, 0.3)')
    gradient.addColorStop(1, 'rgba(210, 165, 116, 0.7)')
    
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
    
    this.sandstormTexture = new THREE.CanvasTexture(canvas)
    
    const vignetteMaterial = new THREE.MeshBasicMaterial({
      map: this.sandstormTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
    
    this.sandstormVignette = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      vignetteMaterial
    )
    this.sandstormVignette.position.z = -0.51
    this.sandstormVignette.visible = false
  }
  
  enter() {
    if (this.isActive) return
    
    this.savedCameraPosition.copy(this.camera.position)
    if (this.app.controls) {
      this.savedControlsTarget.copy(this.app.controls.target)
    }
    
    this.position.set(0, 1.7, 30)
    this.rotation.set(0, 0, 0)
    
    this.camera.position.copy(this.position)
    this.camera.rotation.copy(this.rotation)
    
    if (this.app.controls) {
      this.app.controls.enabled = false
    }
    
    this.isActive = true
    
    this.addEventListeners()
    
    setTimeout(() => {
      this.requestPointerLock()
    }, 100)
    
    this.showCrosshair()
    this.showControlsHint()
  }
  
  exit() {
    if (!this.isActive) return
    
    this.isActive = false
    this.isPointerLocked = false
    
    this.removeEventListeners()
    
    if (document.pointerLockElement) {
      document.exitPointerLock()
    }
    
    if (this.app.controls) {
      this.app.controls.enabled = true
      this.camera.position.copy(this.savedCameraPosition)
      this.app.controls.target.copy(this.savedControlsTarget)
      this.app.controls.update()
    }
    
    this.hideCrosshair()
    this.hideControlsHint()
    
    if (this.rainDrops) {
      this.rainDrops.visible = false
      this.rainDrops.material.opacity = 0
    }
    if (this.sandstormVignette) {
      this.sandstormVignette.visible = false
      this.sandstormVignette.material.opacity = 0
    }
    
    if (this.onExitCallback) {
      this.onExitCallback()
    }
  }
  
  addEventListeners() {
    document.addEventListener('keydown', this.boundKeyDown)
    document.addEventListener('keyup', this.boundKeyUp)
    document.addEventListener('mousemove', this.boundMouseMove)
    document.addEventListener('pointerlockchange', this.boundPointerLockChange)
    document.addEventListener('click', this.boundClick)
    document.addEventListener('contextmenu', this.boundContextMenu)
  }
  
  removeEventListeners() {
    document.removeEventListener('keydown', this.boundKeyDown)
    document.removeEventListener('keyup', this.boundKeyUp)
    document.removeEventListener('mousemove', this.boundMouseMove)
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange)
    document.removeEventListener('click', this.boundClick)
    document.removeEventListener('contextmenu', this.boundContextMenu)
  }
  
  requestPointerLock() {
    const canvas = this.sceneManager.renderer.domElement
    canvas.requestPointerLock()
  }
  
  onPointerLockChange() {
    this.isPointerLocked = document.pointerLockElement === this.sceneManager.renderer.domElement
    
    if (this.isPointerLocked) {
      this.hideControlsHint()
    }
  }
  
  onClick() {
    if (this.isActive && !this.isPointerLocked) {
      this.requestPointerLock()
    }
  }
  
  onContextMenu(e) {
    if (this.isActive) {
      e.preventDefault()
    }
  }
  
  onKeyDown(e) {
    if (!this.isActive) return
    
    switch(e.code) {
      case 'KeyW':
        this.keys.forward = true
        break
      case 'KeyS':
        this.keys.backward = true
        break
      case 'KeyA':
        this.keys.left = true
        break
      case 'KeyD':
        this.keys.right = true
        break
      case 'Escape':
        this.exit()
        break
    }
  }
  
  onKeyUp(e) {
    if (!this.isActive) return
    
    switch(e.code) {
      case 'KeyW':
        this.keys.forward = false
        break
      case 'KeyS':
        this.keys.backward = false
        break
      case 'KeyA':
        this.keys.left = false
        break
      case 'KeyD':
        this.keys.right = false
        break
    }
  }
  
  onMouseMove(e) {
    if (!this.isActive || !this.isPointerLocked) return
    
    this.rotation.y -= e.movementX * this.mouseSensitivity
    this.rotation.x -= e.movementY * this.mouseSensitivity
    
    this.rotation.x = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.rotation.x))
  }
  
  update(delta) {
    if (!this.isActive) return
    
    this.updateWeatherEffects(delta)
    this.updateMovement(delta)
    this.updateCamera(delta)
  }
  
  updateWeatherEffects(delta) {
    const currentWeather = this.weatherSystem.currentWeather
    const floodHeight = this.disasterSystem ? this.disasterSystem.getFloodHeight() : -0.5
    
    let speedMultiplier = 1
    let targetRainOpacity = 0
    let targetSandOpacity = 0
    let targetBlur = 0
    
    switch(currentWeather) {
      case 'rainy':
        speedMultiplier = 0.9
        targetRainOpacity = 0.8
        targetBlur = 0.3
        break
      case 'snowy':
        speedMultiplier = 0.6
        targetBlur = 0.1
        break
      case 'foggy':
        speedMultiplier = 0.8
        targetBlur = 0.2
        break
      case 'sandstorm':
        speedMultiplier = 0.7
        targetSandOpacity = 0.9
        targetBlur = 0.5
        break
      case 'cloudy':
        speedMultiplier = 0.95
        break
    }
    
    if (floodHeight > 0) {
      speedMultiplier *= Math.max(0.3, 1 - floodHeight * 0.3)
    }
    
    this.moveSpeed = this.baseMoveSpeed * speedMultiplier
    
    if (this.rainDrops) {
      this.rainDrops.material.opacity += (targetRainOpacity - this.rainDrops.material.opacity) * delta * 3
      this.rainDrops.visible = this.rainDrops.material.opacity > 0.01
      
      if (this.rainDrops.visible) {
        const positions = this.rainDrops.geometry.attributes.position.array
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 1] -= delta * 5
          if (positions[i + 1] < -1) {
            positions[i + 1] = 1
            positions[i] = (Math.random() - 0.5) * 2
            positions[i + 2] = -0.5 - Math.random() * 0.5
          }
        }
        this.rainDrops.geometry.attributes.position.needsUpdate = true
      }
    }
    
    if (this.sandstormVignette) {
      this.sandstormVignette.material.opacity += (targetSandOpacity - this.sandstormVignette.material.opacity) * delta * 3
      this.sandstormVignette.visible = this.sandstormVignette.material.opacity > 0.01
      
      if (this.sandstormVignette.visible) {
        const time = Date.now() * 0.001
        this.sandstormVignette.material.map.offset.x = Math.sin(time * 0.5) * 0.1
        this.sandstormVignette.material.map.offset.y = Math.cos(time * 0.3) * 0.1
      }
    }
    
    this.postProcessing.blurAmount += (targetBlur - this.postProcessing.blurAmount) * delta * 2
    
    if (this.postProcessing.blurAmount > 0.01) {
      this.applyBlurEffect()
    } else {
      this.removeBlurEffect()
    }
  }
  
  applyBlurEffect() {
    const canvas = this.sceneManager.renderer.domElement
    canvas.style.filter = `blur(${this.postProcessing.blurAmount * 5}px)`
  }
  
  removeBlurEffect() {
    const canvas = this.sceneManager.renderer.domElement
    canvas.style.filter = ''
  }
  
  updateMovement(delta) {
    this.isWalking = this.keys.forward || this.keys.backward || this.keys.left || this.keys.right
    
    if (!this.isWalking) return
    
    const direction = new THREE.Vector3()
    const forward = new THREE.Vector3(
      -Math.sin(this.rotation.y),
      0,
      -Math.cos(this.rotation.y)
    )
    const right = new THREE.Vector3(
      Math.cos(this.rotation.y),
      0,
      -Math.sin(this.rotation.y)
    )
    
    if (this.keys.forward) direction.add(forward)
    if (this.keys.backward) direction.sub(forward)
    if (this.keys.right) direction.add(right)
    if (this.keys.left) direction.sub(right)
    
    if (direction.length() > 0) {
      direction.normalize()
      direction.multiplyScalar(this.moveSpeed * delta)
      
      this.position.add(direction)
      
      this.position.x = Math.max(-120, Math.min(120, this.position.x))
      this.position.z = Math.max(-120, Math.min(120, this.position.z))
      
      const floodHeight = this.disasterSystem ? this.disasterSystem.getFloodHeight() : -0.5
      const minHeight = Math.max(1.7, floodHeight + 1.7)
      this.position.y = minHeight
    }
  }
  
  updateCamera(delta) {
    if (this.isWalking) {
      this.walkBobOffset += delta * this.walkBobSpeed
    } else {
      this.walkBobOffset += (0 - this.walkBobOffset) * delta * 5
    }
    
    const bobY = Math.sin(this.walkBobOffset) * this.walkBobAmount
    const bobX = Math.cos(this.walkBobOffset * 0.5) * this.walkBobAmount * 0.5
    
    this.camera.position.set(
      this.position.x + bobX,
      this.position.y + bobY,
      this.position.z
    )
    
    this.camera.rotation.copy(this.rotation)
    
    if (this.rainDrops && this.rainDrops.visible) {
      this.camera.add(this.rainDrops)
      this.rainDrops.position.set(0, 0, 0)
    }
    
    if (this.sandstormVignette && this.sandstormVignette.visible) {
      this.camera.add(this.sandstormVignette)
    }
  }
  
  showCrosshair() {
    let crosshair = document.getElementById('fps-crosshair')
    if (!crosshair) {
      crosshair = document.createElement('div')
      crosshair.id = 'fps-crosshair'
      crosshair.innerHTML = `
        <div class="crosshair-h"></div>
        <div class="crosshair-v"></div>
        <div class="crosshair-dot"></div>
      `
      document.body.appendChild(crosshair)
    }
    crosshair.style.display = 'block'
  }
  
  hideCrosshair() {
    const crosshair = document.getElementById('fps-crosshair')
    if (crosshair) {
      crosshair.style.display = 'none'
    }
  }
  
  showControlsHint() {
    let hint = document.getElementById('fps-hint')
    if (!hint) {
      hint = document.createElement('div')
      hint.id = 'fps-hint'
      hint.className = 'fps-hint'
      hint.innerHTML = `
        <h3>🎮 第一人称模式</h3>
        <p><strong>W A S D</strong> - 移动</p>
        <p><strong>鼠标</strong> - 视角</p>
        <p><strong>ESC</strong> - 退出</p>
        <p class="click-hint">点击画面锁定鼠标</p>
      `
      document.body.appendChild(hint)
    }
    hint.style.display = 'block'
  }
  
  hideControlsHint() {
    const hint = document.getElementById('fps-hint')
    if (hint) {
      hint.style.display = 'none'
    }
  }
  
  getPosition() {
    return this.position.clone()
  }
  
  setOnExitCallback(callback) {
    this.onExitCallback = callback
  }
}
