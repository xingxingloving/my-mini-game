const Module = require('./module.js')
const Grid = require('./grid.js')
const UIManager = require('./ui.js')
const AdManager = require('./ad.js')
const { ParticleSystem } = require('./particle.js')
const AudioManager = require('./audio.js')
const ComboManager = require('./combo.js')
const VibrationManager = require('./vibration.js')
const ScorePopup = require('./score-popup.js')
const DailyRewardManager = require('./daily-reward.js')
const ResourceManager = require('./resource-manager.js')
const GameConfig = require('./game-config.js')
const GameStats = require('./game-stats.js')
const { PerformanceMonitor, FrameRateController } = require('./performance.js')

class Game {
  constructor() {
    const platform = typeof tt !== 'undefined' ? tt : wx
    this.canvas = platform.createCanvas()
    this.ctx = this.canvas.getContext('2d')
    
    this.config = new GameConfig()
    this.gameWidth = this.config.getGameWidth()
    this.gameHeight = this.config.getGameHeight()
    this.cellSize = this.config.getCellSize()
    
    this.grid = new Grid(6, this.cellSize)
    this.ui = new UIManager(this.canvas, this.ctx)
    this.adManager = new AdManager()
    this.particleSystem = new ParticleSystem(this.config.get('performance.particleLimit', 200))
    this.audioManager = new AudioManager()
    this.comboManager = new ComboManager()
    this.vibrationManager = new VibrationManager()
    this.scorePopup = new ScorePopup()
    this.dailyRewardManager = new DailyRewardManager(this.adManager)
    this.resourceManager = new ResourceManager()
    this.gameStats = new GameStats()
    this.performanceMonitor = new PerformanceMonitor()
    this.frameRateController = new FrameRateController(this.config.get('game.targetFPS', 60))
    
    this.initGameState()
    this.initEventListeners()
    this.adManager.init()
    this.audioManager.init()
    this.dailyRewardManager.init()
    this.performanceMonitor.start()
  }

  initGameState() {
    const initialTime = this.config.getInitialTime()
    const comboTimeout = this.config.get('gameplay.comboTimeout', 3000)

    this.gameState = {
      score: 0,
      highScore: this.loadHighScore(),
      combo: 0,
      timeLeft: initialTime,
      level: 1,
      isGameOver: false,
      isPaused: false,
      isShowingDailyReward: false,
      isShowingHint: false,
      hintModules: [],
      lastComboTime: 0,
      comboTimeout: comboTimeout,
      hasRevived: false
    }
    
    this.lastTime = Date.now()
    this.spawnTimer = 0
    this.isRunning = false
    this.urgentVibrationTriggered = false
    
    this.grid.init()
    this.gameStats.startGame()
  }

  loadHighScore() {
    try {
      return wx.getStorageSync('highScore') || 0
    } catch (error) {
      console.error('加载最高分失败:', error)
      return 0
    }
  }

  saveHighScore() {
    try {
      const platform = typeof tt !== 'undefined' ? tt : wx
      if (this.gameState.score > this.gameState.highScore) {
        this.gameState.highScore = this.gameState.score
        platform.setStorageSync('highScore', this.gameState.highScore)
      }
    } catch (error) {
      console.error('保存最高分失败:', error)
    }
  }

  initEventListeners() {
    const platform = typeof tt !== 'undefined' ? tt : wx
    platform.onTouchStart(this.handleTouchStart.bind(this))
    platform.onTouchMove(this.handleTouchMove.bind(this))
    platform.onTouchEnd(this.handleTouchEnd.bind(this))
  }

  handleTouchStart(e) {
    const touch = e.touches[0]
    const x = touch.clientX
    const y = touch.clientY

    if (this.gameState.isShowingDailyReward) {
      this.handleDailyRewardClick(x, y)
    } else if (this.gameState.isGameOver) {
      this.handleGameOverClick(x, y)
    } else if (this.gameState.isPaused) {
      this.handlePauseClick(x, y)
    } else {
      this.handleGameClick(x, y)
    }
  }

  handleTouchMove(e) {
  }

  handleTouchEnd(e) {
  }

