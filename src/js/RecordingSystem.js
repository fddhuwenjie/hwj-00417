export class RecordingSystem {
  constructor(app) {
    this.app = app
    this.weatherSystem = app.weatherSystem
    this.timeSystem = app.timeSystem
    this.disasterSystem = app.disasterSystem
    
    this.isRecording = false
    this.isPlaying = false
    this.isPaused = false
    
    this.recordedActions = []
    this.recordingStartTime = 0
    this.recordingElapsed = 0
    
    this.playbackStartTime = 0
    this.playbackElapsed = 0
    this.playbackDuration = 0
    this.playbackSpeed = 1
    this.currentActionIndex = 0
    
    this.currentScript = null
    
    this.onPlaybackComplete = null
    this.onPlaybackProgress = null
    
    this.lastWeatherState = null
    this.lastTimeState = null
    this.lastDisasterState = null
  }
  
  startRecording() {
    if (this.isPlaying) {
      this.stopPlayback()
    }
    
    this.isRecording = true
    this.isPaused = false
    this.recordedActions = []
    this.recordingStartTime = performance.now()
    this.recordingElapsed = 0
    
    this.lastWeatherState = this.weatherSystem.currentWeather
    this.lastTimeState = this.timeSystem.currentTime
    this.lastDisasterState = this.disasterSystem ? this.disasterSystem.getDisasterInfo() : null
    
    this.recordInitialState()
  }
  
  stopRecording() {
    if (!this.isRecording) return null
    
    this.isRecording = false
    this.recordingElapsed = (performance.now() - this.recordingStartTime) / 1000
    
    const script = {
      version: '1.0',
      createdAt: new Date().toISOString(),
      duration: this.recordingElapsed,
      actions: [...this.recordedActions]
    }
    
    this.currentScript = script
    return script
  }
  
  recordInitialState() {
    const timestamp = 0
    
    this.recordedActions.push({
      timestamp,
      type: 'weather',
      data: {
        weather: this.weatherSystem.currentWeather,
        transitionDuration: 0
      }
    })
    
    this.recordedActions.push({
      timestamp,
      type: 'time',
      data: {
        time: this.timeSystem.currentTime,
        animate: false
      }
    })
    
    if (this.disasterSystem && this.lastDisasterState && this.lastDisasterState.active) {
      this.recordedActions.push({
        timestamp,
        type: 'disaster',
        data: {
          type: this.lastDisasterState.type,
          intensity: this.lastDisasterState.intensity
        }
      })
    }
  }
  
  recordWeatherChange(weather, transitionDuration = 30) {
    if (!this.isRecording) return
    
    if (weather === this.lastWeatherState) return
    
    const timestamp = (performance.now() - this.recordingStartTime) / 1000
    
    this.recordedActions.push({
      timestamp,
      type: 'weather',
      data: {
        weather,
        transitionDuration
      }
    })
    
    this.lastWeatherState = weather
  }
  
  recordTimeChange(time, animate = true) {
    if (!this.isRecording) return
    
    if (Math.abs(time - this.lastTimeState) < 0.1) return
    
    const timestamp = (performance.now() - this.recordingStartTime) / 1000
    
    this.recordedActions.push({
      timestamp,
      type: 'time',
      data: {
        time,
        animate
      }
    })
    
    this.lastTimeState = time
  }
  
  recordDisasterChange(type, intensity) {
    if (!this.isRecording || !this.disasterSystem) return
    
    const disasterInfo = this.disasterSystem.getDisasterInfo()
    if (disasterInfo.type === this.lastDisasterState?.type && 
        disasterInfo.intensity === this.lastDisasterState?.intensity &&
        disasterInfo.active === !!this.lastDisasterState) {
      return
    }
    
    const timestamp = (performance.now() - this.recordingStartTime) / 1000
    
    this.recordedActions.push({
      timestamp,
      type: 'disaster',
      data: {
        type,
        intensity,
        active: type !== null
      }
    })
    
    this.lastDisasterState = disasterInfo
  }
  
  importScript(scriptData) {
    try {
      let script
      if (typeof scriptData === 'string') {
        script = JSON.parse(scriptData)
      } else {
        script = scriptData
      }
      
      if (!script.actions || !Array.isArray(script.actions)) {
        throw new Error('无效的剧本格式：缺少 actions 数组')
      }
      
      this.currentScript = script
      return true
    } catch (e) {
      console.error('导入剧本失败:', e)
      return false
    }
  }
  
  exportScript() {
    if (!this.currentScript) {
      const script = {
        version: '1.0',
        createdAt: new Date().toISOString(),
        duration: this.recordingElapsed,
        actions: [...this.recordedActions]
      }
      return JSON.stringify(script, null, 2)
    }
    return JSON.stringify(this.currentScript, null, 2)
  }
  
  downloadScript(filename = 'weather-script.json') {
    const scriptJson = this.exportScript()
    if (!scriptJson) return false
    
    const blob = new Blob([scriptJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    return true
  }
  
  startPlayback(script = null) {
    if (this.isRecording) {
      this.stopRecording()
    }
    
    const playbackScript = script || this.currentScript
    if (!playbackScript || !playbackScript.actions || playbackScript.actions.length === 0) {
      console.error('没有可播放的剧本')
      return false
    }
    
    this.currentScript = playbackScript
    this.isPlaying = true
    this.isPaused = false
    this.playbackStartTime = performance.now()
    this.playbackElapsed = 0
    this.playbackDuration = playbackScript.duration || 
      playbackScript.actions[playbackScript.actions.length - 1].timestamp + 1
    this.currentActionIndex = 0
    
    this.sortedActions = [...playbackScript.actions].sort((a, b) => a.timestamp - b.timestamp)
    
    return true
  }
  
  stopPlayback() {
    this.isPlaying = false
    this.isPaused = false
    this.playbackElapsed = 0
    this.currentActionIndex = 0
    
    if (this.onPlaybackComplete) {
      this.onPlaybackComplete()
    }
  }
  
  pausePlayback() {
    if (!this.isPlaying || this.isPaused) return
    
    this.isPaused = true
    this.pauseTime = performance.now()
  }
  
  resumePlayback() {
    if (!this.isPlaying || !this.isPaused) return
    
    this.isPaused = false
    const pauseDuration = performance.now() - this.pauseTime
    this.playbackStartTime += pauseDuration
  }
  
  setPlaybackSpeed(speed) {
    const validSpeeds = [0.5, 1, 2, 4]
    if (!validSpeeds.includes(speed)) return
    
    if (this.isPlaying) {
      const currentTime = this.playbackElapsed
      this.playbackSpeed = speed
      this.playbackStartTime = performance.now() - (currentTime * 1000 / speed)
    } else {
      this.playbackSpeed = speed
    }
  }
  
  seekPlayback(progress) {
    if (!this.currentScript) return
    
    progress = Math.max(0, Math.min(1, progress))
    this.playbackElapsed = progress * this.playbackDuration
    
    if (this.isPlaying) {
      this.playbackStartTime = performance.now() - (this.playbackElapsed * 1000 / this.playbackSpeed)
    }
    
    this.currentActionIndex = 0
    
    while (this.currentActionIndex < this.sortedActions.length &&
           this.sortedActions[this.currentActionIndex].timestamp <= this.playbackElapsed) {
      this.executeAction(this.sortedActions[this.currentActionIndex])
      this.currentActionIndex++
    }
    
    if (this.onPlaybackProgress) {
      this.onPlaybackProgress(progress, this.playbackElapsed, this.playbackDuration)
    }
  }
  
  update() {
    if (!this.isPlaying || this.isPaused) return
    
    this.playbackElapsed = (performance.now() - this.playbackStartTime) * this.playbackSpeed / 1000
    
    while (this.currentActionIndex < this.sortedActions.length &&
           this.sortedActions[this.currentActionIndex].timestamp <= this.playbackElapsed) {
      this.executeAction(this.sortedActions[this.currentActionIndex])
      this.currentActionIndex++
    }
    
    const progress = this.playbackDuration > 0 ? this.playbackElapsed / this.playbackDuration : 0
    
    if (this.onPlaybackProgress) {
      this.onPlaybackProgress(progress, this.playbackElapsed, this.playbackDuration)
    }
    
    if (this.playbackElapsed >= this.playbackDuration) {
      this.stopPlayback()
    }
  }
  
  executeAction(action) {
    if (!action || !action.type) return
    
    switch (action.type) {
      case 'weather':
        this.executeWeatherAction(action.data)
        break
      case 'time':
        this.executeTimeAction(action.data)
        break
      case 'disaster':
        this.executeDisasterAction(action.data)
        break
    }
  }
  
  executeWeatherAction(data) {
    if (!data || !data.weather) return
    
    this.weatherSystem.setWeather(data.weather, data.transitionDuration || 30)
    
    if (this.app.uiController) {
      this.app.uiController.currentWeather = data.weather
      this.app.uiController.weatherButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.weather === data.weather)
      })
    }
  }
  
  executeTimeAction(data) {
    if (data === undefined || data === null) return
    
    const time = typeof data === 'object' ? data.time : data
    const animate = typeof data === 'object' ? data.animate : true
    
    this.timeSystem.setTime(time, animate)
    
    if (this.app.uiController) {
      this.app.uiController.currentTime = time
      this.app.uiController.timeSlider.value = time
      this.app.uiController.timeDisplay.textContent = this.app.uiController.formatTime(time)
    }
  }
  
  executeDisasterAction(data) {
    if (!this.disasterSystem || !data) return
    
    if (data.active && data.type) {
      this.disasterSystem.startDisaster(data.type, data.intensity || 3)
    } else {
      this.disasterSystem.stopDisaster()
    }
    
    if (this.app.uiController) {
      this.app.uiController.updateDisasterUI()
    }
  }
  
  getPlaybackProgress() {
    if (!this.isPlaying || this.playbackDuration <= 0) return 0
    return Math.min(1, this.playbackElapsed / this.playbackDuration)
  }
  
  getRecordingInfo() {
    return {
      isRecording: this.isRecording,
      recordingDuration: this.isRecording ? 
        (performance.now() - this.recordingStartTime) / 1000 : this.recordingElapsed,
      actionCount: this.recordedActions.length
    }
  }
  
  getPlaybackInfo() {
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      playbackSpeed: this.playbackSpeed,
      currentTime: this.playbackElapsed,
      duration: this.playbackDuration,
      progress: this.getPlaybackProgress()
    }
  }
}
