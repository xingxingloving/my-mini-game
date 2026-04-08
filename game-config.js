class GameConfig {
  constructor() {
    this.defaultConfig = {
      game: {
        width: 375,
        height: 667,
        targetFPS: 60,
        cellSize: 60,
        gridColumns: 6,
        gridRows: 15,
        maxModules: 150
      },
      gameplay: {
        initialTime: 60,
        reviveTime: 30,
        spawnInterval: 2000,
        comboTimeout: 3000,
        comboChainTimeout: 5000
      },
      scoring: {
        baseScore: 10,
        eliminationScore: 50,
        comboMultipliers: {
          0: 1.0,
          3: 1.5,
          5: 2.0,
          7: 2.5,
          10: 3.0
        }
      },
      limits: {
        maxModuleValue: 99,
        maxComboChain: 10,
        maxRevivePerDay: 3,
        maxHintPerGame: 2,
        maxBounces: 1,
        collapseHeight: 6
      },
      physics: {
        gravity: 0.5,
        bounceDecay: 0.3,
        maxVelocity: 15
      },
      ui: {
        scoreFontSize: 24,
        highScoreFontSize: 14,
        timeFontSize: 26,
        comboFontSize: 18,
        buttonSize: 55,
        buttonPadding: 15
      },
      ads: {
        interstitialInterval: 5,
        rewardedVideoTimeout: 5000
      },
      rewards: {
        daily: [100, 200, 300, 400, 500, 600, 1000],
        hintDuration: 3000,
        hintColor: '#ffff00'
      },
      performance: {
        maxCacheSize: 50,
        maxMemoryUsage: 30 * 1024 * 1024,
        particleLimit: 200,
        popupLimit: 20
      },
      accessibility: {
        vibrationEnabled: true,
        soundEnabled: true,
        musicEnabled: false
      }
    }

    this.userConfig = {}
    this.loadUserConfig()
  }

  loadUserConfig() {
    const api = this.getPlatformAPI()
    if (!api) return

    try {
      const savedConfig = api.getStorageSync('gameConfig')
      if (savedConfig) {
        this.userConfig = savedConfig
      }
    } catch (error) {
      console.error('加载用户配置失败:', error)
    }
  }

  saveUserConfig() {
    const api = this.getPlatformAPI()
    if (!api) return

    try {
      api.setStorageSync('gameConfig', this.userConfig)
    } catch (error) {
      console.error('保存用户配置失败:', error)
    }
  }

  get(path, defaultValue = null) {
    const keys = path.split('.')
    let value = this.defaultConfig

    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key]
      } else {
        return defaultValue
      }
    }

    return value
  }

  set(path, value) {
    const keys = path.split('.')
    let obj = this.userConfig

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i]
      if (!(key in obj)) {
        obj[key] = {}
      }
      obj = obj[key]
    }

    obj[keys[keys.length - 1]] = value
    this.saveUserConfig()
  }

  getGameWidth() {
    return this.get('game.width', 375)
  }

  getGameHeight() {
    return this.get('game.height', 667)
  }

  getCellSize() {
    return this.get('game.cellSize', 60)
  }

  getInitialTime() {
    return this.get('gameplay.initialTime', 60)
  }

  getReviveTime() {
    return this.get('gameplay.reviveTime', 30)
  }

  getSpawnInterval() {
    return this.get('gameplay.spawnInterval', 2000)
  }

  getComboMultiplier(combo) {
    const multipliers = this.get('scoring.comboMultipliers', {})
    let multiplier = 1.0

    for (const [threshold, value] of Object.entries(multipliers)) {
      if (combo >= parseInt(threshold)) {
        multiplier = value
      }
    }

    return multiplier
  }

  getMaxModules() {
    return this.get('game.maxModules', 150)
  }

  getMaxModuleValue() {
    return this.get('limits.maxModuleValue', 99)
  }

  isVibrationEnabled() {
    const userSetting = this.get('accessibility.vibrationEnabled', true)
    return userSetting
  }

  setVibrationEnabled(enabled) {
    this.set('accessibility.vibrationEnabled', enabled)
  }

  isSoundEnabled() {
    const userSetting = this.get('accessibility.soundEnabled', true)
    return userSetting
  }

  setSoundEnabled(enabled) {
    this.set('accessibility.soundEnabled', enabled)
  }

  isMusicEnabled() {
    const userSetting = this.get('accessibility.musicEnabled', false)
    return userSetting
  }

  setMusicEnabled(enabled) {
    this.set('accessibility.musicEnabled', enabled)
  }

  getPlatformAPI() {
    if (typeof tt !== 'undefined') {
      return tt
    } else if (typeof wx !== 'undefined') {
      return wx
    }
    return null
  }

  resetToDefault() {
    this.userConfig = {}
    this.saveUserConfig()
  }

  exportConfig() {
    return {
      default: this.defaultConfig,
      user: this.userConfig
    }
  }

  importConfig(config) {
    if (config.user) {
      this.userConfig = config.user
      this.saveUserConfig()
    }
  }
}

module.exports = GameConfig
