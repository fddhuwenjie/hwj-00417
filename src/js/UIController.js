export class UIController {
  constructor(app) {
    this.app = app
    this.weatherSystem = app.weatherSystem
    this.timeSystem = app.timeSystem
    this.townBuilder = app.townBuilder
    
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
    
    this.currentWeather = 'sunny'
    this.currentTime = 12
  }
  
  init() {
    this.cacheElements()
    this.bindEvents()
    
    this.weatherSystem.setTownBuilder(this.townBuilder)
    this.timeSystem.setTownBuilder(this.townBuilder)
    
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
  }
  
  setWeather(weather) {
    if (weather === this.currentWeather && !this.weatherSystem.isTransitioning) return
    
    this.currentWeather = weather
    
    this.weatherButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.weather === weather)
    })
    
    this.weatherSystem.setWeather(weather, 30)
  }
  
  setTime(hours, animate = true) {
    this.currentTime = hours
    
    this.timeSlider.value = hours
    this.timeSystem.setTime(hours, animate)
    
    const timeStr = this.formatTime(hours)
    this.timeDisplay.textContent = timeStr
    
    this.updateTimeButtons(hours)
  }
  
  formatTime(hours) {
    const h = Math.floor(hours)
    const m = Math.floor((hours - h) * 60)
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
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
  }
}
