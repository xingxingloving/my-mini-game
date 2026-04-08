class ScorePopup {
  constructor() {
    this.popups = []
  }

  addPopup(x, y, score, color = '#FFD700', size = 24) {
    this.popups.push({
      x: x,
      y: y,
      score: score,
      color: color,
      size: size,
      alpha: 1.0,
      velocityY: -2,
      life: 1.0
    })
  }

  addComboPopup(x, y, combo, multiplier) {
    const color = this.getComboColor(combo)
    const text = `+${Math.floor(multiplier * 100)}`
    this.addPopup(x, y, text, color, 28)
  }

  getComboColor(combo) {
    if (combo >= 10) return '#ff0066'
    if (combo >= 7) return '#ff6600'
    if (combo >= 5) return '#ffcc00'
    if (combo >= 3) return '#33cc33'
    return '#00ccff'
  }

  update() {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const popup = this.popups[i]
      
      popup.y += popup.velocityY
      popup.velocityY *= 0.95
      popup.life -= 0.02
      popup.alpha = Math.max(0, popup.life)
      
      if (popup.life <= 0) {
        this.popups.splice(i, 1)
      }
    }
  }

  draw(ctx) {
    ctx.save()
    
    for (const popup of this.popups) {
      ctx.globalAlpha = popup.alpha
      ctx.fillStyle = popup.color
      ctx.shadowColor = popup.color
      ctx.shadowBlur = 10
      
      ctx.font = `bold ${popup.size}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      
      const text = typeof popup.score === 'number' 
        ? `+${popup.score}` 
        : popup.score
      
      ctx.fillText(text, popup.x, popup.y)
    }
    
    ctx.restore()
  }

  clear() {
    this.popups = []
  }

  isEmpty() {
    return this.popups.length === 0
  }

  getPopupCount() {
    return this.popups.length
  }
}

module.exports = ScorePopup
