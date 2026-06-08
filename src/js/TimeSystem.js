import * as THREE from 'three'

export class TimeSystem {
  constructor(sceneManager, weatherSystem) {
    this.sceneManager = sceneManager
    this.weatherSystem = weatherSystem
    this.scene = null
    
    this.currentTime = 12
    this.targetTime = 12
    this.isNight = false
    
    this.townBuilder = null
    
    this.timeColors = {
      midnight: {
        skyTop: new THREE.Color(0x0a0a2e),
        skyBottom: new THREE.Color(0x1a1a3e),
        sunColor: new THREE.Color(0x000000),
        ambient: 0.1,
        directional: 0,
        fogColor: new THREE.Color(0x1a1a3e)
      },
      dawn: {
        skyTop: new THREE.Color(0xff7f50),
        skyBottom: new THREE.Color(0xffd700),
        sunColor: new THREE.Color(0xff8c00),
        ambient: 0.3,
        directional: 0.5,
        fogColor: new THREE.Color(0xffb366)
      },
      morning: {
        skyTop: new THREE.Color(0x4da6ff),
        skyBottom: new THREE.Color(0xb3d9ff),
        sunColor: new THREE.Color(0xfffacd),
        ambient: 0.5,
        directional: 0.9,
        fogColor: new THREE.Color(0xb3d9ff)
      },
      noon: {
        skyTop: new THREE.Color(0x1e90ff),
        skyBottom: new THREE.Color(0x87ceeb),
        sunColor: new THREE.Color(0xffffff),
        ambient: 0.6,
        directional: 1.2,
        fogColor: new THREE.Color(0x87ceeb)
      },
      afternoon: {
        skyTop: new THREE.Color(0x3399ff),
        skyBottom: new THREE.Color(0x99ccff),
        sunColor: new THREE.Color(0xfffacd),
        ambient: 0.55,
        directional: 1.0,
        fogColor: new THREE.Color(0x99ccff)
      },
      sunset: {
        skyTop: new THREE.Color(0x9932cc),
        skyBottom: new THREE.Color(0xff6347),
        sunColor: new THREE.Color(0xff4500),
        ambient: 0.35,
        directional: 0.6,
        fogColor: new THREE.Color(0xff8c69)
      },
      dusk: {
        skyTop: new THREE.Color(0x483d8b),
        skyBottom: new THREE.Color(0x708090),
        sunColor: new THREE.Color(0x8b0000),
        ambient: 0.2,
        directional: 0.2,
        fogColor: new THREE.Color(0x5c5c8a)
      },
      night: {
        skyTop: new THREE.Color(0x0a0a2e),
        skyBottom: new THREE.Color(0x1a1a3e),
        sunColor: new THREE.Color(0x000000),
        ambient: 0.1,
        directional: 0,
        fogColor: new THREE.Color(0x1a1a3e)
      }
    }
  }
  
  init() {
    this.scene = this.sceneManager.scene
    this.setTime(12)
  }
  
  setTownBuilder(townBuilder) {
    this.townBuilder = townBuilder
  }
  
  setTime(hours, animate = false) {
    this.targetTime = hours % 24
    if (!animate) {
      this.currentTime = this.targetTime
      this.updateTimeColors()
      this.updateSunMoonPosition()
      this.updateLights()
    }
  }
  
  getTime() {
    return this.currentTime
  }
  
  getTimeString() {
    const hours = Math.floor(this.currentTime)
    const minutes = Math.floor((this.currentTime - hours) * 60)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
  }
  
  getTimePeriod() {
    const t = this.currentTime
    if (t < 4 || t >= 22) return 'midnight'
    if (t < 6) return 'dawn'
    if (t < 9) return 'morning'
    if (t < 15) return 'noon'
    if (t < 17) return 'afternoon'
    if (t < 19) return 'sunset'
    if (t < 21) return 'dusk'
    return 'night'
  }
  
  getTimePeriodColor() {
    const t = this.currentTime
    let period1, period2, blend
    
    if (t < 4 || t >= 22) {
      period1 = 'midnight'
      period2 = 'midnight'
      blend = 0
    } else if (t < 6) {
      period1 = t < 5 ? 'midnight' : 'dawn'
      period2 = 'dawn'
      blend = (t - 4) / 2
    } else if (t < 9) {
      period1 = 'dawn'
      period2 = 'morning'
      blend = (t - 6) / 3
    } else if (t < 15) {
      period1 = 'morning'
      period2 = 'noon'
      blend = (t - 9) / 6
    } else if (t < 17) {
      period1 = 'noon'
      period2 = 'afternoon'
      blend = (t - 15) / 2
    } else if (t < 19) {
      period1 = 'afternoon'
      period2 = 'sunset'
      blend = (t - 17) / 2
    } else if (t < 21) {
      period1 = 'sunset'
      period2 = 'dusk'
      blend = (t - 19) / 2
    } else {
      period1 = 'dusk'
      period2 = 'midnight'
      blend = (t - 21) / 2
    }
    
    return this.blendColors(this.timeColors[period1], this.timeColors[period2], blend)
  }
  
