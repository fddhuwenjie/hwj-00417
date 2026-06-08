import * as THREE from 'three'

export class WeatherSystem {
  constructor(sceneManager) {
    this.sceneManager = sceneManager
    this.scene = null
    
    this.currentWeather = 'sunny'
    this.targetWeather = 'sunny'
    this.transitionProgress = 0
    this.transitionDuration = 30
    this.isTransitioning = false
    this.transitionCallback = null
    
    this.weatherParams = {
      sunny: {
        skyTop: new THREE.Color(0x1e90ff),
        skyBottom: new THREE.Color(0x87ceeb),
        fogColor: new THREE.Color(0x87ceeb),
        fogDensity: 0.002,
        ambientIntensity: 0.6,
        directionalIntensity: 1.2,
        temperature: 25,
        windSpeed: 5,
        humidity: 60,
        cloudAmount: 0.1
      },
      cloudy: {
        skyTop: new THREE.Color(0x6b7b8c),
        skyBottom: new THREE.Color(0x98a4b3),
        fogColor: new THREE.Color(0x8899aa),
        fogDensity: 0.005,
        ambientIntensity: 0.5,
        directionalIntensity: 0.6,
        temperature: 20,
        windSpeed: 8,
        humidity: 75,
        cloudAmount: 0.7
      },
      rainy: {
        skyTop: new THREE.Color(0x3a3a3a),
        skyBottom: new THREE.Color(0x5a5a5a),
        fogColor: new THREE.Color(0x4a4a4a),
        fogDensity: 0.008,
        ambientIntensity: 0.3,
        directionalIntensity: 0.3,
        temperature: 15,
        windSpeed: 12,
        humidity: 95,
        cloudAmount: 0.9
      },
      snowy: {
        skyTop: new THREE.Color(0xb0c4de),
        skyBottom: new THREE.Color(0xd0e0f0),
        fogColor: new THREE.Color(0xc0d0e0),
        fogDensity: 0.006,
        ambientIntensity: 0.4,
        directionalIntensity: 0.5,
        temperature: -5,
        windSpeed: 10,
        humidity: 80,
        cloudAmount: 0.5
      },
      foggy: {
        skyTop: new THREE.Color(0x888888),
        skyBottom: new THREE.Color(0xaaaaaa),
        fogColor: new THREE.Color(0xcccccc),
        fogDensity: 0.03,
        ambientIntensity: 0.35,
        directionalIntensity: 0.2,
        temperature: 12,
        windSpeed: 2,
        humidity: 90,
        cloudAmount: 0.3
      },
      sandstorm: {
        skyTop: new THREE.Color(0xc2956c),
        skyBottom: new THREE.Color(0xd4a574),
        fogColor: new THREE.Color(0xe8c49c),
        fogDensity: 0.02,
        ambientIntensity: 0.4,
        directionalIntensity: 0.4,
        temperature: 30,
        windSpeed: 25,
        humidity: 20,
        cloudAmount: 0.2
      }
    }
    
    this.currentParams = { ...this.weatherParams.sunny }
    
    this.clouds = null
    this.rain = null
    this.snow = null
    this.fog = null
    this.sand = null
    this.breathParticles = null
    this.ripples = []
    this.stars = null
    this.moon = null
    this.sunMesh = null
    this.godRays = null
    
    this.lightningTimer = 0
    this.lightningActive = false
    
    this.windDirection = new THREE.Vector3(1, 0, 0)
    
    this.townBuilder = null
  }
  
  init() {
    this.scene = this.sceneManager.scene
    this.createClouds()
    this.createRain()
    this.createSnow()
    this.createSand()
    this.createStars()
    this.createMoon()
    this.createSun()
    this.createBreathParticles()
    this.createGodRays()
    
    this.setWeather('sunny', 0)
  }
  
  setTownBuilder(townBuilder) {
    this.townBuilder = townBuilder
  }
  
