class ComboManager {
  constructor() {
    this.comboChain = []
    this.maxComboChain = 0
    this.comboStartTime = 0
    this.chainTimeout = 5000
  }

  startChain() {
    this.comboChain = []
    this.maxComboChain = 0
    this.comboStartTime = Date.now()
  }

  addCombo(gridX, gridY, result, isElimination) {
    const now = Date.now()
    
    if (now - this.comboStartTime > this.chainTimeout) {
      this.startChain()
      this.comboStartTime = now
    }

    this.comboChain.push({
      gridX: gridX,
      gridY: gridY,
      result: result,
      isElimination: isElimination,
      timestamp: now
    })

    if (this.comboChain.length > this.maxComboChain) {
      this.maxComboChain = this.comboChain.length
    }

    return this.comboChain.length
  }

  getCurrentChainLength() {
    const now = Date.now()
    if (now - this.comboStartTime > this.chainTimeout) {
      return 0
    }
    return this.comboChain.length
  }

  getChainScore() {
    if (this.comboChain.length === 0) return 0

    let baseScore = 0
    let eliminationCount = 0

    for (const combo of this.comboChain) {
      if (combo.isElimination) {
        baseScore += 50
        eliminationCount++
      } else {
        baseScore += 10
      }
    }

    const chainBonus = this.comboChain.length * 5
    const eliminationBonus = eliminationCount * 20

    return baseScore + chainBonus + eliminationBonus
  }

  getChainType() {
    const length = this.comboChain.length
    if (length >= 10) return 'legendary'
    if (length >= 7) return 'epic'
    if (length >= 5) return 'great'
    if (length >= 3) return 'good'
    if (length >= 2) return 'combo'
    return 'none'
  }

  getChainText() {
    const type = this.getChainType()
    switch (type) {
      case 'legendary':
        return '🌟 传说连击! 🌟'
      case 'epic':
        return '⭐ 史诗连击! ⭐'
      case 'great':
        return '✨ 完美连击! ✨'
      case 'good':
        return '💫 优秀连击! 💫'
      case 'combo':
        return '⚡ 连击! ⚡'
      default:
        return ''
    }
  }

  getChainColor() {
    const type = this.getChainType()
    switch (type) {
      case 'legendary':
        return '#ff0066'
      case 'epic':
        return '#ff6600'
      case 'great':
        return '#ffcc00'
      case 'good':
        return '#33cc33'
      case 'combo':
        return '#00ccff'
      default:
        return '#ffffff'
    }
  }

  isChainActive() {
    const now = Date.now()
    return now - this.comboStartTime <= this.chainTimeout
  }

  getChainProgress() {
    const now = Date.now()
    const elapsed = now - this.comboStartTime
    const progress = Math.max(0, 1 - elapsed / this.chainTimeout)
    return progress
  }

  reset() {
    this.comboChain = []
    this.maxComboChain = 0
    this.comboStartTime = 0
  }

  getMaxComboChain() {
    return this.maxComboChain
  }
}

module.exports = ComboManager