  handleGameClick(x, y) {
    const { gridX, gridY } = this.grid.pixelToGrid(x, y)
    const module = this.grid.getModule(gridX, gridY)
    
    if (module) {
      this.tryCombineModule(gridX, gridY, module)
    }

    const buttonSize = 55
    const padding = 15
    const bottomY = this.gameHeight - buttonSize - padding

    if (this.ui.isButtonClicked(x, y, padding, bottomY, buttonSize, buttonSize)) {
      this.useHint()
    }

    if (this.ui.isButtonClicked(x, y, this.gameWidth - buttonSize - padding, bottomY, buttonSize, buttonSize)) {
      this.shareGame()
    }

    const dailyRewardButtonX = padding * 2 + buttonSize
    const dailyRewardButtonWidth = buttonSize + 20

    if (this.ui.isButtonClicked(x, y, dailyRewardButtonX, bottomY, dailyRewardButtonWidth, buttonSize)) {
      this.showDailyReward()
    }

    const pauseButtonSize = 40
    const pauseButtonX = this.gameWidth - pauseButtonSize - padding
    const pauseButtonY = padding

    if (this.ui.isCircleButtonClicked(x, y, pauseButtonX + pauseButtonSize / 2, pauseButtonY + pauseButtonSize / 2, pauseButtonSize / 2)) {
      this.pauseGame()
    }
  }

  handleGameOverClick(x, y) {
    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2
    const canRevive = this.adManager.isReviveAvailable() && !this.gameState.hasRevived
    const buttonWidth = 70
    const buttonHeight = 45
    const buttonY = centerY + 60

    if (canRevive) {
      const reviveButtonX = centerX - 75
      const restartButtonX = centerX + 5

      if (this.ui.isButtonClicked(x, y, reviveButtonX, buttonY, buttonWidth, buttonHeight)) {
        this.tryRevive()
      } else if (this.ui.isButtonClicked(x, y, restartButtonX, buttonY, buttonWidth, buttonHeight)) {
        this.restartGame()
      }
    } else {
      const restartButtonX = centerX - 60
      const restartButtonWidth = 120

      if (this.ui.isButtonClicked(x, y, restartButtonX, buttonY, restartButtonWidth, buttonHeight)) {
        this.restartGame()
      }
    }
  }

  handlePauseClick(x, y) {
    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2
    const resumeButtonY = centerY + 30
    const buttonWidth = 70
    const buttonHeight = 45

    const resumeButtonX = centerX - 75
    const restartButtonX = centerX + 5

    if (this.ui.isButtonClicked(x, y, resumeButtonX, resumeButtonY, buttonWidth, buttonHeight)) {
      this.resumeGame()
    } else if (this.ui.isButtonClicked(x, y, restartButtonX, resumeButtonY, buttonWidth, buttonHeight)) {
      this.restartGame()
    }
  }

  tryCombineModule(gridX, gridY, module) {
    const bestMatch = this.grid.findBestCombination(gridX, gridY, module)
    
    if (bestMatch) {
      const target = bestMatch
      const newModule = this.executeOperation(module, target.module, target.direction)
      
      const centerX = (gridX * this.cellSize + target.x * this.cellSize) / 2 + this.cellSize / 2
      const centerY = (gridY * this.cellSize + target.y * this.cellSize) / 2 + this.cellSize / 2
      
      const isElimination = newModule === null
      this.comboManager.addCombo(gridX, gridY, newModule ? newModule.value : 0, isElimination)
      
      if (newModule) {
        this.grid.removeModule(gridX, gridY)
        this.grid.removeModule(target.x, target.y)
        this.grid.addModule(newModule, target.x, target.y)
        newModule.popEffect()
        
        this.updateScore(10)
        this.updateCombo()
        
        const multiplier = this.getComboMultiplier()
        this.scorePopup.addPopup(centerX, centerY, Math.floor(10 * multiplier), '#4CAF50')
        
        this.particleSystem.emitExplosion(centerX, centerY, module.color, 15)
        this.audioManager.playCombine()
        this.vibrationManager.tapFeedback()
      } else {
        this.grid.removeModule(gridX, gridY)
        this.grid.removeModule(target.x, target.y)
        this.updateScore(50)
        this.updateCombo()
        
        const multiplier = this.getComboMultiplier()
        this.scorePopup.addPopup(centerX, centerY, Math.floor(50 * multiplier), '#FFD700', 28)
        
        this.particleSystem.emitExplosion(centerX, centerY, '#FFD700', 25)
        this.audioManager.playCombine()
        this.vibrationManager.successFeedback()
        
        if (this.gameState.combo > 1) {
          this.particleSystem.emitCombo(centerX, centerY)
          this.audioManager.playCombo(this.gameState.combo)
          this.vibrationManager.comboFeedback(this.gameState.combo)
        }
      }
      
      this.grid.applyGravity()
      this.checkCollapse()
    }
  }

