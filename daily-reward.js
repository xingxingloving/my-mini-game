class DailyRewardManager {
  constructor(adManager) {
    this.adManager = adManager
    this.isShowing = false
    this.rewards = [
      { day: 1, coins: 100, icon: '🎁' },
      { day: 2, coins: 200, icon: '🎁' },
      { day: 3, coins: 300, icon: '🎁' },
      { day: 4, coins: 400, icon: '🎁' },
      { day: 5, coins: 500, icon: '🎁' },
      { day: 6, coins: 600, icon: '🎁' },
      { day: 7, coins: 1000, icon: '🎉' }
    ]
  }

  init() {
    this.loadConsecutiveDays()
  }

  loadConsecutiveDays() {
    const api = this.getPlatformAPI()
    if (!api) return 0
    
    try {
      const today = new Date().toDateString()
      const lastClaimDate = api.getStorageSync('lastClaimDate') || ''
      const consecutiveDays = api.getStorageSync('consecutiveDays') || 0
      const lastLoginDate = api.getStorageSync('lastLoginDate') || ''

      if (lastClaimDate !== today && lastLoginDate !== today) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        
        if (lastLoginDate === yesterday.toDateString()) {
          api.setStorageSync('consecutiveDays', consecutiveDays + 1)
        } else if (lastLoginDate !== today) {
          api.setStorageSync('consecutiveDays', 0)
        }
      }

      api.setStorageSync('lastLoginDate', today)
      return api.getStorageSync('consecutiveDays') || 0
    } catch (error) {
      console.error('加载连续天数失败:', error)
      return 0
    }
  }

  getConsecutiveDays() {
    const api = this.getPlatformAPI()
    if (!api) return 0
    
    try {
      return api.getStorageSync('consecutiveDays') || 0
    } catch (error) {
      return 0
    }
  }

  getCurrentDay() {
    const consecutiveDays = this.getConsecutiveDays()
    return (consecutiveDays % 7) + 1
  }

  getCurrentReward() {
    const currentDay = this.getCurrentDay()
    return this.rewards[currentDay - 1] || this.rewards[0]
  }

  getTodayRewardStatus() {
    const api = this.getPlatformAPI()
    if (!api) return { claimed: false, canClaim: false }
    
    try {
      const today = new Date().toDateString()
      const lastClaimDate = api.getStorageSync('lastClaimDate') || ''
      return {
        claimed: lastClaimDate === today,
        canClaim: lastClaimDate !== today
      }
    } catch (error) {
      return { claimed: false, canClaim: false }
    }
  }

  claimDailyReward(onSuccess, onFail) {
    const api = this.getPlatformAPI()
    if (!api) {
      if (onFail) onFail()
      return
    }

    const status = this.getTodayRewardStatus()
    if (!status.canClaim) {
      console.log('今日奖励已领取')
      if (onFail) onFail()
      return
    }

    const result = this.adManager.showRewardedVideoForDailyReward(() => {
      this.onRewardClaimed()
      if (onSuccess) onSuccess(this.getCurrentReward())
    })

    if (!result.success) {
      console.log('观看广告失败:', result.reason)
      if (onFail) onFail()
    }
  }

  onRewardClaimed() {
    const api = this.getPlatformAPI()
    if (!api) return
    
    try {
      const today = new Date().toDateString()
      api.setStorageSync('lastClaimDate', today)
      
      const consecutiveDays = this.getConsecutiveDays() + 1
      api.setStorageSync('consecutiveDays', consecutiveDays)
    } catch (error) {
      console.error('保存奖励状态失败:', error)
    }
  }

  getRewardList() {
    const consecutiveDays = this.getConsecutiveDays()
    const currentDay = (consecutiveDays % 7) + 1
    
    return this.rewards.map((reward, index) => {
      const day = index + 1
      const isCurrentDay = day === currentDay
      const isPastDay = day < currentDay || (consecutiveDays >= 7 && day <= currentDay)
      
      return {
        ...reward,
        isCurrentDay,
        isPastDay,
        isLocked: day > currentDay && !isPastDay
      }
    })
  }

  getPlatformAPI() {
    if (typeof tt !== 'undefined') {
      return tt
    } else if (typeof wx !== 'undefined') {
      return wx
    }
    return null
  }

  show() {
    this.isShowing = true
  }

  hide() {
    this.isShowing = false
  }

  isShowingModal() {
    return this.isShowing
  }
}

module.exports = DailyRewardManager
