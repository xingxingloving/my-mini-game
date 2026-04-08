class AudioManager {
  constructor() {
    this.audioContext = null
    this.sounds = {}
    this.audioPool = {}
    this.isMuted = false
    this.platform = this.detectPlatform()
    this.maxPoolSize = 5
    this.volume = 0.3
    this.soundQueue = []
    this.isPlaying = false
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
      this.initSounds()
      this.initializeAudioPool()
    } catch (error) {
      console.error('音频系统初始化失败:', error)
    }
  }

  initSounds() {
    this.sounds = {
      combine: this.createTone(523.25, 0.1, 'sine'),
      combo: this.createTone(659.25, 0.15, 'sine'),
      collapse: this.createTone(130.81, 0.3, 'sawtooth'),
      gameOver: this.createTone(196.00, 0.5, 'square'),
      tick: this.createTone(880.00, 0.05, 'sine'),
      popup: this.createTone(440.00, 0.08, 'sine'),
      success: this.createTone(783.99, 0.2, 'sine'),
      error: this.createTone(146.83, 0.2, 'square')
    }
  }

  initializeAudioPool() {
    for (const soundName in this.sounds) {
      this.audioPool[soundName] = []
    }
  }

  createTone(frequency, duration, type = 'sine') {
    return {
      frequency: frequency,
      duration: duration,
      type: type
    }
  }

  playTone(soundName, volume = 0.3) {
    if (this.isMuted || !this.sounds[soundName]) {
      return
    }

    const actualVolume = volume * this.volume
    this.soundQueue.push({ soundName, volume: actualVolume })
    this.processQueue()
  }

  processQueue() {
    if (this.isPlaying || this.soundQueue.length === 0) {
      return
    }

    this.isPlaying = true
    const { soundName, volume } = this.soundQueue.shift()

    this.playSound(soundName, volume)
  }

  playSound(soundName, volume) {
    const api = this.getPlatformAPI()
    if (!api || !api.createInnerAudioContext) {
      this.onSoundComplete()
      return
    }

    const sound = this.sounds[soundName]
    let audioContext = this.getAudioFromPool(soundName)

    if (!audioContext) {
      audioContext = api.createInnerAudioContext()
    }

    try {
      const sampleRate = 44100
      const numSamples = Math.floor(sound.frequency * sound.duration)
      const buffer = new ArrayBuffer(numSamples * 2)
      const data = new Int16Array(buffer)
      
      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate
        let sample = 0
        
        switch (sound.type) {
          case 'sine':
            sample = Math.sin(2 * Math.PI * sound.frequency * t)
            break
          case 'square':
            sample = Math.sin(2 * Math.PI * sound.frequency * t) > 0 ? 1 : -1
            break
          case 'sawtooth':
            sample = 2 * (t * sound.frequency - Math.floor(t * sound.frequency + 0.5))
            break
        }
        
        const envelope = Math.exp(-3 * t / sound.duration)
        data[i] = Math.floor(sample * 32767 * volume * envelope)
      }
      
      const tempFilePath = api.env.USER_DATA_PATH + '/temp_sound_' + Date.now() + '_' + Math.random() + '.wav'
      const fs = api.getFileSystemManager()
      
      fs.writeFileSync(tempFilePath, buffer, 'binary')
      
      audioContext.src = tempFilePath
      audioContext.volume = volume
      audioContext.play()
      
      audioContext.onEnded(() => {
        this.returnAudioToPool(soundName, audioContext)
        this.cleanupTempFile(fs, tempFilePath)
        this.onSoundComplete()
      })
      
      audioContext.onError((error) => {
        console.error('音效播放错误:', error)
        this.returnAudioToPool(soundName, audioContext)
        this.cleanupTempFile(fs, tempFilePath)
        this.onSoundComplete()
      })
    } catch (error) {
      console.error('音效播放失败:', error)
      this.returnAudioToPool(soundName, audioContext)
      this.onSoundComplete()
    }
  }

  getAudioFromPool(soundName) {
    const pool = this.audioPool[soundName]
    if (pool && pool.length > 0) {
      return pool.pop()
    }
    return null
  }

  returnAudioToPool(soundName, audioContext) {
    if (!this.audioPool[soundName]) {
      this.audioPool[soundName] = []
    }

    const pool = this.audioPool[soundName]
    if (pool.length < this.maxPoolSize && audioContext) {
      audioContext.stop()
      pool.push(audioContext)
    } else if (audioContext) {
      audioContext.destroy()
    }
  }

  cleanupTempFile(fs, filePath) {
    try {
      fs.unlinkSync(filePath)
    } catch (e) {
    }
  }

  onSoundComplete() {
    this.isPlaying = false
    setTimeout(() => {
      this.processQueue()
    }, 10)
  }

  playCombine() {
    this.playTone('combine', 0.4)
  }

  playCombo(comboLevel) {
    const pitch = 523.25 + (comboLevel - 1) * 50
    const volume = 0.3 + comboLevel * 0.05
    this.playTone('combo', volume)
  }

  playCollapse() {
    this.playTone('collapse', 0.5)
  }

  playGameOver() {
    this.playTone('gameOver', 0.6)
  }

  playTick() {
    this.playTone('tick', 0.2)
  }

  playPopup() {
    this.playTone('popup', 0.3)
  }

  playSuccess() {
    this.playTone('success', 0.4)
  }

  playError() {
    this.playTone('error', 0.3)
  }

  toggleMute() {
    this.isMuted = !this.isMuted
    return this.isMuted
  }

  setVolume(volume) {
    if (this.audioContext) {
      this.audioContext.volume = Math.max(0, Math.min(1, volume))
    }
  }

  destroy() {
    if (this.audioContext) {
      this.audioContext.destroy()
    }
  }
}

module.exports = AudioManager