  executeOperation(moduleA, moduleB, direction) {
    let result = 0
    const operator = moduleA.operator

    switch (operator) {
      case '+':
        result = moduleA.value + moduleB.value
        break
      case '-':
        result = moduleA.value - moduleB.value
        break
      case '*':
        result = moduleA.value * moduleB.value
        break
    }

    if (result === 0) {
      return null
    }

    let newOperator = '+'
    let newColor = 'green'
    
    if (result < 0) {
      newOperator = '-'
      newColor = 'orange'
    } else if (result > 0) {
      newOperator = '+'
      newColor = 'green'
    }

    const absResult = Math.abs(result)
    if (absResult > 9) {
      newOperator = '*'
      newColor = 'purple'
    }

    const finalValue = absResult > 99 ? 99 : absResult

    return new Module(finalValue, newOperator, newColor, moduleA.x, moduleA.y)
  }

  updateScore(points) {
    const multiplier = this.getComboMultiplier()
    this.gameState.score += Math.floor(points * multiplier)
  }

  updateCombo() {
    const now = Date.now()
    if (now - this.gameState.lastComboTime < this.gameState.comboTimeout) {
      this.gameState.combo++
    } else {
      this.gameState.combo = 1
    }
    this.gameState.lastComboTime = now
  }

  getComboMultiplier() {
    if (this.gameState.combo >= 10) return 3.0
    if (this.gameState.combo >= 7) return 2.5
    if (this.gameState.combo >= 5) return 2.0
    if (this.gameState.combo >= 3) return 1.5
    return 1.0
  }

  getComboText() {
    const combo = this.gameState.combo
    if (combo >= 10) return '🔥🔥🔥 超级连击!'
    if (combo >= 7) return '🔥🔥 完美连击!'
    if (combo >= 5) return '🔥 优秀连击!'
    if (combo >= 3) return '⚡ 连击!'
    if (combo >= 2) return '💫 双连击!'
    return ''
  }

  checkCollapse() {
    if (this.grid.checkCollapse()) {
      this.gameOver()
    }
  }

  spawnModule() {
    const column = Math.floor(Math.random() * this.grid.columns)
    const topRow = this.grid.getTopRowInColumn(column)
    
    if (topRow > 0) {
      const value = Math.floor(Math.random() * 9) + 1
      const operators = ['+', '-', '*']
      const operator = operators[Math.floor(Math.random() * operators.length)]
      
      let color = 'green'
      if (operator === '-') {
        color = 'orange'
      } else if (operator === '*') {
        color = 'purple'
      }
      
      const module = new Module(value, operator, color, column, topRow - 1)
      this.grid.addModule(module, column, topRow - 1)
      module.popEffect()
      
      const spawnX = column * this.cellSize + this.cellSize / 2
      const spawnY = (topRow - 1) * this.cellSize + this.cellSize / 2
      this.particleSystem.emitExplosion(spawnX, spawnY, color, 10)
      this.audioManager.playPopup()
    }
  }

