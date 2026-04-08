class UIManager {
  constructor(canvas, ctx) {
    this.canvas = canvas
    this.ctx = ctx
    this.gameWidth = 375
    this.gameHeight = 667
  }

  drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.gameHeight)
    gradient.addColorStop(0, '#1a1a2e')
    gradient.addColorStop(1, '#16213e')
    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.gameWidth, this.gameHeight)

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    this.ctx.lineWidth = 1

    for (let x = 0; x <= this.gameWidth; x += 60) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, this.gameHeight)
      this.ctx.stroke()
    }

    for (let y = 0; y <= this.gameHeight; y += 60) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(this.gameWidth, y)
      this.ctx.stroke()
    }
  }

  drawScore(score, highScore) {
    this.ctx.save()

    const scoreX = 10
    const scoreY = 30

    this.ctx.shadowColor = 'rgba(255, 215, 0, 0.5)'
    this.ctx.shadowBlur = 15

    this.ctx.fillStyle = '#ffd700'
    this.ctx.font = 'bold 24px Arial'
    this.ctx.textAlign = 'left'
    this.ctx.fillText(`🏆 ${score}`, scoreX, scoreY)

    this.ctx.shadowBlur = 0

    if (highScore > 0) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      this.ctx.font = 'bold 14px Arial'
      this.ctx.fillText(`🥇 最高: ${highScore}`, scoreX, scoreY + 20)
    }

    this.ctx.restore()
  }

  drawTime(timeLeft, isUrgent = false, isCritical = false) {
    let textColor = '#ffffff'
    let scale = 1
    let glow = 0
    let backgroundColor = null

    if (timeLeft <= 3 && isCritical) {
      const flashPhase = Math.floor(Date.now() / 150) % 2
      textColor = flashPhase === 0 ? '#ff0000' : '#ffffff'
      scale = 1.3 + Math.sin(Date.now() / 100) * 0.1
      glow = 15
      backgroundColor = flashPhase === 0 ? 'rgba(255, 0, 0, 0.2)' : null
    } else if (timeLeft <= 5 && isCritical) {
      textColor = '#ff6b6b'
      scale = 1.2 + Math.sin(Date.now() / 200) * 0.1
      glow = 10
    } else if (timeLeft <= 10 && isUrgent) {
      textColor = '#ffa500'
      scale = 1.1 + Math.sin(Date.now() / 300) * 0.08
      glow = 5
    }

    if (backgroundColor) {
      this.ctx.fillStyle = backgroundColor
      this.ctx.beginPath()
      this.ctx.roundRect(this.gameWidth / 2 - 60, 5, 120, 50, 10)
      this.ctx.fill()
    }

    this.ctx.save()
    this.ctx.translate(this.gameWidth / 2, 30)
    this.ctx.scale(scale, scale)

    if (glow > 0) {
      this.ctx.shadowColor = textColor
      this.ctx.shadowBlur = glow
    }

    this.ctx.fillStyle = textColor
    this.ctx.font = 'bold 26px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    
    const timeText = `⏱ ${timeLeft}s`
    this.ctx.fillText(timeText, 0, 0)

    if (timeLeft <= 3 && isCritical) {
      this.ctx.font = 'bold 14px Arial'
      this.ctx.fillText('时间紧急!', 0, 25)
    }

    this.ctx.restore()

    if (timeLeft <= 10 && isUrgent) {
      const progress = timeLeft / 10
      const barWidth = 120
      const barHeight = 4
      const barX = this.gameWidth / 2 - barWidth / 2
      const barY = 55

      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      this.ctx.beginPath()
      this.ctx.roundRect(barX, barY, barWidth, barHeight, 2)
      this.ctx.fill()

      let barColor = '#ff6b6b'
      if (timeLeft <= 3) {
        barColor = '#ff0000'
      } else if (timeLeft <= 5) {
        barColor = '#ff6b6b'
      } else {
        barColor = '#ffa500'
      }

      this.ctx.fillStyle = barColor
      this.ctx.beginPath()
      this.ctx.roundRect(barX, barY, barWidth * progress, barHeight, 2)
      this.ctx.fill()
    }
  }

  drawCombo(combo, comboText = '') {
    if (combo > 1) {
      let color = '#ffd700'
      let fontSize = 18
      let glow = 0

      if (combo >= 10) {
        color = '#ff6b6b'
        fontSize = 22
        glow = 10
      } else if (combo >= 7) {
        color = '#ff9f43'
        fontSize = 20
        glow = 8
      } else if (combo >= 5) {
        color = '#feca57'
        fontSize = 19
        glow = 6
      }

      if (glow > 0) {
        this.ctx.shadowColor = color
        this.ctx.shadowBlur = glow
      }

      this.ctx.fillStyle = color
      this.ctx.font = `bold ${fontSize}px Arial`
      this.ctx.textAlign = 'right'
      this.ctx.fillText(`Combo x${combo}`, this.gameWidth - 10, 30)

      if (comboText && combo >= 3) {
        this.ctx.font = `bold ${fontSize - 4}px Arial`
        this.ctx.fillText(comboText, this.gameWidth - 10, 55)
      }

      this.ctx.shadowBlur = 0
    }
  }

  drawComboProgress(progress, color) {
    if (progress > 0 && progress <= 1) {
      const barWidth = 100
      const barHeight = 6
      const x = this.gameWidth - 10 - barWidth
      const y = 65

      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      this.ctx.beginPath()
      this.ctx.roundRect(x, y, barWidth, barHeight, 3)
      this.ctx.fill()

      this.ctx.fillStyle = color
      this.ctx.beginPath()
      this.ctx.roundRect(x, y, barWidth * progress, barHeight, 3)
      this.ctx.fill()
    }
  }

  drawLevel(level) {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    this.ctx.font = '14px Arial'
    this.ctx.textAlign = 'right'
    this.ctx.fillText(`等级: ${level}`, this.gameWidth - 10, 50)
  }

  drawButton(text, x, y, width, height, color = '#4CAF50', icon = null) {
    this.ctx.save()
    
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    this.ctx.shadowBlur = 10
    this.ctx.shadowOffsetY = 4
    
    this.ctx.fillStyle = color
    this.ctx.beginPath()
    this.ctx.roundRect(x, y, width, height, 12)
    this.ctx.fill()

    this.ctx.shadowBlur = 0
    this.ctx.shadowOffsetY = 0

    const gradient = this.ctx.createLinearGradient(x, y, x, y + height)
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)')
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)')
    this.ctx.fillStyle = gradient
    this.ctx.beginPath()
    this.ctx.roundRect(x, y, width, height, 12)
    this.ctx.fill()

    this.ctx.fillStyle = '#ffffff'
    this.ctx.font = 'bold 16px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    
    if (icon) {
      this.ctx.font = 'bold 24px Arial'
      this.ctx.fillText(icon, x + width / 2, y + height / 2 - 10)
      this.ctx.font = 'bold 14px Arial'
      this.ctx.fillText(text, x + width / 2, y + height / 2 + 15)
    } else {
      this.ctx.fillText(text, x + width / 2, y + height / 2)
    }
    
    this.ctx.restore()
  }

  drawGameOver(score, highScore, canRevive = false) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(0, 0, this.gameWidth, this.gameHeight)

    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2

    this.ctx.fillStyle = '#ffffff'
    this.ctx.shadowColor = 'rgba(255, 255, 255, 0.5)'
    this.ctx.shadowBlur = 20
    this.ctx.font = 'bold 32px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText('游戏结束', centerX, centerY - 80)

    this.ctx.shadowBlur = 0
    this.ctx.font = '24px Arial'
    this.ctx.fillText(`最终得分: ${score}`, centerX, centerY - 20)

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    this.ctx.font = '18px Arial'
    this.ctx.fillText(`最高分: ${highScore}`, centerX, centerY + 20)

    if (canRevive) {
      this.drawButton('💀 看广告复活', centerX - 75, centerY + 60, 70, 45, '#FF6B6B', '🎬')
      this.drawButton('重新开始', centerX + 5, centerY + 60, 70, 45, '#4CAF50', '🔄')
    } else {
      this.drawButton('重新开始', centerX - 60, centerY + 60, 120, 45, '#4CAF50', '🔄')
    }
  }

  drawPause() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(0, 0, this.gameWidth, this.gameHeight)

    const centerX = this.gameWidth / 2
    const centerY = this.gameHeight / 2

    this.ctx.fillStyle = '#ffffff'
    this.ctx.shadowColor = 'rgba(255, 255, 255, 0.5)'
    this.ctx.shadowBlur = 20
    this.ctx.font = 'bold 36px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText('⏸️ 游戏暂停', centerX, centerY - 60)

    this.ctx.shadowBlur = 0
    this.ctx.font = '18px Arial'
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    this.ctx.fillText('点击屏幕继续游戏', centerX, centerY - 20)

    const resumeButtonY = centerY + 30
    this.drawButton('继续', centerX - 75, resumeButtonY, 70, 45, '#4CAF50', '▶️')
    this.drawButton('重新开始', centerX + 5, resumeButtonY, 70, 45, '#FF9800', '🔄')
  }

  drawPauseButton() {
    const buttonSize = 40
    const padding = 15
    const buttonX = this.gameWidth - buttonSize - padding
    const buttonY = padding

    this.ctx.save()
    
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    this.ctx.shadowBlur = 5
    this.ctx.shadowOffsetY = 2
    
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    this.ctx.beginPath()
    this.ctx.arc(buttonX + buttonSize / 2, buttonY + buttonSize / 2, buttonSize / 2, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.shadowBlur = 0
    this.ctx.shadowOffsetY = 0

    this.ctx.fillStyle = '#333333'
    this.ctx.font = 'bold 20px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.fillText('⏸', buttonX + buttonSize / 2, buttonY + buttonSize / 2 + 2)
    
    this.ctx.restore()
  }

  drawButtonIcons() {
    const buttonSize = 55
    const padding = 15
    const bottomY = this.gameHeight - buttonSize - padding

    this.drawButton('提示', padding, bottomY, buttonSize, buttonSize, '#2196F3', '💡')
    this.drawButton('每日奖励', padding * 2 + buttonSize, bottomY, buttonSize + 20, buttonSize, '#FF6B6B', '🎁')
    this.drawButton('分享', this.gameWidth - buttonSize - padding, bottomY, buttonSize, buttonSize, '#FF9800', '📤')
  }

  isButtonClicked(touchX, touchY, buttonX, buttonY, width, height) {
    return touchX >= buttonX && 
           touchX <= buttonX + width &&
           touchY >= buttonY && 
           touchY <= buttonY + height
  }

  isCircleButtonClicked(touchX, touchY, centerX, centerY, radius) {
    const dx = touchX - centerX
    const dy = touchY - centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance <= radius
  }

  drawHint(highlightModules) {
    this.ctx.strokeStyle = '#ffff00'
    this.ctx.lineWidth = 3
    this.ctx.setLineDash([5, 5])

    for (const moduleInfo of highlightModules) {
      const x = moduleInfo.x * 60
      const y = moduleInfo.y * 60
      this.ctx.strokeRect(x, y, 60, 60)
    }

    this.ctx.setLineDash([])
  }

  drawDailyReward(rewardList, currentDay, canClaim) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
    this.ctx.fillRect(0, 0, this.gameWidth, this.gameHeight)

    const centerX = this.gameWidth / 2
    const startY = 100
    const itemSize = 50
    const gap = 10
    const totalWidth = (itemSize + gap) * 7 - gap
    const startX = (this.gameWidth - totalWidth) / 2

    this.ctx.fillStyle = '#ffffff'
    this.ctx.shadowColor = 'rgba(255, 255, 255, 0.5)'
    this.ctx.shadowBlur = 20
    this.ctx.font = 'bold 28px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText('🎁 每日奖励', centerX, startY - 40)

    this.ctx.shadowBlur = 0
    this.ctx.font = '16px Arial'
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    this.ctx.fillText(`连续签到第 ${currentDay} 天`, centerX, startY - 10)

    for (let i = 0; i < rewardList.length; i++) {
      const reward = rewardList[i]
      const x = startX + i * (itemSize + gap)
      const y = startY

      if (reward.isCurrentDay && canClaim) {
        this.ctx.fillStyle = '#FFD700'
        this.ctx.shadowColor = '#FFD700'
        this.ctx.shadowBlur = 15
      } else if (reward.isPastDay) {
        this.ctx.fillStyle = 'rgba(76, 175, 80, 0.8)'
        this.ctx.shadowColor = 'rgba(76, 175, 80, 0.5)'
        this.ctx.shadowBlur = 10
      } else {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
        this.ctx.shadowBlur = 0
      }

      this.ctx.beginPath()
      this.ctx.roundRect(x, y, itemSize, itemSize, 8)
      this.ctx.fill()

      this.ctx.shadowBlur = 0

      this.ctx.font = '24px Arial'
      this.ctx.fillStyle = '#ffffff'
      this.ctx.textAlign = 'center'
      this.ctx.textBaseline = 'middle'
      this.ctx.fillText(reward.icon, x + itemSize / 2, y + itemSize / 2 - 8)

      this.ctx.font = 'bold 12px Arial'
      this.ctx.fillText(`+${reward.coins}`, x + itemSize / 2, y + itemSize / 2 + 12)

      this.ctx.font = '10px Arial'
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
      this.ctx.fillText(`第${reward.day}天`, x + itemSize / 2, y + itemSize + 15)

      if (reward.isPastDay) {
        this.ctx.font = '16px Arial'
        this.ctx.fillStyle = '#4CAF50'
        this.ctx.fillText('✓', x + itemSize - 10, y + 10)
      }
    }

    const buttonY = startY + itemSize + 50
    const buttonWidth = 200
    const buttonHeight = 45

    if (canClaim) {
      this.drawButton('领取奖励', centerX - buttonWidth / 2, buttonY, buttonWidth, buttonHeight, '#4CAF50', '🎬')
    } else {
      this.drawButton('关闭', centerX - buttonWidth / 2, buttonY, buttonWidth, buttonHeight, '#9E9E9E', '❌')
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.gameWidth, this.gameHeight)
  }
}

module.exports = UIManager
