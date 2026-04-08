class GameStats {
  constructor() {
    this.platform = this.detectPlatform()
    this.currentSession = {
      gamesPlayed: 0,
      totalScore: 0,
      totalCombos: 0,
      maxCombo: 0,
      totalPlayTime: 0,
      totalEliminations: 0,
      adsWatched: 0,
      hintsUsed: 0,
      revivesUsed: 0
    }

    this.lifetimeStats = {
      gamesPlayed: 0,
      totalScore: 0,
      highScore: 0,
      totalCombos: 0,
      maxCombo: 0,
      totalPlayTime: 0,
      totalEliminations: 0,
      adsWatched: 0,
      hintsUsed: 0,
      revivesUsed: 0,
      firstPlayDate: null,
      lastPlayDate: null,
      longestStreak: 0,
      currentStreak: 0
    }

    this.sessionStartTime = Date.now()
    this.currentGameStartTime = null
    this.loadLifetimeStats()
  }

  detectPlatform() {
    if (typeof tt !== 'undefined') {
      return 'douyin'
    } else if (typeof wx !== 'undefined') {
      return 'wechat'
    }
    return 'unknown'
  }

  getPlatformAPI() {
    return this.platform === 'douyin' ? tt : wx
  }

  loadLifetimeStats() {
    const api = this.getPlatformAPI()
    if (!api) return

    try {
      const saved = api.getStorageSync('gameStats')
      if (saved) {
        this.lifetimeStats = { ...this.lifetimeStats, ...saved }
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  saveLifetimeStats() {
    const api = this.getPlatformAPI()
    if (!api) return

    try {
      api.setStorageSync('gameStats', this.lifetimeStats)
    } catch (error) {
      console.error('保存统计数据失败:', error)
    }
  }

  startGame() {
    this.currentGameStartTime = Date.now()
  }

  endGame(score, combo) {
    const gameDuration = this.currentGameStartTime 
      ? Date.now() - this.currentGameStartTime 
      : 0

    this.currentSession.gamesPlayed++
    this.currentSession.totalScore += score
    this.currentSession.totalCombos += combo
    this.currentSession.maxCombo = Math.max(this.currentSession.maxCombo, combo)
    this.currentSession.totalPlayTime += gameDuration

    this.lifetimeStats.gamesPlayed++
    this.lifetimeStats.totalScore += score
    this.lifetimeStats.highScore = Math.max(this.lifetimeStats.highScore, score)
    this.lifetimeStats.totalCombos += combo
    this.lifetimeStats.maxCombo = Math.max(this.lifetimeStats.maxCombo, combo)
    this.lifetimeStats.totalPlayTime += gameDuration
    this.lifetimeStats.lastPlayDate = new Date().toISOString()

    if (!this.lifetimeStats.firstPlayDate) {
      this.lifetimeStats.firstPlayDate = new Date().toISOString()
    }

    this.updateStreak()
    this.saveLifetimeStats()
  }

  recordElimination() {
    this.currentSession.totalEliminations++
    this.lifetimeStats.totalEliminations++
  }

  recordAdWatched() {
    this.currentSession.adsWatched++
    this.lifetimeStats.adsWatched++
  }

  recordHintUsed() {
    this.currentSession.hintsUsed++
    this.lifetimeStats.hintsUsed++
  }

  recordReviveUsed() {
    this.currentSession.revivesUsed++
    this.lifetimeStats.revivesUsed++
  }

  updateStreak() {
    const today = new Date().toDateString()
    const lastPlay = this.lifetimeStats.lastPlayDate 
      ? new Date(this.lifetimeStats.lastPlayDate).toDateString() 
      : null

    if (!lastPlay) {
      this.lifetimeStats.currentStreak = 1
      this.lifetimeStats.longestStreak = 1
    } else if (today === lastPlay) {
    } else {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      if (lastPlay === yesterday.toDateString()) {
        this.lifetimeStats.currentStreak++
        this.lifetimeStats.longestStreak = Math.max(
          this.lifetimeStats.longestStreak,
          this.lifetimeStats.currentStreak
        )
      } else {
        this.lifetimeStats.currentStreak = 1
      }
    }
  }

  getSessionStats() {
    return {
      ...this.currentSession,
      sessionDuration: Date.now() - this.sessionStartTime,
      averageScore: this.currentSession.gamesPlayed > 0 
        ? Math.round(this.currentSession.totalScore / this.currentSession.gamesPlayed)
        : 0,
      averageCombo: this.currentSession.gamesPlayed > 0
        ? (this.currentSession.totalCombos / this.currentSession.gamesPlayed).toFixed(1)
        : 0
    }
  }

  getLifetimeStats() {
    return {
      ...this.lifetimeStats,
      averageScore: this.lifetimeStats.gamesPlayed > 0
        ? Math.round(this.lifetimeStats.totalScore / this.lifetimeStats.gamesPlayed)
        : 0,
      averageCombo: this.lifetimeStats.gamesPlayed > 0
        ? (this.lifetimeStats.totalCombos / this.lifetimeStats.gamesPlayed).toFixed(1)
        : 0,
      averagePlayTime: this.lifetimeStats.gamesPlayed > 0
        ? Math.round(this.lifetimeStats.totalPlayTime / this.lifetimeStats.gamesPlayed / 1000)
        : 0,
      playDays: this.lifetimeStats.firstPlayDate 
        ? Math.ceil((Date.now() - new Date(this.lifetimeStats.firstPlayDate).getTime()) / (1000 * 60 * 60 * 24))
        : 0
    }
  }

  getStatsSummary() {
    return {
      session: this.getSessionStats(),
      lifetime: this.getLifetimeStats()
    }
  }

  resetSession() {
    this.currentSession = {
      gamesPlayed: 0,
      totalScore: 0,
      totalCombos: 0,
      maxCombo: 0,
      totalPlayTime: 0,
      totalEliminations: 0,
      adsWatched: 0,
      hintsUsed: 0,
      revivesUsed: 0
    }
    this.sessionStartTime = Date.now()
  }

  resetLifetime() {
    this.lifetimeStats = {
      gamesPlayed: 0,
      totalScore: 0,
      highScore: 0,
      totalCombos: 0,
      maxCombo: 0,
      totalPlayTime: 0,
      totalEliminations: 0,
      adsWatched: 0,
      hintsUsed: 0,
      revivesUsed: 0,
      firstPlayDate: null,
      lastPlayDate: null,
      longestStreak: 0,
      currentStreak: 0
    }
    this.saveLifetimeStats()
  }

  exportStats() {
    return {
      session: this.currentSession,
      lifetime: this.lifetimeStats,
      exportDate: new Date().toISOString()
    }
  }

  importStats(stats) {
    if (stats.lifetime) {
      this.lifetimeStats = { ...this.lifetimeStats, ...stats.lifetime }
      this.saveLifetimeStats()
    }
  }
}

module.exports = GameStats