  update(deltaTime) {
    if (!this.isRunning || this.gameState.isGameOver || this.gameState.isPaused) {
      return
    }

    this.grid.updateModules(deltaTime)
    this.particleSystem.update()
    this.scorePopup.update()

    this.spawnTimer += deltaTime
    const spawnInterval = this.config.getSpawnInterval()
    if (this.spawnTimer >= spawnInterval) {
      this.spawnModule()
      this.spawnTimer = 0
    }

    this.gameState.timeLeft -= deltaTime / 1000
    if (this.gameState.timeLeft <= 0) {
      this.gameState.timeLeft = 0
      this.gameOver()
    }

    if (this.gameState.timeLeft <= 3 && !this.urgentVibrationTriggered) {
      this.vibrationManager.urgentFeedback()
      this.urgentVibrationTriggered = true
    }

    if (this.gameState.timeLeft > 3) {
      this.urgentVibrationTriggered = false
    }

    const comboTimeout = this.config.get('gameplay.comboTimeout', 3000)
    if (Date.now() - this.gameState.lastComboTime > comboTimeout) {
      this.gameState.combo = 0
    }

    const maxModules = this.config.getMaxModules()
    if (this.grid.getTotalModuleCount() > maxModules) {
      this.gameOver()
    }
  }

  draw() {
    this.ui.clear()
    this.ui.drawBackground()
    
    this.grid.draw(this.ctx)
    this.particleSystem.draw(this.ctx)
    this.scorePopup.draw(this.ctx)
    
    this.performanceMonitor.setMetric('particles', this.particleSystem.getParticleCount())
    this.performanceMonitor.setMetric('modules', this.grid.getTotalModuleCount())
    
    const isUrgent = this.gameState.timeLeft <= 10
    const isCritical = this.gameState.timeLeft <= 3
    const comboText = this.getComboText()
    
    this.ui.drawScore(this.gameState.score, this.gameState.highScore)
    this.ui.drawTime(Math.ceil(this.gameState.timeLeft), isUrgent, isCritical)
    this.ui.drawCombo(this.gameState.combo, comboText)
    
    if (this.comboManager.isChainActive()) {
      const comboProgress = this.comboManager.getChainProgress()
      const comboColor = this.comboManager.getChainColor()
      this.ui.drawComboProgress(comboProgress, comboColor)
    }
    
    this.ui.drawLevel(this.gameState.level)
    this.ui.drawButtonIcons()

    if (this.gameState.isGameOver) {
      const canRevive = this.adManager.isReviveAvailable() && !this.gameState.hasRevived
      this.ui.drawGameOver(this.gameState.score, this.gameState.highScore, canRevive)
    }

    if (this.gameState.isShowingDailyReward) {
      const rewardList = this.dailyRewardManager.getRewardList()
      const currentDay = this.dailyRewardManager.getCurrentDay()
      const status = this.dailyRewardManager.getTodayRewardStatus()
      this.ui.drawDailyReward(rewardList, currentDay, status.canClaim)
    }

    if (this.gameState.isShowingHint) {
      this.ui.drawHint(this.gameState.hintModules)
    }

    if (this.gameState.isPaused) {
      this.ui.drawPause()
    } else {
      this.ui.drawPauseButton()
    }
  }

  gameLoop() {
    if (!this.frameRateController.shouldUpdate()) {
      if (this.isRunning) {
        requestAnimationFrame(this.gameLoop.bind(this))
      }
      return
    }

    const deltaTime = this.frameRateController.getDeltaTime() * 1000

    this.update(deltaTime)
    this.draw()
    
    this.performanceMonitor.update()

    if (this.isRunning) {
      requestAnimationFrame(this.gameLoop.bind(this))
    }
  }

  start() {
    this.isRunning = true
    this.gameLoop()
  }

  pauseGame() {
    this.gameState.isPaused = true
    this.vibrationManager.tapFeedback()
  }

  resumeGame() {
    this.gameState.isPaused = false
    this.lastTime = Date.now()
    this.vibrationManager.tapFeedback()
  }



  tryRevive() {
    const result = this.adManager.showRewardedVideoForRevive(() => {
      this.reviveGame()
    })

    if (!result.success) {
      console.log('复活广告展示失败:', result.reason)
      this.vibrationManager.errorFeedback()
    } else {
      this.vibrationManager.tapFeedback()
    }
  }

  reviveGame() {
    this.gameState.isGameOver = false
    this.gameState.hasRevived = true
    this.gameState.timeLeft = 30
    this.gameState.combo = 0
    
    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2
    this.particleSystem.emitExplosion(centerX, centerY, '#4CAF50', 30)
    
    this.vibrationManager.successFeedback()
    this.audioManager.playPopup()
    
    this.lastTime = Date.now()
    this.adManager.hideBanner()
  }

