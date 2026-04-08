class AdManager {
  constructor() {
    this.platform = this.detectPlatform()
    this.rewardedVideoAd = null
    this.interstitialAd = null
    this.bannerAd = null
    this.gamesCompleted = 0
    this.dailyRewardClaimed = false
    this.reviveCount = 0
    this.maxRevivePerDay = 3
    this.hintCount = 0
    this.maxHintPerGame = 2
    
    this.adConfig = {
      wechat: {
        rewardedVideoId: 'your-wechat-rewarded-video-id',
        interstitialId: 'your-wechat-interstitial-id',
        bannerId: 'your-wechat-banner-id'
      },
      douyin: {
        rewardedVideoId: 'your-douyin-rewarded-video-id',
        interstitialId: 'your-douyin-interstitial-id',
        bannerId: 'your-douyin-banner-id'
      }
    }
    
    this.currentRewardCallback = null
    this.currentRewardType = null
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

  init() {
    try {
      console.log('初始化广告系统，平台:', this.platform)
      this.resetDailyRevives()
      this.loadDailyRewardStatus()
      this.initRewardedVideoAd()
      this.initInterstitialAd()
      this.initBannerAd()
    } catch (error) {
      console.error('广告初始化失败:', error)
    }
  }

  getAdUnitId(type) {
    const config = this.adConfig[this.platform]
    if (!config) {
      console.error('未找到平台广告配置:', this.platform)
      return null
    }
    
    switch (type) {
      case 'rewardedVideo':
        return config.rewardedVideoId
      case 'interstitial':
        return config.interstitialId
      case 'banner':
        return config.bannerId
      default:
        return null
    }
  }

  initRewardedVideoAd() {
    const api = this.getPlatformAPI()
    if (!api || !api.createRewardedVideoAd) {
      console.log('平台不支持激励视频广告')
      return
    }

    const adUnitId = this.getAdUnitId('rewardedVideo')
    if (!adUnitId) {
      console.error('激励视频广告ID未配置')
      return
    }

    try {
      this.rewardedVideoAd = api.createRewardedVideoAd({ adUnitId })

      this.rewardedVideoAd.onLoad(() => {
        console.log('激励视频广告加载成功')
      })

      this.rewardedVideoAd.onError((err) => {
        console.error('激励视频广告加载失败:', err)
      })

      this.rewardedVideoAd.onClose((res) => {
        if (res && res.isEnded || res === undefined) {
          console.log('用户完整观看广告')
          this.onRewardedVideoComplete()
        } else {
          console.log('用户未看完广告')
          this.onRewardedVideoIncomplete()
        }
      })
    } catch (error) {
      console.error('初始化激励视频广告失败:', error)
    }
  }

  initInterstitialAd() {
    const api = this.getPlatformAPI()
    if (!api || !api.createInterstitialAd) {
      console.log('平台不支持插屏广告')
      return
    }

    const adUnitId = this.getAdUnitId('interstitial')
    if (!adUnitId) {
      console.error('插屏广告ID未配置')
      return
    }

    try {
      this.interstitialAd = api.createInterstitialAd({ adUnitId })

      this.interstitialAd.onLoad(() => {
        console.log('插屏广告加载成功')
      })

      this.interstitialAd.onError((err) => {
        console.error('插屏广告加载失败:', err)
      })

      this.interstitialAd.onClose(() => {
        console.log('插屏广告关闭')
        this.loadInterstitial()
      })
    } catch (error) {
      console.error('初始化插屏广告失败:', error)
    }
  }

  initBannerAd() {
    const api = this.getPlatformAPI()
    if (!api || !api.createBannerAd) {
      console.log('平台不支持Banner广告')
      return
    }

    const adUnitId = this.getAdUnitId('banner')
    if (!adUnitId) {
      console.error('Banner广告ID未配置')
      return
    }

    try {
      const systemInfo = api.getSystemInfoSync()
      const screenWidth = systemInfo.screenWidth
      const bannerWidth = Math.min(320, screenWidth - 20)
      
      this.bannerAd = api.createBannerAd({
        adUnitId,
        style: {
          left: (screenWidth - bannerWidth) / 2,
          top: 667 - 50,
          width: bannerWidth,
          height: 50
        }
      })

      this.bannerAd.onLoad(() => {
        console.log('Banner广告加载成功')
      })

      this.bannerAd.onError((err) => {
        console.error('Banner广告加载失败:', err)
      })

      this.bannerAd.onResize((size) => {
        console.log('Banner广告尺寸变化:', size)
      })

      this.hideBanner()
    } catch (error) {
      console.error('初始化Banner广告失败:', error)
    }
  }

  loadInterstitial() {
    if (this.interstitialAd) {
      this.interstitialAd.load().catch((err) => {
        console.error('加载插屏广告失败:', err)
      })
    }
  }

  showRewardedVideoForRevive(onReward) {
    if (this.reviveCount >= this.maxRevivePerDay) {
      console.log('今日复活次数已用完')
      return { success: false, reason: 'daily_limit' }
    }

    this.currentRewardCallback = onReward
    this.currentRewardType = 'revive'

    if (this.rewardedVideoAd) {
      this.rewardedVideoAd.show().catch((err) => {
        console.error('激励视频展示失败:', err)
        return this.rewardedVideoAd.load().then(() => {
          return this.rewardedVideoAd.show()
        }).catch((loadErr) => {
          console.error('重新加载并展示激励视频失败:', loadErr)
          return { success: false, reason: 'load_failed' }
        })
      })
      return { success: true }
    }
    return { success: false, reason: 'not_available' }
  }

  showRewardedVideoForDailyReward(onReward) {
    if (this.dailyRewardClaimed) {
      console.log('今日奖励已领取')
      return { success: false, reason: 'already_claimed' }
    }

    this.currentRewardCallback = onReward
    this.currentRewardType = 'daily'

    if (this.rewardedVideoAd) {
      this.rewardedVideoAd.show().catch((err) => {
        console.error('激励视频展示失败:', err)
        return this.rewardedVideoAd.load().then(() => {
          return this.rewardedVideoAd.show()
        }).catch((loadErr) => {
          console.error('重新加载并展示激励视频失败:', loadErr)
          return { success: false, reason: 'load_failed' }
        })
      })
      return { success: true }
    }
    return { success: false, reason: 'not_available' }
  }

  showRewardedVideoForHint(onReward) {
    if (this.hintCount >= this.maxHintPerGame) {
      console.log('本局提示次数已用完')
      return { success: false, reason: 'game_limit' }
    }

    this.currentRewardCallback = onReward
    this.currentRewardType = 'hint'

    if (this.rewardedVideoAd) {
      this.rewardedVideoAd.show().catch((err) => {
        console.error('激励视频展示失败:', err)
        return this.rewardedVideoAd.load().then(() => {
          return this.rewardedVideoAd.show()
        }).catch((loadErr) => {
          console.error('重新加载并展示激励视频失败:', loadErr)
          return { success: false, reason: 'load_failed' }
        })
      })
      return { success: true }
    }
    return { success: false, reason: 'not_available' }
  }

  onRewardedVideoComplete() {
    console.log('广告观看完成，发放奖励，类型:', this.currentRewardType)
    
    if (this.currentRewardCallback) {
      this.currentRewardCallback()
      this.currentRewardCallback = null
    }
    
    switch (this.currentRewardType) {
      case 'revive':
        this.useRevive()
        break
      case 'daily':
        this.claimDailyReward()
        break
      case 'hint':
        this.useHint()
        break
    }
    
    this.currentRewardType = null
  }

  onRewardedVideoIncomplete() {
    console.log('广告未完整观看，不发放奖励')
    this.currentRewardCallback = null
    this.currentRewardType = null
  }

  onGameComplete() {
    this.gamesCompleted++
    if (this.gamesCompleted % 5 === 0) {
      this.showInterstitial()
    }
    this.hintCount = 0
  }

  showInterstitial() {
    if (this.interstitialAd) {
      this.interstitialAd.show().catch((err) => {
        console.error('插屏广告展示失败:', err)
      })
    }
  }

  showBanner() {
    if (this.bannerAd) {
      this.bannerAd.show()
    }
  }

  hideBanner() {
    if (this.bannerAd) {
      this.bannerAd.hide()
    }
  }

  loadDailyRewardStatus() {
    const api = this.getPlatformAPI()
    if (!api) return
    
    try {
      const today = new Date().toDateString()
      const lastClaimDate = api.getStorageSync('lastClaimDate')
      this.dailyRewardClaimed = lastClaimDate === today
    } catch (error) {
      console.error('加载奖励状态失败:', error)
    }
  }

  claimDailyReward() {
    const api = this.getPlatformAPI()
    if (!api) return
    
    try {
      const today = new Date().toDateString()
      api.setStorageSync('lastClaimDate', today)
      this.dailyRewardClaimed = true
    } catch (error) {
      console.error('保存奖励状态失败:', error)
    }
  }

  useRevive() {
    this.reviveCount++
  }

  useHint() {
    this.hintCount++
  }

  getRemainingRevives() {
    return this.maxRevivePerDay - this.reviveCount
  }

  getRemainingHints() {
    return this.maxHintPerGame - this.hintCount
  }

  resetDailyRevives() {
    const api = this.getPlatformAPI()
    if (!api) return
    
    try {
      const today = new Date().toDateString()
      const lastResetDate = api.getStorageSync('lastResetDate') || ''
      
      if (lastResetDate !== today) {
        this.reviveCount = 0
        api.setStorageSync('lastResetDate', today)
      }
    } catch (error) {
      console.error('重置每日复活次数失败:', error)
    }
  }

  isDailyRewardAvailable() {
    return !this.dailyRewardClaimed
  }

  isReviveAvailable() {
    return this.getRemainingRevives() > 0
  }

  isHintAvailable() {
    return this.getRemainingHints() > 0
  }

  getDailyRewardStatus() {
    return {
      claimed: this.dailyRewardClaimed,
      canClaim: this.isDailyRewardAvailable()
    }
  }

  getReviveStatus() {
    return {
      used: this.reviveCount,
      max: this.maxRevivePerDay,
      remaining: this.getRemainingRevives(),
      available: this.isReviveAvailable()
    }
  }

  getHintStatus() {
    return {
      used: this.hintCount,
      max: this.maxHintPerGame,
      remaining: this.getRemainingHints(),
      available: this.isHintAvailable()
    }
  }

  destroy() {
    if (this.rewardedVideoAd) {
      this.rewardedVideoAd.destroy()
    }
    if (this.interstitialAd) {
      this.interstitialAd.destroy()
    }
    if (this.bannerAd) {
      this.bannerAd.destroy()
    }
  }
}

module.exports = AdManager