  createClouds() {
    const cloudGeometry = new THREE.BufferGeometry()
    const cloudCount = 200
    const positions = new Float32Array(cloudCount * 3)
    const sizes = new Float32Array(cloudCount)
    
    for (let i = 0; i < cloudCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const radius = 30 + Math.random() * 100
      positions[i * 3] = Math.cos(theta) * radius
      positions[i * 3 + 1] = 40 + Math.random() * 30
      positions[i * 3 + 2] = Math.sin(theta) * radius
      sizes[i] = 5 + Math.random() * 15
    }
    
    cloudGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    cloudGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    
    const cloudMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 10,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true
    })
    
    this.clouds = new THREE.Points(cloudGeometry, cloudMaterial)
    this.scene.add(this.clouds)
  }
  
  createRain() {
    const rainCount = 8000
    const rainGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(rainCount * 3)
    const velocities = new Float32Array(rainCount)
    
    for (let i = 0; i < rainCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 300
      positions[i * 3 + 1] = Math.random() * 100 + 50
      positions[i * 3 + 2] = (Math.random() - 0.5) * 300
      velocities[i] = 0.5 + Math.random() * 0.5
    }
    
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    rainGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1))
    
    const rainMaterial = new THREE.PointsMaterial({
      color: 0xaaaaee,
      size: 0.3,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true
    })
    
    this.rain = new THREE.Points(rainGeometry, rainMaterial)
    this.rain.visible = false
    this.scene.add(this.rain)
  }
  
  createSnow() {
    const snowCount = 4000
    const snowGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(snowCount * 3)
    const velocities = new Float32Array(snowCount)
    const sizes = new Float32Array(snowCount)
    
    for (let i = 0; i < snowCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 300
      positions[i * 3 + 1] = Math.random() * 100 + 50
      positions[i * 3 + 2] = (Math.random() - 0.5) * 300
      velocities[i] = 0.1 + Math.random() * 0.2
      sizes[i] = 0.5 + Math.random() * 1
    }
    
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    snowGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1))
    snowGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    
    const snowMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true
    })
    
    this.snow = new THREE.Points(snowGeometry, snowMaterial)
    this.snow.visible = false
    this.scene.add(this.snow)
  }
  
  createSand() {
    const sandCount = 6000
    const sandGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(sandCount * 3)
    
    for (let i = 0; i < sandCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 300
      positions[i * 3 + 1] = Math.random() * 30
      positions[i * 3 + 2] = (Math.random() - 0.5) * 300
    }
    
    sandGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const sandMaterial = new THREE.PointsMaterial({
      color: 0xd4a574,
      size: 0.5,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true
    })
    
    this.sand = new THREE.Points(sandGeometry, sandMaterial)
    this.sand.visible = false
    this.scene.add(this.sand)
  }
  
  createStars() {
    const starCount = 2000
    const starGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(starCount * 3)
    
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      const radius = 800
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi)
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    }
    
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true
    })
    
    this.stars = new THREE.Points(starGeometry, starMaterial)
    this.scene.add(this.stars)
  }
  
  createMoon() {
    const moonGeometry = new THREE.SphereGeometry(15, 32, 32)
    const moonMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffee,
      transparent: true,
      opacity: 0
    })
    this.moon = new THREE.Mesh(moonGeometry, moonMaterial)
    this.scene.add(this.moon)
  }
  
  createSun() {
    const sunGeometry = new THREE.SphereGeometry(20, 32, 32)
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      transparent: true,
      opacity: 0.8
    })
    this.sunMesh = new THREE.Mesh(sunGeometry, sunMaterial)
    this.scene.add(this.sunMesh)
    
    const sunGlowGeometry = new THREE.SphereGeometry(30, 32, 32)
    const sunGlowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.3
    })
    const sunGlow = new THREE.Mesh(sunGlowGeometry, sunGlowMaterial)
    this.sunMesh.add(sunGlow)
  }
  
  createBreathParticles() {
    const breathCount = 200
    const breathGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(breathCount * 3)
    
    for (let i = 0; i < breathCount; i++) {
      positions[i * 3] = 0
      positions[i * 3 + 1] = 0
      positions[i * 3 + 2] = 0
    }
    
    breathGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const breathMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1,
      transparent: true,
      opacity: 0
    })
    
    this.breathParticles = new THREE.Points(breathGeometry, breathMaterial)
    this.breathParticles.visible = false
    this.scene.add(this.breathParticles)
  }
  
  createGodRays() {
    const rayGeometry = new THREE.ConeGeometry(10, 100, 32, 1, true)
    const rayMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffaa,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
    
    this.godRays = new THREE.Group()
    
    for (let i = 0; i < 5; i++) {
      const ray = new THREE.Mesh(rayGeometry, rayMaterial.clone())
      ray.rotation.x = -Math.PI / 2
      ray.position.set(
        (Math.random() - 0.5) * 60,
        50,
        (Math.random() - 0.5) * 60
      )
      this.godRays.add(ray)
    }
    
    this.godRays.visible = false
    this.scene.add(this.godRays)
  }
  
  createRipple(x, z) {
    const rippleGeometry = new THREE.RingGeometry(0.1, 0.5, 32)
    const rippleMaterial = new THREE.MeshBasicMaterial({
      color: 0x88aaff,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    })
    const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial)
    ripple.rotation.x = -Math.PI / 2
    ripple.position.set(x, 0.1, z)
    this.scene.add(ripple)
    
    this.ripples.push({
      mesh: ripple,
      life: 1.0,
      maxLife: 1.0,
      scale: 1
    })
  }
  
  setWeather(weather, duration = 30) {
    if (weather === this.currentWeather && !this.isTransitioning) return
    
    this.targetWeather = weather
    this.transitionDuration = duration > 0 ? duration : 0.1
    this.transitionProgress = 0
    this.isTransitioning = duration > 0
    
    this.transitionCallback = null
    
    if (!this.isTransitioning) {
      this.currentWeather = weather
      this.currentParams = { ...this.weatherParams[weather] }
      this.applyWeatherParams()
    }
  }
  
  applyWeatherParams() {
    const params = this.currentParams
    
    this.sceneManager.setSkyColors(params.skyTop, params.skyBottom)
    this.sceneManager.setFog(params.fogColor, params.fogDensity)
    
    const sunIntensity = params.directionalIntensity
    const moonIntensity = this.currentWeather === 'night' ? 0.3 : 0
    this.sceneManager.setLightIntensity(
      params.ambientIntensity,
      sunIntensity,
      moonIntensity,
      params.ambientIntensity * 0.5
    )
    
    this.updateParticleVisibility()
  }
  
  updateParticleVisibility() {
    const weather = this.currentWeather
    
    if (this.clouds) {
      const targetOpacity = this.weatherParams[weather].cloudAmount * 0.8
      this.clouds.material.opacity = THREE.MathUtils.lerp(
        this.clouds.material.opacity,
        targetOpacity,
        0.05
      )
    }
    
    if (this.rain) {
      this.rain.visible = weather === 'rainy'
      this.rain.material.opacity = weather === 'rainy' ? 0.6 : 0
    }
    
    if (this.snow) {
      this.snow.visible = weather === 'snowy'
      this.snow.material.opacity = weather === 'snowy' ? 0.8 : 0
    }
    
    if (this.sand) {
      this.sand.visible = weather === 'sandstorm'
      this.sand.material.opacity = weather === 'sandstorm' ? 0.6 : 0
    }
    
    if (this.breathParticles) {
      this.breathParticles.visible = weather === 'snowy'
      this.breathParticles.material.opacity = weather === 'snowy' ? 0.5 : 0
    }
    
    if (this.godRays) {
      this.godRays.visible = weather === 'sunny'
      this.godRays.children.forEach(ray => {
        ray.material.opacity = weather === 'sunny' ? 0.15 : 0
      })
    }
  }
  
  triggerLightning() {
    const flash = document.getElementById('lightning-flash')
    if (flash) {
      flash.classList.add('active')
      setTimeout(() => {
        flash.classList.remove('active')
      }, 100)
      
      setTimeout(() => {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const oscillator = audioCtx.createOscillator()
        const gainNode = audioCtx.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(audioCtx.destination)
        
        oscillator.frequency.value = 80
        oscillator.type = 'sawtooth'
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 2)
        
        oscillator.start(audioCtx.currentTime)
        oscillator.stop(audioCtx.currentTime + 2)
      }, 500)
    }
  }
  
  update(delta) {
    this.updateTransition(delta)
    this.updateClouds(delta)
    this.updateRain(delta)
    this.updateSnow(delta)
    this.updateSand(delta)
    this.updateBreathParticles(delta)
    this.updateRipples(delta)
    this.updateLightning(delta)
    this.updateGodRays(delta)
  }
  
  updateTransition(delta) {
    if (!this.isTransitioning) return
    
    this.transitionProgress += delta / this.transitionDuration
    
    if (this.transitionProgress >= 1) {
      this.transitionProgress = 1
      this.isTransitioning = false
      this.currentWeather = this.targetWeather
      this.currentParams = { ...this.weatherParams[this.targetWeather] }
      
      if (this.transitionCallback) {
        this.transitionCallback()
        this.transitionCallback = null
      }
    }
    
    const t = this.transitionProgress
    const fromParams = this.weatherParams[this.currentWeather]
    const toParams = this.weatherParams[this.targetWeather]
    
    for (const key in fromParams) {
      if (fromParams[key] instanceof THREE.Color) {
        this.currentParams[key] = fromParams[key].clone().lerp(toParams[key], t)
      } else if (typeof fromParams[key] === 'number') {
        this.currentParams[key] = THREE.MathUtils.lerp(fromParams[key], toParams[key], t)
      }
    }
    
    this.applyWeatherParams()
    
    if (this.townBuilder) {
      const snowAmount = this.targetWeather === 'snowy' ? t : (this.currentWeather === 'snowy' ? 1 - t : 0)
      this.townBuilder.setSnowAmount(snowAmount)
      
      const wetness = this.targetWeather === 'rainy' ? t : (this.currentWeather === 'rainy' ? 1 - t : 0)
      this.townBuilder.setWetness(wetness)
    }
  }
  
  updateClouds(delta) {
    if (!this.clouds) return
    
    const positions = this.clouds.geometry.attributes.position.array
    const windSpeed = this.currentParams.windSpeed
    
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += this.windDirection.x * windSpeed * delta * 0.5
      positions[i + 2] += this.windDirection.z * windSpeed * delta * 0.3
      
      if (positions[i] > 150) positions[i] = -150
      if (positions[i + 2] > 150) positions[i + 2] = -150
    }
    
    this.clouds.geometry.attributes.position.needsUpdate = true
  }
  
  updateRain(delta) {
    if (!this.rain || !this.rain.visible) return
    
    const positions = this.rain.geometry.attributes.position.array
    const velocities = this.rain.geometry.attributes.velocity.array
    const windSpeed = this.currentParams.windSpeed
    
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] -= velocities[i / 3] * 100 * delta
      positions[i] += this.windDirection.x * windSpeed * delta * 2
      positions[i + 2] += this.windDirection.z * windSpeed * delta
      
      if (positions[i + 1] < 0) {
        this.createRipple(positions[i], positions[i + 2])
        positions[i + 1] = 100 + Math.random() * 50
        positions[i] = (Math.random() - 0.5) * 300
        positions[i + 2] = (Math.random() - 0.5) * 300
      }
    }
    
    this.rain.geometry.attributes.position.needsUpdate = true
  }
  
  updateSnow(delta) {
    if (!this.snow || !this.snow.visible) return
    
    const positions = this.snow.geometry.attributes.position.array
    const velocities = this.snow.geometry.attributes.velocity.array
    const windSpeed = this.currentParams.windSpeed
    
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] -= velocities[i / 3] * 20 * delta
      positions[i] += Math.sin(Date.now() * 0.001 + i) * delta * 5
      positions[i] += this.windDirection.x * windSpeed * delta
      positions[i + 2] += this.windDirection.z * windSpeed * delta * 0.5
      
      if (positions[i + 1] < 0) {
        positions[i + 1] = 100 + Math.random() * 50
        positions[i] = (Math.random() - 0.5) * 300
        positions[i + 2] = (Math.random() - 0.5) * 300
      }
    }
    
    this.snow.geometry.attributes.position.needsUpdate = true
  }
  
  updateSand(delta) {
    if (!this.sand || !this.sand.visible) return
    
    const positions = this.sand.geometry.attributes.position.array
    const windSpeed = this.currentParams.windSpeed
    
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += this.windDirection.x * windSpeed * delta * 3
      positions[i + 2] += this.windDirection.z * windSpeed * delta * 2
      positions[i + 1] += Math.sin(Date.now() * 0.002 + i) * delta * 2
      
      if (positions[i] > 150) positions[i] = -150
      if (positions[i + 2] > 150) positions[i + 2] = -150
      if (positions[i + 1] < 0) positions[i + 1] = 30
      if (positions[i + 1] > 50) positions[i + 1] = 0
    }
    
    this.sand.geometry.attributes.position.needsUpdate = true
  }
  
  updateBreathParticles(delta) {
    if (!this.breathParticles || !this.breathParticles.visible) return
    
    const positions = this.breathParticles.geometry.attributes.position.array
    
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] += delta * 2
      positions[i] += (Math.random() - 0.5) * delta * 0.5
      positions[i + 2] += (Math.random() - 0.5) * delta * 0.5
      
      if (positions[i + 1] > 5) {
        positions[i] = 0
        positions[i + 1] = 0
        positions[i + 2] = 0
      }
    }
    
    this.breathParticles.geometry.attributes.position.needsUpdate = true
  }
  
  updateRipples(delta) {
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const ripple = this.ripples[i]
      ripple.life -= delta
      ripple.scale += delta * 2
      
      ripple.mesh.scale.setScalar(ripple.scale)
      ripple.mesh.material.opacity = (ripple.life / ripple.maxLife) * 0.6
      
      if (ripple.life <= 0) {
        this.scene.remove(ripple.mesh)
        this.ripples.splice(i, 1)
      }
    }
  }
  
  updateLightning(delta) {
    if (this.currentWeather === 'rainy' || this.targetWeather === 'rainy') {
      this.lightningTimer -= delta
      
      if (this.lightningTimer <= 0) {
        this.triggerLightning()
        this.lightningTimer = 3 + Math.random() * 7
      }
    }
  }
  
  updateGodRays(delta) {
    if (this.godRays && this.godRays.visible) {
      this.godRays.children.forEach((ray, index) => {
        ray.rotation.z += delta * 0.1
        ray.material.opacity = 0.1 + Math.sin(Date.now() * 0.001 + index) * 0.05
      })
    }
  }
  
  updateSunMoonPosition(sunAzimuth, sunElevation, moonAzimuth, moonElevation, delta = 0) {
    const sunDistance = 300
    if (this.sunMesh) {
      this.sunMesh.position.set(
        Math.cos(sunElevation) * Math.cos(sunAzimuth) * sunDistance,
        Math.sin(sunElevation) * sunDistance,
        Math.cos(sunElevation) * Math.sin(sunAzimuth) * sunDistance
      )
      this.sunMesh.material.opacity = Math.max(0, Math.sin(sunElevation)) * 0.8
    }
    
    const moonDistance = 250
    if (this.moon) {
      this.moon.position.set(
        Math.cos(moonElevation) * Math.cos(moonAzimuth) * moonDistance,
        Math.sin(moonElevation) * moonDistance,
        Math.cos(moonElevation) * Math.sin(moonAzimuth) * moonDistance
      )
      this.moon.material.opacity = Math.max(0, Math.sin(moonElevation)) * 0.9
    }
    
    if (this.stars) {
      this.stars.material.opacity = sunElevation < 0 ? 0.8 : 0
      this.stars.rotation.y += delta * 0.01
    }
  }
  
  getEnvironmentData() {
    return {
      temperature: this.currentParams.temperature,
      windSpeed: this.currentParams.windSpeed,
      humidity: this.currentParams.humidity
    }
  }
}