  showDailyReward() {
    this.gameState.isShowingDailyReward = true
    this.vibrationManager.tapFeedback()
  }

  hideDailyReward() {
    this.gameState.isShowingDailyReward = false
    this.vibrationManager.tapFeedback()
  }

  claimDailyReward() {
    this.dailyRewardManager.claimDailyReward(
      (reward) => {
        console.log('领取奖励成功:', reward)
        this.vibrationManager.successFeedback()
        
        const centerX = this.gameWidth / 2
        const centerY = this.gameHeight / 2
        this.particleSystem.emitExplosion(centerX, centerY, '#FFD700', 50)
        
        setTimeout(() => {
          this.hideDailyReward()
        }, 500)
      },
      () => {
        console.log('领取奖励失败')
        this.vibrationManager.errorFeedback()
      }
    )
  }

  handleDailyRewardClick(x, y) {
    const centerX = this.gameWidth / 2
    const buttonY = 200
    const buttonWidth = 200
    const buttonHeight = 45

    if (this.ui.isButtonClicked(x, y, centerX - buttonWidth / 2, buttonY, buttonWidth, buttonHeight)) {
      const status = this.dailyRewardManager.getTodayRewardStatus()
      if (status.canClaim) {
        this.claimDailyReward()
      } else {
        this.hideDailyReward()
      }
    }
  }

  restartGame() {
    this.initGameState()
    this.particleSystem.clear()
    this.comboManager.reset()
    this.adManager.hideBanner()
    this.audioManager.playPopup()
  }

  gameOver() {
    this.gameState.isGameOver = true
    this.saveHighScore()
    this.gameStats.endGame(this.gameState.score, this.gameState.combo)
    
    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2
    this.particleSystem.emitCollapse(centerX, centerY)
    this.vibrationManager.errorFeedback()
    this.audioManager.playGameOver()
    
    const interstitialInterval = this.config.get('ads.interstitialInterval', 5)
    this.adManager.onGameComplete(interstitialInterval)
    this.adManager.showBanner()
  }

  useHint() {
    if (this.adManager.getRemainingHints() > 0) {
      this.adManager.useHint()
      this.showHint()
      this.vibrationManager.tapFeedback()
    } else {
      const result = this.adManager.showRewardedVideoForHint(() => {
        console.log('观看广告获得提示')
        this.showHint()
        this.vibrationManager.successFeedback()
      })

      if (!result.success) {
        console.log('观看广告获得提示失败:', result.reason)
        this.vibrationManager.errorFeedback()
      }
    }
  }

  showHint() {
    const bestCombination = this.findBestHint()
    if (bestCombination) {
      const { module1, module2 } = bestCombination
      this.gameState.isShowingHint = true
      this.gameState.hintModules = [
        { x: module1.x, y: module1.y },
        { x: module2.x, y: module2.y }
      ]
      
      setTimeout(() => {
        this.gameState.isShowingHint = false
        this.gameState.hintModules = []
      }, 3000)
    }
  }

  findBestHint() {
    const modules = this.grid.getAllModules()
    let bestCombination = null
    let bestScore = -Infinity

    for (const moduleInfo of modules) {
      const module = moduleInfo.module
      const gridX = moduleInfo.x
      const gridY = moduleInfo.y

      const bestMatch = this.grid.findBestCombination(gridX, gridY, module)
      
      if (bestMatch) {
        const isElimination = this.calculateOperationResult(module, bestMatch.module) === 0
        let score = isElimination ? 100 : 50

        if (score > bestScore) {
          bestScore = score
          bestCombination = {
            module1: module,
            module2: bestMatch.module
          }
        }
      }
    }

    return bestCombination
  }

  calculateOperationResult(moduleA, moduleB) {
    const operator = moduleA.operator
    let result = 0

    switch (operator) {
      case '+':
        result = moduleA.value + moduleB.value
        break
      case '-':
        result = moduleA.value - moduleB.value
        break
      case '*':
        result = moduleA.value * moduleB.value
        break
    }

    return result
  }

  shareGame() {
    console.log('分享游戏')
  }
}

const game = new Game()
game.start()
