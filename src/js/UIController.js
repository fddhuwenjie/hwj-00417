export class UIController {
  constructor(app) {
    this.app = app
    this.weatherSystem = app.weatherSystem
    this.timeSystem = app.timeSystem
    this.townBuilder = app.townBuilder
    this.disasterSystem = app.disasterSystem
    this.recordingSystem = app.recordingSystem
    this.fpsController = app.fpsController
    
    this.weatherButtons = null
    this.timeButtons = null
    this.viewButtons = null
    this.timeSlider = null
    this.timeDisplay = null
    this.tempValue = null
    this.windValue = null
    this.humidityValue = null
    this.progressFill = null
    this.transitionStatus = null
    
    this.disasterButtons = null
    this.disasterSlider = null
    this.disasterIntensityDisplay = null
    this.disasterStatus = null
    
    this.recordBtn = null
    this.stopRecordBtn = null
    this.playBtn = null
    this.pauseBtn = null
    this.stopPlayBtn = null
    this.exportBtn = null
    this.importBtn = null
    this.importInput = null
    this.speedButtons = null
    this.playbackProgress = null
    this.playbackTime = null
    this.recordingIndicator = null
    
    this.fpsBtn = null
    
    this.currentWeather = 'sunny'
    this.currentTime = 12
    this.currentDisaster = null
  }
  
  init() {
    this.cacheElements()
    this.bindEvents()
    
    this.weatherSystem.setTownBuilder(this.townBuilder)
    this.timeSystem.setTownBuilder(this.townBuilder)
    
    this.setupRecordingCallbacks()
    
    this.updateUI()
  }
  
  cacheElements() {
    this.weatherButtons = document.querySelectorAll('.weather-btn')
    this.timeButtons = document.querySelectorAll('.time-btn')
    this.viewButtons = document.querySelectorAll('.view-btn')
    this.timeSlider = document.getElementById('time-slider')
    this.timeDisplay = document.getElementById('time-display')
    this.tempValue = document.getElementById('temp-value')
    this.windValue = document.getElementById('wind-value')
    this.humidityValue = document.getElementById('humidity-value')
    this.progressFill = document.getElementById('progress-fill')
    this.transitionStatus = document.getElementById('transition-status')
    
    this.disasterButtons = document.querySelectorAll('.disaster-btn')
    this.disasterSlider = document.getElementById('disaster-slider')
    this.disasterIntensityDisplay = document.getElementById('disaster-intensity')
    this.disasterStatus = document.getElementById('disaster-status')
    
    this.recordBtn = document.getElementById('record-btn')
    this.stopRecordBtn = document.getElementById('stop-record-btn')
    this.playBtn = document.getElementById('play-btn')
    this.pauseBtn = document.getElementById('pause-btn')
    this.stopPlayBtn = document.getElementById('stop-play-btn')
    this.exportBtn = document.getElementById('export-btn')
    this.importBtn = document.getElementById('import-btn')
    this.importInput = document.getElementById('import-input')
    this.speedButtons = document.querySelectorAll('.speed-btn')
    this.playbackProgress = document.getElementById('playback-progress')
    this.playbackTime = document.getElementById('playback-time')
    this.recordingIndicator = document.getElementById('recording-indicator')
    
    this.fpsBtn = document.getElementById('fps-btn')
  }
  
  bindEvents() {
    this.weatherButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const weather = e.target.dataset.weather
        this.setWeather(weather)
      })
    })
    
    this.timeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const time = parseFloat(e.target.dataset.time)
        this.setTime(time)
      })
    })
    
    this.viewButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.target.dataset.view
        this.setView(view)
      })
    })
    
    let isDragging = false
    this.timeSlider.addEventListener('mousedown', () => {
      isDragging = true
    })
    
    this.timeSlider.addEventListener('mouseup', () => {
      isDragging = false
    })
    
    this.timeSlider.addEventListener('input', (e) => {
      const time = parseFloat(e.target.value)
      this.setTime(time, isDragging)
    })
    
    this.timeSlider.addEventListener('change', (e) => {
      const time = parseFloat(e.target.value)
      this.setTime(time, false)
    })
    
    this.disasterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = e.target.dataset.disaster
        this.setDisaster(type)
      })
    })
    
    this.disasterSlider.addEventListener('input', (e) => {
      const intensity = parseInt(e.target.value)
      this.setDisasterIntensity(intensity)
    })
    
    this.recordBtn.addEventListener('click', () => this.startRecording())
    this.stopRecordBtn.addEventListener('click', () => this.stopRecording())
    this.playBtn.addEventListener('click', () => this.startPlayback())
    this.pauseBtn.addEventListener('click', () => this.togglePause())
    this.stopPlayBtn.addEventListener('click', () => this.stopPlayback())
    this.exportBtn.addEventListener('click', () => this.exportScript())
    this.importBtn.addEventListener('click', () => this.importInput.click())
    this.importInput.addEventListener('change', (e) => this.importScript(e))
    
    this.speedButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const speed = parseFloat(e.target.dataset.speed)
        this.setPlaybackSpeed(speed)
      })
    })
    
    this.playbackProgress.addEventListener('input', (e) => {
      const progress = parseFloat(e.target.value) / 100
      this.seekPlayback(progress)
    })
    
    this.fpsBtn.addEventListener('click', () => this.toggleFPS())
  }
  
  setupRecordingCallbacks() {
    if (!this.recordingSystem) return
    
    this.recordingSystem.onPlaybackProgress = (progress, currentTime, duration) => {
      if (this.playbackProgress) {
        this.playbackProgress.value = progress * 100
      }
      if (this.playbackTime) {
        this.playbackTime.textContent = `${this.formatPlaybackTime(currentTime)} / ${this.formatPlaybackTime(duration)}`
      }
    }
    
    this.recordingSystem.onPlaybackComplete = () => {
      this.updateRecordingUI()
    }
  }
  
  setWeather(weather) {
    if (weather === this.currentWeather && !this.weatherSystem.isTransitioning) return
    
    this.currentWeather = weather
    
    this.weatherButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.weather === weather)
    })
    
    this.weatherSystem.setWeather(weather, 30)
    
    if (this.recordingSystem) {
      this.recordingSystem.recordWeatherChange(weather, 30)
    }
  }
  
  setTime(hours, animate = true) {
    this.currentTime = hours
    
    this.timeSlider.value = hours
    this.timeSystem.setTime(hours, animate)
    
    const timeStr = this.formatTime(hours)
    this.timeDisplay.textContent = timeStr
    
    this.updateTimeButtons(hours)
    
    if (this.recordingSystem) {
      this.recordingSystem.recordTimeChange(hours, animate)
    }
  }
  
  setDisaster(type) {
    if (!this.disasterSystem) return
    
    if (type === 'none') {
      this.disasterSystem.stopDisaster()
      this.currentDisaster = null
    } else {
      const intensity = parseInt(this.disasterSlider.value) || 3
      this.disasterSystem.startDisaster(type, intensity)
      this.currentDisaster = type
    }
    
    this.disasterButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.disaster === type)
    })
    
    this.updateDisasterUI()
    
    if (this.recordingSystem) {
      this.recordingSystem.recordDisasterChange(type, parseInt(this.disasterSlider.value))
    }
  }
  
  setDisasterIntensity(intensity) {
    if (!this.disasterSystem) return
    
    this.disasterIntensityDisplay.textContent = `强度: ${intensity}`
    this.disasterSlider.value = intensity
    
    if (this.disasterSystem.currentDisaster) {
      this.disasterSystem.setDisasterIntensity(intensity)
      
      if (this.recordingSystem) {
        this.recordingSystem.recordDisasterChange(
          this.disasterSystem.currentDisaster,
          intensity
        )
      }
    }
  }
  
  updateDisasterUI() {
    if (!this.disasterSystem || !this.disasterStatus) return
    
    const info = this.disasterSystem.getDisasterInfo()
    const disasterNames = {
      tornado: '🌪️ 龙卷风',
      hail: '🧊 冰雹',
      flood: '🌊 洪水'
    }
    
    if (info.active) {
      this.disasterStatus.textContent = `${disasterNames[info.type] || info.type} (强度 ${info.intensity})`
      this.disasterStatus.style.color = '#ff6b6b'
    } else {
      this.disasterStatus.textContent = '无灾害'
      this.disasterStatus.style.color = '#81c784'
    }
  }
  
  startRecording() {
    if (!this.recordingSystem) return
    
    this.recordingSystem.startRecording()
    this.updateRecordingUI()
    
    if (this.recordingIndicator) {
      this.recordingIndicator.style.display = 'flex'
    }
  }
  
  stopRecording() {
    if (!this.recordingSystem) return
    
    this.recordingSystem.stopRecording()
    this.updateRecordingUI()
    
    if (this.recordingIndicator) {
      this.recordingIndicator.style.display = 'none'
    }
  }
  
  startPlayback() {
    if (!this.recordingSystem) return
    
    if (this.recordingSystem.startPlayback()) {
      this.updateRecordingUI()
    }
  }
  
  togglePause() {
    if (!this.recordingSystem) return
    
    const info = this.recordingSystem.getPlaybackInfo()
    
    if (info.isPaused) {
      this.recordingSystem.resumePlayback()
    } else {
      this.recordingSystem.pausePlayback()
    }
    
    this.updateRecordingUI()
  }
  
  stopPlayback() {
    if (!this.recordingSystem) return
    
    this.recordingSystem.stopPlayback()
    this.updateRecordingUI()
  }
  
  setPlaybackSpeed(speed) {
    if (!this.recordingSystem) return
    
    this.recordingSystem.setPlaybackSpeed(speed)
    
    this.speedButtons.forEach(btn => {
      btn.classList.toggle('active', parseFloat(btn.dataset.speed) === speed)
    })
  }
  
  seekPlayback(progress) {
    if (!this.recordingSystem) return
    
    this.recordingSystem.seekPlayback(progress)
  }
  
  exportScript() {
    if (!this.recordingSystem) return
    
    this.recordingSystem.downloadScript()
  }
  
  importScript(e) {
    if (!this.recordingSystem || !e.target.files.length) return
    
    const file = e.target.files[0]
    const reader = new FileReader()
    
    reader.onload = (event) => {
      if (this.recordingSystem.importScript(event.target.result)) {
        alert('剧本导入成功！')
      } else {
        alert('剧本导入失败，请检查文件格式')
      }
      e.target.value = ''
    }
    
    reader.readAsText(file)
  }
  
  updateRecordingUI() {
    if (!this.recordingSystem) return
    
    const recordingInfo = this.recordingSystem.getRecordingInfo()
    const playbackInfo = this.recordingSystem.getPlaybackInfo()
    
    if (this.recordBtn) {
      this.recordBtn.disabled = recordingInfo.isRecording || playbackInfo.isPlaying
      this.recordBtn.style.opacity = recordingInfo.isRecording || playbackInfo.isPlaying ? '0.5' : '1'
    }
    
    if (this.stopRecordBtn) {
      this.stopRecordBtn.disabled = !recordingInfo.isRecording
      this.stopRecordBtn.style.opacity = recordingInfo.isRecording ? '1' : '0.5'
    }
    
    if (this.playBtn) {
      this.playBtn.disabled = !this.recordingSystem.currentScript || playbackInfo.isPlaying
      this.playBtn.style.opacity = !this.recordingSystem.currentScript || playbackInfo.isPlaying ? '0.5' : '1'
      
      if (playbackInfo.isPaused) {
        this.playBtn.innerHTML = '▶️ 继续'
      } else {
        this.playBtn.innerHTML = '▶️ 播放'
      }
    }
    
    if (this.pauseBtn) {
      this.pauseBtn.disabled = !playbackInfo.isPlaying
      this.pauseBtn.style.opacity = playbackInfo.isPlaying ? '1' : '0.5'
      
      if (playbackInfo.isPaused) {
        this.pauseBtn.innerHTML = '⏸️ 已暂停'
      } else {
        this.pauseBtn.innerHTML = '⏸️ 暂停'
      }
    }
    
    if (this.stopPlayBtn) {
      this.stopPlayBtn.disabled = !playbackInfo.isPlaying && !playbackInfo.isPaused
      this.stopPlayBtn.style.opacity = playbackInfo.isPlaying || playbackInfo.isPaused ? '1' : '0.5'
    }
    
    if (this.exportBtn) {
      this.exportBtn.disabled = !this.recordingSystem.currentScript
      this.exportBtn.style.opacity = this.recordingSystem.currentScript ? '1' : '0.5'
    }
    
    if (this.playbackProgress) {
      this.playbackProgress.disabled = !playbackInfo.isPlaying && !playbackInfo.isPaused
    }
  }
  
  toggleFPS() {
    if (!this.fpsController) return
    
    if (this.fpsController.isActive) {
      this.fpsController.exit()
      this.fpsBtn.innerHTML = '🎮 FPS模式'
      this.fpsBtn.classList.remove('active')
    } else {
      this.fpsController.enter()
      this.fpsBtn.innerHTML = '📷 退出FPS'
      this.fpsBtn.classList.add('active')
    }
  }
  
  formatTime(hours) {
    const h = Math.floor(hours)
    const m = Math.floor((hours - h) * 60)
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
  }
  
  formatPlaybackTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  
  updateTimeButtons(hours) {
    let activeBtn = null
    
    if (hours >= 5 && hours < 8) {
      activeBtn = '6'
    } else if (hours >= 10 && hours < 14) {
      activeBtn = '12'
    } else if (hours >= 17 && hours < 20) {
      activeBtn = '18'
    } else if (hours >= 22 || hours < 4) {
      activeBtn = '0'
    }
    
    this.timeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.time === activeBtn)
    })
  }
  
  setView(view) {
    this.viewButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view)
    })
    
    this.app.setCameraView(view)
  }
  
  update() {
    this.updateEnvData()
    this.updateTransitionProgress()
    this.updateTimeDisplay()
    this.updateDisasterUI()
    
    if (this.recordingSystem) {
      const recordingInfo = this.recordingSystem.getRecordingInfo()
      if (recordingInfo.isRecording && this.recordingIndicator) {
        const timeEl = this.recordingIndicator.querySelector('.recording-time')
        if (timeEl) {
          timeEl.textContent = this.formatPlaybackTime(recordingInfo.recordingDuration)
        }
      }
    }
  }
  
  updateEnvData() {
    const data = this.weatherSystem.getEnvironmentData()
    
    if (this.tempValue) {
      const temp = Math.round(data.temperature)
      this.tempValue.textContent = `${temp}°C`
      
      if (temp <= 0) {
        this.tempValue.style.color = '#4fc3f7'
      } else if (temp <= 15) {
        this.tempValue.style.color = '#81c784'
      } else if (temp <= 28) {
        this.tempValue.style.color = '#ffb74d'
      } else {
        this.tempValue.style.color = '#e57373'
      }
    }
    
    if (this.windValue) {
      this.windValue.textContent = `${Math.round(data.windSpeed)} m/s`
    }
    
    if (this.humidityValue) {
      this.humidityValue.textContent = `${Math.round(data.humidity)}%`
    }
  }
  
  updateTransitionProgress() {
    if (!this.progressFill || !this.transitionStatus) return
    
    const weatherSystem = this.weatherSystem
    
    if (weatherSystem.isTransitioning) {
      const progress = weatherSystem.transitionProgress * 100
      this.progressFill.style.width = `${progress}%`
      
      const weatherNames = {
        sunny: '晴天',
        cloudy: '多云',
        rainy: '雨天',
        snowy: '雪天',
        foggy: '雾天',
        sandstorm: '沙尘暴'
      }
      
      const fromName = weatherNames[weatherSystem.currentWeather]
      const toName = weatherNames[weatherSystem.targetWeather]
      this.transitionStatus.textContent = `${fromName} → ${toName} (${Math.round(progress)}%)`
    } else {
      const weatherNames = {
        sunny: '☀️ 晴朗',
        cloudy: '⛅ 多云',
        rainy: '🌧️ 下雨',
        snowy: '❄️ 下雪',
        foggy: '🌫️ 起雾',
        sandstorm: '🌪️ 沙尘暴'
      }
      
      this.progressFill.style.width = '100%'
      this.transitionStatus.textContent = weatherNames[weatherSystem.currentWeather] || '就绪'
    }
  }
  
  updateTimeDisplay() {
    if (!this.timeDisplay) return
    
    const timeStr = this.timeSystem.getTimeString()
    this.timeDisplay.textContent = timeStr
    this.timeSlider.value = this.timeSystem.getTime()
  }
  
  updateUI() {
    this.updateEnvData()
    this.updateTransitionProgress()
    this.updateTimeDisplay()
    this.updateDisasterUI()
    this.updateRecordingUI()
  }
}