  blendColors(c1, c2, t) {
    const result = {}
    for (const key in c1) {
      if (c1[key] instanceof THREE.Color) {
        result[key] = c1[key].clone().lerp(c2[key], t)
      } else if (typeof c1[key] === 'number') {
        result[key] = THREE.MathUtils.lerp(c1[key], c2[key], t)
      }
    }
    return result
  }
  
  updateTimeColors() {
    const timeColors = this.getTimePeriodColor()
    const weatherParams = this.weatherSystem.currentParams
    
    const blendedSkyTop = timeColors.skyTop.clone().lerp(weatherParams.skyTop, 0.5)
    const blendedSkyBottom = timeColors.skyBottom.clone().lerp(weatherParams.skyBottom, 0.5)
    const blendedFogColor = timeColors.fogColor.clone().lerp(weatherParams.fogColor, 0.5)
    
    this.sceneManager.setSkyColors(blendedSkyTop, blendedSkyBottom)
    this.sceneManager.setFog(blendedFogColor, weatherParams.fogDensity)
    
    const sunElevation = this.getSunPosition().elevation
    const sunFactor = Math.max(0, Math.sin(sunElevation))
    
    const sunIntensity = timeColors.directional * weatherParams.directionalIntensity * sunFactor
    const ambientIntensity = timeColors.ambient * weatherParams.ambientIntensity
    
    const moonElevation = this.getMoonPosition().elevation
    const moonFactor = Math.max(0, Math.sin(moonElevation))
    const moonIntensity = 0.3 * moonFactor
    
    const sunColor = timeColors.sunColor.clone()
    const moonColor = new THREE.Color(0x6688cc)
    
    this.sceneManager.setLightColors(sunColor, moonColor)
    this.sceneManager.setLightIntensity(
      ambientIntensity,
      sunIntensity,
      moonIntensity,
      ambientIntensity * 0.5
    )
  }
  
  getSunPosition() {
    const t = this.currentTime
    const normalizedTime = (t - 6) / 12
    const azimuth = normalizedTime * Math.PI
    const elevation = Math.sin(normalizedTime * Math.PI) * Math.PI / 3
    
    return { azimuth, elevation }
  }
  
  getMoonPosition() {
    const t = (this.currentTime + 12) % 24
    const normalizedTime = (t - 6) / 12
    const azimuth = normalizedTime * Math.PI + Math.PI
    const elevation = Math.sin(normalizedTime * Math.PI) * Math.PI / 4
    
    return { azimuth, elevation }
  }
  
  updateSunMoonPosition(delta = 0) {
    const sunPos = this.getSunPosition()
    const moonPos = this.getMoonPosition()
    
    this.sceneManager.updateSunPosition(sunPos.azimuth, sunPos.elevation)
    this.sceneManager.updateMoonPosition(moonPos.azimuth, moonPos.elevation)
    
    if (this.weatherSystem && this.weatherSystem.updateSunMoonPosition) {
      this.weatherSystem.updateSunMoonPosition(
        sunPos.azimuth, sunPos.elevation,
        moonPos.azimuth, moonPos.elevation,
        delta
      )
    }
  }
  
  updateLights() {
    if (!this.townBuilder) return
    
    const sunElevation = this.getSunPosition().elevation
    const isNight = sunElevation < 0.1
    
    if (isNight !== this.isNight) {
      this.isNight = isNight
      this.townBuilder.setLightsEnabled(isNight)
    }
  }
  
  update(delta) {
    if (this.currentTime !== this.targetTime) {
      const diff = this.targetTime - this.currentTime
      const absDiff = Math.abs(diff)
      
      if (absDiff > 0.01) {
        const step = Math.sign(diff) * Math.min(absDiff, delta * 2)
        this.currentTime = (this.currentTime + step + 24) % 24
      } else {
        this.currentTime = this.targetTime
      }
    }
    
    this.updateTimeColors()
    this.updateSunMoonPosition(delta)
    this.updateLights()
  }
}
