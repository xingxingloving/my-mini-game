class PerformanceMonitor {
  constructor() {
    this.fps = 0
    this.frameCount = 0
    this.lastTime = performance ? performance.now() : Date.now()
    this.fpsHistory = []
    this.maxHistorySize = 60
    this.isMonitoring = false
    this.frameTime = 0
    this.frameTimeHistory = []
    this.memoryInfo = null
    this.metrics = {
      drawCalls: 0,
      particles: 0,
      modules: 0,
      animations: 0
    }
  }

  start() {
    this.isMonitoring = true
    this.lastTime = performance ? performance.now() : Date.now()
    this.frameCount = 0
  }

  stop() {
    this.isMonitoring = false
  }

  update() {
    if (!this.isMonitoring) return

    const currentTime = performance ? performance.now() : Date.now()
    this.frameTime = currentTime - this.lastTime
    this.lastTime = currentTime
    this.frameCount++

    if (this.frameCount >= 30) {
      this.fps = Math.round(1000 / (this.frameTime * 30) * 30)
      this.fpsHistory.push(this.fps)
      
      if (this.fpsHistory.length > this.maxHistorySize) {
        this.fpsHistory.shift()
      }

      this.frameTimeHistory.push(this.frameTime)
      if (this.frameTimeHistory.length > this.maxHistorySize) {
        this.frameTimeHistory.shift()
      }

      this.updateMemoryInfo()
      this.frameCount = 0
    }
  }

  updateMemoryInfo() {
    const api = this.getPlatformAPI()
    if (api && api.getPerformance) {
      try {
        this.memoryInfo = api.getPerformance()
      } catch (e) {
        this.memoryInfo = null
      }
    }
  }

  getPlatformAPI() {
    if (typeof tt !== 'undefined') {
      return tt
    } else if (typeof wx !== 'undefined') {
      return wx
    }
    return null
  }

  getFPS() {
    return this.fps
  }

  getAverageFPS() {
    if (this.fpsHistory.length === 0) return 0
    const sum = this.fpsHistory.reduce((a, b) => a + b, 0)
    return Math.round(sum / this.fpsHistory.length)
  }

  getMinFPS() {
    if (this.fpsHistory.length === 0) return 0
    return Math.min(...this.fpsHistory)
  }

  getMaxFPS() {
    if (this.fpsHistory.length === 0) return 0
    return Math.max(...this.fpsHistory)
  }

  getAverageFrameTime() {
    if (this.frameTimeHistory.length === 0) return 0
    const sum = this.frameTimeHistory.reduce((a, b) => a + b, 0)
    return (sum / this.frameTimeHistory.length).toFixed(2)
  }

  getMetrics() {
    return {
      fps: this.fps,
      averageFPS: this.getAverageFPS(),
      minFPS: this.getMinFPS(),
      maxFPS: this.getMaxFPS(),
      averageFrameTime: this.getAverageFrameTime(),
      frameTime: this.frameTime.toFixed(2),
      memory: this.memoryInfo,
      custom: this.metrics
    }
  }

  setMetric(key, value) {
    this.metrics[key] = value
  }

  incrementMetric(key) {
    if (!this.metrics[key]) {
      this.metrics[key] = 0
    }
    this.metrics[key]++
  }

  reset() {
    this.fps = 0
    this.frameCount = 0
    this.fpsHistory = []
    this.frameTimeHistory = []
    this.frameTime = 0
    this.metrics = {
      drawCalls: 0,
      particles: 0,
      modules: 0,
      animations: 0
    }
  }

  getPerformanceReport() {
    return {
      summary: this.getMetrics(),
      history: {
        fps: [...this.fpsHistory],
        frameTime: [...this.frameTimeHistory]
      },
      recommendations: this.getRecommendations()
    }
  }

  getRecommendations() {
    const recommendations = []
    const avgFPS = this.getAverageFPS()

    if (avgFPS < 30) {
      recommendations.push('FPS过低，建议减少粒子效果数量')
      recommendations.push('考虑降低渲染质量')
    } else if (avgFPS < 45) {
      recommendations.push('FPS略低，可以适当优化性能')
    }

    if (this.memoryInfo) {
      if (this.memoryInfo.usedJSHeapSize > 20 * 1024 * 1024) {
        recommendations.push('内存使用较高，建议清理缓存')
      }
    }

    if (this.metrics.particles > 150) {
      recommendations.push('粒子数量较多，可以减少粒子上限')
    }

    return recommendations
  }
}

class FrameRateController {
  constructor(targetFPS = 60) {
    this.targetFPS = targetFPS
    this.frameInterval = 1000 / targetFPS
    this.lastFrameTime = 0
    this.deltaTime = 0
  }

  shouldUpdate() {
    const currentTime = performance ? performance.now() : Date.now()
    this.deltaTime = currentTime - this.lastFrameTime

    if (this.deltaTime >= this.frameInterval) {
      this.lastFrameTime = currentTime - (this.deltaTime % this.frameInterval)
      return true
    }

    return false
  }

  getDeltaTime() {
    return this.deltaTime / 1000
  }

  setTargetFPS(fps) {
    this.targetFPS = fps
    this.frameInterval = 1000 / fps
  }

  getTargetFPS() {
    return this.targetFPS
  }
}

module.exports = { PerformanceMonitor, FrameRateController }
