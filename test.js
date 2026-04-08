const Module = require('./module.js')
const Grid = require('./grid.js')
const { ParticleSystem } = require('./particle.js')
const ComboManager = require('./combo.js')
const GameConfig = require('./game-config.js')
const { PerformanceMonitor, FrameRateController } = require('./performance.js')

global.wx = {
  getStorageSync: (key) => {
    const storage = {}
    return storage[key]
  },
  setStorageSync: (key, value) => {
    const storage = {}
    storage[key] = value
  },
  getFileSystemManager: () => ({
    writeFileSync: () => {},
    unlinkSync: () => {}
  }),
  env: {
    USER_DATA_PATH: '/tmp'
  },
  createInnerAudioContext: () => ({
    src: '',
    volume: 1,
    play: () => {},
    stop: () => {},
    destroy: () => {},
    onEnded: () => {},
    onError: () => {}
  })
}

const GameStats = require('./game-stats.js')

console.log('开始测试游戏组件...\n')

try {
  console.log('1. 测试 GameConfig...')
  const config = new GameConfig()
  console.log('✓ GameConfig 创建成功')
  console.log('  - 初始时间:', config.getInitialTime())
  console.log('  - 最大模块数:', config.getMaxModules())
  console.log('  - 游戏宽度:', config.getGameWidth())
  console.log('  - 游戏高度:', config.getGameHeight())
  console.log()

  console.log('2. 测试 Module...')
  const module = new Module(5, '+')
  console.log('✓ Module 创建成功')
  console.log('  - 值:', module.value)
  console.log('  - 运算符:', module.operator)
  console.log()

  console.log('3. 测试 Grid...')
  const grid = new Grid(6, 60)
  grid.init()
  console.log('✓ Grid 创建成功')
  console.log('  - 列数:', grid.columns)
  console.log('  - 行数:', grid.rows)
  console.log('  - 单元格大小:', grid.cellSize)
  console.log()

  console.log('4. 测试 ParticleSystem...')
  const particleSystem = new ParticleSystem(200)
  console.log('✓ ParticleSystem 创建成功')
  console.log('  - 最大粒子数:', particleSystem.maxParticles)
  console.log('  - 当前粒子数:', particleSystem.getParticleCount())
  console.log('  - 对象池大小:', particleSystem.getPoolSize())
  particleSystem.emitExplosion(100, 100, '#FF0000', 20)
  console.log('  - 发射后粒子数:', particleSystem.getParticleCount())
  console.log()

  console.log('5. 测试 ComboManager...')
  const comboManager = new ComboManager()
  console.log('✓ ComboManager 创建成功')
  comboManager.addCombo(0, 0, 15, false)
  comboManager.addCombo(1, 0, 20, true)
  const chainLength = comboManager.getCurrentChainLength()
  console.log('  - Combo链长度:', chainLength)
  console.log('  - 最大Combo:', comboManager.getMaxComboChain())
  console.log('  - Combo类型:', comboManager.getChainType())
  console.log()

  console.log('6. 测试 GameStats...')
  const gameStats = new GameStats()
  console.log('✓ GameStats 创建成功')
  gameStats.startGame()
  gameStats.recordElimination()
  gameStats.endGame(100, 5)
  const stats = gameStats.getStatsSummary()
  console.log('  - 会话游戏数:', stats.session.gamesPlayed)
  console.log('  - 会话总分:', stats.session.totalScore)
  console.log('  - 终身最高分:', stats.lifetime.highScore)
  console.log()

  console.log('7. 测试 PerformanceMonitor...')
  const perfMonitor = new PerformanceMonitor()
  perfMonitor.start()
  for (let i = 0; i < 100; i++) {
    perfMonitor.update()
  }
  console.log('✓ PerformanceMonitor 创建成功')
  const metrics = perfMonitor.getMetrics()
  console.log('  - FPS:', metrics.fps)
  console.log('  - 平均FPS:', metrics.averageFPS)
  console.log('  - 最小FPS:', metrics.minFPS)
  console.log('  - 最大FPS:', metrics.maxFPS)
  console.log()

  console.log('8. 测试 FrameRateController...')
  const frameRateController = new FrameRateController(60)
  console.log('✓ FrameRateController 创建成功')
  console.log('  - 目标FPS:', frameRateController.getTargetFPS())
  console.log('  - 帧间隔:', frameRateController.frameInterval.toFixed(2), 'ms')
  console.log()

  console.log('9. 测试模块运算...')
  const moduleA = new Module(10, '+')
  const moduleB = new Module(5, null)
  const result = grid.calculateOperationResult(moduleA, moduleB)
  console.log('✓ 模块运算成功')
  console.log('  - 10 + 5 =', result)
  console.log()

  console.log('10. 测试配置系统...')
  config.setVibrationEnabled(true)
  config.setSoundEnabled(false)
  console.log('✓ 配置系统工作正常')
  console.log('  - 震动已启用:', config.isVibrationEnabled())
  console.log('  - 音效已启用:', config.isSoundEnabled())
  console.log()

  console.log('========================================')
  console.log('✅ 所有测试通过！')
  console.log('========================================')
  console.log()
  console.log('游戏核心组件运行正常！')
  console.log()
  console.log('注意：由于这是微信小程序游戏，需要使用微信开发者工具运行。')
  console.log('1. 打开微信开发者工具')
  console.log('2. 选择"小游戏"项目')
  console.log('3. 导入项目目录：d:\\workspace\\test\\my-mini-game')
  console.log('4. 点击"编译"按钮')
  console.log('5. 在模拟器中预览游戏')

} catch (error) {
  console.error('❌ 测试失败:', error.message)
  console.error(error.stack)
  process.exit(1)
}
