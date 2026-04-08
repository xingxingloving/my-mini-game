class Particle {
  constructor(x, y, color, size, speedX, speedY) {
    this.x = x
    this.y = y
    this.color = color
    this.size = size
    this.speedX = speedX
    this.speedY = speedY
    this.life = 1.0
    this.decay = 0.02 + Math.random() * 0.02
    this.gravity = 0.2
  }

  reset(x, y, color, size, speedX, speedY) {
    this.x = x
    this.y = y
    this.color = color
    this.size = size
    this.speedX = speedX
    this.speedY = speedY
    this.life = 1.0
    this.decay = 0.02 + Math.random() * 0.02
    this.gravity = 0.2
  }

  update() {
    this.x += this.speedX
    this.y += this.speedY
    this.speedY += this.gravity
    this.life -= this.decay
    this.size *= 0.98
  }

  draw(ctx) {
    if (this.life <= 0) return

    ctx.save()
    ctx.globalAlpha = this.life
    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  isDead() {
    return this.life <= 0 || this.size < 0.5
  }
}

class ParticleSystem {
  constructor(maxParticles = 200) {
    this.particles = []
    this.pool = []
    this.maxParticles = maxParticles
    this.poolSize = 300
    this.initializePool()
  }

  initializePool() {
    for (let i = 0; i < this.poolSize; i++) {
      this.pool.push(new Particle(0, 0, '#FFFFFF', 0, 0, 0))
    }
  }

  getParticle() {
    if (this.pool.length > 0) {
      return this.pool.pop()
    }
    if (this.particles.length < this.maxParticles) {
      return new Particle(0, 0, '#FFFFFF', 0, 0, 0)
    }
    return null
  }

  recycleParticle(particle) {
    if (this.pool.length < this.poolSize) {
      this.pool.push(particle)
    }
  }

  emitExplosion(x, y, color, count = 20) {
    const actualCount = Math.min(count, this.maxParticles - this.particles.length)
    for (let i = 0; i < actualCount; i++) {
      const particle = this.getParticle()
      if (!particle) break

      const angle = (Math.PI * 2 * i) / actualCount
      const speed = 2 + Math.random() * 4
      particle.reset(x, y, color, 3 + Math.random() * 5, Math.cos(angle) * speed, Math.sin(angle) * speed - 2)
      this.particles.push(particle)
    }
  }

  emitCombo(x, y, count = 30) {
    const colors = ['#FFD700', '#FFA500', '#FF6347', '#FF4500']
    const actualCount = Math.min(count, this.maxParticles - this.particles.length)
    
    for (let i = 0; i < actualCount; i++) {
      const particle = this.getParticle()
      if (!particle) break

      const angle = Math.random() * Math.PI * 2
      const speed = 3 + Math.random() * 6
      const color = colors[Math.floor(Math.random() * colors.length)]
      
      particle.reset(x, y, color, 4 + Math.random() * 6, Math.cos(angle) * speed, Math.sin(angle) * speed - 3)
      this.particles.push(particle)
    }
  }

  emitCollapse(x, y, count = 50) {
    const colors = ['#FF0000', '#FF4500', '#FF6347', '#DC143C']
    const actualCount = Math.min(count, this.maxParticles - this.particles.length)
    
    for (let i = 0; i < actualCount; i++) {
      const particle = this.getParticle()
      if (!particle) break

      const angle = Math.random() * Math.PI * 2
      const speed = 5 + Math.random() * 8
      const color = colors[Math.floor(Math.random() * colors.length)]
      
      particle.reset(x, y, color, 5 + Math.random() * 8, Math.cos(angle) * speed, Math.sin(angle) * speed - 5)
      particle.decay = 0.015
      particle.gravity = 0.3
      this.particles.push(particle)
    }
  }

  emitTrail(x, y, color, count = 3) {
    const actualCount = Math.min(count, this.maxParticles - this.particles.length)
    
    for (let i = 0; i < actualCount; i++) {
      const particle = this.getParticle()
      if (!particle) break

      const speedX = (Math.random() - 0.5) * 2
      const speedY = (Math.random() - 0.5) * 2
      
      particle.reset(x, y, color, 2 + Math.random() * 3, speedX, speedY)
      particle.decay = 0.05
      particle.gravity = 0
      this.particles.push(particle)
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update()
      if (this.particles[i].isDead()) {
        this.recycleParticle(this.particles.splice(i, 1)[0])
      }
    }
  }

  draw(ctx) {
    ctx.save()
    for (const particle of this.particles) {
      particle.draw(ctx)
    }
    ctx.restore()
  }

  clear() {
    for (const particle of this.particles) {
      this.recycleParticle(particle)
    }
    this.particles = []
  }

  getParticleCount() {
    return this.particles.length
  }

  getPoolSize() {
    return this.pool.length
  }

  setMaxParticles(max) {
    this.maxParticles = max
    while (this.particles.length > max) {
      this.recycleParticle(this.particles.pop())
    }
  }
}

module.exports = { Particle, ParticleSystem }
