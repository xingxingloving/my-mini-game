class VibrationManager {
  constructor() {
    this.platform = this.detectPlatform()
    this.isVibrationEnabled = true
  }

  detectPlatform() {
    if (typeof tt !== 'undefined') {
      return 'douyin'
    } else if (typeof wx !== 'undefined') {
      return 'wechat'
    }
    return 'unknown'
  }

  vibrateShort() {
    if (!this.isVibrationEnabled) return

    try {
      if (this.platform === 'wechat' && wx.vibrateShort) {
        wx.vibrateShort({
          type: 'light',
          success: () => {},
          fail: () => {}
        })
      } else if (this.platform === 'douyin' && tt.vibrateShort) {
        tt.vibrateShort({
          success: () => {},
          fail: () => {}
        })
      }
    } catch (error) {
      console.error('震动失败:', error)
    }
  }

  vibrateMedium() {
    if (!this.isVibrationEnabled) return

    try {
      if (this.platform === 'wechat' && wx.vibrateShort) {
        wx.vibrateShort({
          type: 'medium',
          success: () => {},
          fail: () => {}
        })
      } else if (this.platform === 'douyin' && tt.vibrateShort) {
        tt.vibrateShort({
          success: () => {},
          fail: () => {}
        })
      }
    } catch (error) {
      console.error('震动失败:', error)
    }
  }

  vibrateHeavy() {
    if (!this.isVibrationEnabled) return

    try {
      if (this.platform === 'wechat' && wx.vibrateShort) {
        wx.vibrateShort({
          type: 'heavy',
          success: () => {},
          fail: () => {}
        })
      } else if (this.platform === 'douyin' && tt.vibrateShort) {
        tt.vibrateShort({
          success: () => {},
          fail: () => {}
        })
      }
    } catch (error) {
      console.error('震动失败:', error)
    }
  }

  vibrateLong() {
    if (!this.isVibrationEnabled) return

    try {
      if (this.platform === 'wechat' && wx.vibrateLong) {
        wx.vibrateLong({
          success: () => {},
          fail: () => {}
        })
      } else if (this.platform === 'douyin' && tt.vibrateLong) {
        tt.vibrateLong({
          success: () => {},
          fail: () => {}
        })
      }
    } catch (error) {
      console.error('震动失败:', error)
    }
  }

  vibratePattern(pattern) {
    if (!this.isVibrationEnabled || !pattern || pattern.length === 0) return

    try {
      if (this.platform === 'wechat' && wx.vibrateShort) {
        this.executePattern(pattern, 0)
      } else if (this.platform === 'douyin' && tt.vibrateShort) {
        this.executePattern(pattern, 0)
      }
    } catch (error) {
      console.error('震动模式失败:', error)
    }
  }

  executePattern(pattern, index) {
    if (index >= pattern.length) return

    const duration = pattern[index]
    const isVibrate = index % 2 === 0

    if (isVibrate && duration > 0) {
      this.vibrateByDuration(duration)
    }

    setTimeout(() => {
      this.executePattern(pattern, index + 1)
    }, duration)
  }

  vibrateByDuration(duration) {
    try {
      if (duration <= 15) {
        this.vibrateShort()
      } else if (duration <= 25) {
        this.vibrateMedium()
      } else if (duration <= 40) {
        this.vibrateHeavy()
      } else {
        this.vibrateLong()
      }
    } catch (error) {
      console.error('按时长震动失败:', error)
    }
  }

  tapFeedback() {
    this.vibrateShort()
  }

  successFeedback() {
    this.vibrateMedium()
    setTimeout(() => this.vibrateShort(), 100)
  }

  errorFeedback() {
    this.vibrateHeavy()
    setTimeout(() => this.vibrateHeavy(), 150)
  }

  warningFeedback() {
    this.vibrateMedium()
    setTimeout(() => this.vibrateMedium(), 200)
  }

  comboFeedback(comboLevel) {
    const patterns = [
      [], 
      [10, 50, 10],
      [15, 50, 15, 50, 15],
      [20, 50, 20, 50, 20, 50, 20],
      [25, 40, 25, 40, 25, 40, 25, 40, 25]
    ]

    const patternIndex = Math.min(comboLevel, patterns.length - 1)
    this.vibratePattern(patterns[patternIndex])
  }

  urgentFeedback() {
    this.vibratePattern([30, 100, 30, 100, 30])
  }

  collapseFeedback() {
    this.vibratePattern([50, 50, 50, 50, 50, 50, 50])
  }

  toggleVibration() {
    this.isVibrationEnabled = !this.isVibrationEnabled
    return this.isVibrationEnabled
  }

  setVibrationEnabled(enabled) {
    this.isVibrationEnabled = enabled
  }

  isSupported() {
    return this.platform === 'wechat' || this.platform === 'douyin'
  }
}

module.exports = VibrationManager
