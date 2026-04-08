class Module {
  constructor(value, operator, color, x, y) {
    this.value = value
    this.operator = operator
    this.color = color
    this.x = x
    this.y = y
    this.targetY = y
    this.width = 40
    this.height = 40
    this.isFalling = false
    this.fallOffset = 0
    this.velocity = 0
    this.acceleration = 0.5
    this.bounceCount = 0
    this.maxBounces = 1
    this.isAnimating = false
    this.scale = 1
    this.targetScale = 1
  }

  update(deltaTime) {
    if (!this.isAnimating) return

    const dt = deltaTime / 16.67

    if (this.isFalling) {
      this.velocity += this.acceleration * dt
      this.fallOffset += this.velocity * dt

      if (this.fallOffset >= 0) {
        this.fallOffset = 0
        this.velocity = 0
        this.isFalling = false

        if (this.bounceCount < this.maxBounces) {
          this.velocity = -8 * (1 - this.bounceCount * 0.3)
          this.bounceCount++
          this.isFalling = true
        } else {
          this.bounceCount = 0
          this.isAnimating = false
        }
      }
    }

    if (Math.abs(this.scale - this.targetScale) > 0.01) {
      this.scale += (this.targetScale - this.scale) * 0.1
    } else {
      this.scale = this.targetScale
    }
  }

  startFalling(targetY, cellSize) {
    this.targetY = targetY
    this.isFalling = true
    this.isAnimating = true
    this.velocity = 0
    this.bounceCount = 0
  }

  popEffect() {
    this.scale = 1.3
    this.targetScale = 1
    this.isAnimating = true
  }

  draw(ctx, gridX, gridY, cellSize) {
    const screenX = gridX * cellSize
    const screenY = gridY * cellSize - this.fallOffset
    const centerX = screenX + cellSize / 2
    const centerY = screenY + cellSize / 2
    const scaledSize = (cellSize - 4) * this.scale
    const offset = (cellSize - 4 - scaledSize) / 2

    let fillColor
    switch (this.color) {
      case 'green':
        fillColor = '#4CAF50'
        break
      case 'orange':
        fillColor = '#FF9800'
        break
      case 'purple':
        fillColor = '#9C27B0'
        break
      default:
        fillColor = '#4CAF50'
    }

    ctx.save()
    ctx.translate(centerX, centerY)
    ctx.scale(this.scale, this.scale)
    ctx.translate(-centerX, -centerY)

    ctx.fillStyle = fillColor
    ctx.beginPath()
    ctx.roundRect(screenX + 2 + offset, screenY + 2 + offset, scaledSize, scaledSize, 8)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 16px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    let displayText = this.value.toString()
    if (this.operator === '*') {
      displayText = '×' + this.value
    } else if (this.operator === '-') {
      displayText = '-' + Math.abs(this.value)
    } else {
      displayText = '+' + this.value
    }

    ctx.fillText(displayText, centerX, centerY)
    ctx.restore()
  }

  containsPoint(pointX, pointY, gridX, gridY, cellSize) {
    const screenX = gridX * cellSize
    const screenY = gridY * cellSize - this.fallOffset
    return pointX >= screenX && 
           pointX <= screenX + cellSize &&
           pointY >= screenY && 
           pointY <= screenY + cellSize
  }
}

module.exports = Module
