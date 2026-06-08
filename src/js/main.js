import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SceneManager } from './SceneManager.js'
import { TownBuilder } from './TownBuilder.js'
import { WeatherSystem } from './WeatherSystem.js'
import { TimeSystem } from './TimeSystem.js'
import { UIController } from './UIController.js'
import { DisasterSystem } from './DisasterSystem.js'
import { RecordingSystem } from './RecordingSystem.js'
import { FPSController } from './FPSController.js'

class MainApp {
  constructor() {
    this.sceneManager = new SceneManager()
    this.townBuilder = new TownBuilder(this.sceneManager)
    this.weatherSystem = new WeatherSystem(this.sceneManager)
    this.timeSystem = new TimeSystem(this.sceneManager, this.weatherSystem)
    this.disasterSystem = new DisasterSystem(this.sceneManager, this.townBuilder)
    this.uiController = new UIController(this)
    this.recordingSystem = null
    this.fpsController = null
    
    this.init()
  }
  
  init() {
    this.sceneManager.init()
    this.townBuilder.build()
    this.weatherSystem.init()
    this.timeSystem.init()
    this.disasterSystem.init()
    this.uiController.init()
    
    this.recordingSystem = new RecordingSystem(this)
    this.fpsController = new FPSController(this)
    this.fpsController.init()
    
    this.timeSystem.setTime(12)
    this.weatherSystem.setWeather('sunny', 0)
    
    this.setupControls()
    this.animate()
    
    window.addEventListener('resize', () => this.onWindowResize())
  }
  
  setupControls() {
    this.controls = new OrbitControls(
      this.sceneManager.camera,
      this.sceneManager.renderer.domElement
    )
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.maxPolarAngle = Math.PI / 2 - 0.1
    this.controls.minDistance = 10
    this.controls.maxDistance = 200
    this.controls.target.set(0, 5, 0)
  }
  
  setCameraView(view) {
    const camera = this.sceneManager.camera
    const controls = this.controls
    
    switch(view) {
      case 'default':
        camera.position.set(60, 40, 60)
        controls.target.set(0, 5, 0)
        break
      case 'top':
        camera.position.set(0, 150, 0.1)
        controls.target.set(0, 0, 0)
        break
      case 'street':
        camera.position.set(20, 5, 20)
        controls.target.set(0, 3, 0)
        break
    }
    controls.update()
  }
  
  animate() {
    requestAnimationFrame(() => this.animate())
    
    const delta = this.sceneManager.clock.getDelta()
    
    if (this.controls && this.controls.enabled) {
      this.controls.update()
    }
    
    this.timeSystem.update(delta)
    this.weatherSystem.update(delta)
    this.townBuilder.update(delta)
    this.disasterSystem.update(delta)
    this.recordingSystem.update()
    this.fpsController.update(delta)
    this.uiController.update()
    
    this.sceneManager.render()
  }
  
  onWindowResize() {
    this.sceneManager.camera.aspect = window.innerWidth / window.innerHeight
    this.sceneManager.camera.updateProjectionMatrix()
    this.sceneManager.renderer.setSize(window.innerWidth, window.innerHeight)
  }
}

const app = new MainApp()
export default app
