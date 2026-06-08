import * as THREE from 'three'

export class SceneManager {
  constructor() {
    this.scene = null
    this.camera = null
    this.renderer = null
    this.clock = null
    
    this.ambientLight = null
    this.directionalLight = null
    this.moonLight = null
    this.hemiLight = null
    
    this.sky = null
    this.skyMaterial = null
    
    this.fog = null
    
    this.currentWeatherParams = {
      skyColor: new THREE.Color(0x87ceeb),
      ambientIntensity: 0.6,
      directionalIntensity: 1.0,
      fogDensity: 0.002,
      fogColor: new THREE.Color(0x87ceeb)
    }
    
    this.targetWeatherParams = { ...this.currentWeatherParams }
  }
  
  init() {
    this.scene = new THREE.Scene()
    this.clock = new THREE.Clock()
    
    this.setupCamera()
    this.setupRenderer()
    this.setupLights()
    this.setupSky()
    this.setupFog()
    
    this.scene.background = new THREE.Color(0x87ceeb)
  }
  
  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    )
    this.camera.position.set(60, 40, 60)
    this.camera.lookAt(0, 5, 0)
  }
  
  setupRenderer() {
    const canvas = document.getElementById('scene-canvas')
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true
    })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
  }
  
  setupLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(this.ambientLight)
    
    this.hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3d5c35, 0.4)
    this.scene.add(this.hemiLight)
    
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1.0)
    this.directionalLight.position.set(50, 100, 50)
    this.directionalLight.castShadow = true
    this.directionalLight.shadow.mapSize.width = 4096
    this.directionalLight.shadow.mapSize.height = 4096
    this.directionalLight.shadow.camera.near = 0.5
    this.directionalLight.shadow.camera.far = 500
    this.directionalLight.shadow.camera.left = -150
    this.directionalLight.shadow.camera.right = 150
    this.directionalLight.shadow.camera.top = 150
    this.directionalLight.shadow.camera.bottom = -150
    this.directionalLight.shadow.bias = -0.0001
    this.scene.add(this.directionalLight)
    
    this.moonLight = new THREE.DirectionalLight(0x6688cc, 0.0)
    this.moonLight.position.set(-50, 80, -50)
    this.moonLight.castShadow = true
    this.moonLight.shadow.mapSize.width = 2048
    this.moonLight.shadow.mapSize.height = 2048
    this.moonLight.shadow.camera.near = 0.5
    this.moonLight.shadow.camera.far = 500
    this.moonLight.shadow.camera.left = -150
    this.moonLight.shadow.camera.right = 150
    this.moonLight.shadow.camera.top = 150
    this.moonLight.shadow.camera.bottom = -150
    this.scene.add(this.moonLight)
  }
  
  setupSky() {
    const skyGeometry = new THREE.SphereGeometry(1000, 32, 32)
    this.skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(0x0077ff) },
        bottomColor: { value: new THREE.Color(0xffffff) },
        offset: { value: 33 },
        exponent: { value: 0.6 }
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
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    })
    
    this.sky = new THREE.Mesh(skyGeometry, this.skyMaterial)
    this.scene.add(this.sky)
  }
  
  setupFog() {
    this.fog = new THREE.FogExp2(0x87ceeb, 0.002)
    this.scene.fog = this.fog
  }
  
  setSkyColors(topColor, bottomColor) {
    if (this.skyMaterial) {
      this.skyMaterial.uniforms.topColor.value.copy(topColor)
      this.skyMaterial.uniforms.bottomColor.value.copy(bottomColor)
    }
    this.scene.background = topColor.clone().lerp(bottomColor, 0.5)
  }
  
  setFog(color, density) {
    if (this.fog) {
      this.fog.color.copy(color)
      this.fog.density = density
    }
  }
  
  setLightIntensity(ambient, directional, moon, hemi) {
    if (this.ambientLight) this.ambientLight.intensity = ambient
    if (this.directionalLight) this.directionalLight.intensity = directional
    if (this.moonLight) this.moonLight.intensity = moon
    if (this.hemiLight) this.hemiLight.intensity = hemi
  }
  
  setLightColors(sunColor, moonColor) {
    if (this.directionalLight) this.directionalLight.color.copy(sunColor)
    if (this.moonLight) this.moonLight.color.copy(moonColor)
  }
  
  updateSunPosition(azimuth, elevation) {
    const distance = 200
    const x = Math.cos(elevation) * Math.cos(azimuth) * distance
    const y = Math.sin(elevation) * distance
    const z = Math.cos(elevation) * Math.sin(azimuth) * distance
    
    this.directionalLight.position.set(x, y, z)
    this.directionalLight.target.position.set(0, 0, 0)
    this.directionalLight.target.updateMatrixWorld()
  }
  
  updateMoonPosition(azimuth, elevation) {
    const distance = 180
    const x = Math.cos(elevation) * Math.cos(azimuth) * distance
    const y = Math.sin(elevation) * distance
    const z = Math.cos(elevation) * Math.sin(azimuth) * distance
    
    this.moonLight.position.set(x, y, z)
    this.moonLight.target.position.set(0, 0, 0)
    this.moonLight.target.updateMatrixWorld()
  }
  
  render() {
    this.renderer.render(this.scene, this.camera)
  }
}
