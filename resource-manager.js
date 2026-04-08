class ResourceManager {
  constructor() {
    this.platform = this.detectPlatform()
    this.imageCache = new Map()
    this.soundCache = new Map()
    this.loadingPromises = new Map()
    this.maxCacheSize = 50
    this.memoryUsage = 0
    this.maxMemoryUsage = 30 * 1024 * 1024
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

  async loadImage(imagePath) {
    if (this.imageCache.has(imagePath)) {
      return this.imageCache.get(imagePath)
    }

    if (this.loadingPromises.has(imagePath)) {
      return this.loadingPromises.get(imagePath)
    }

    const api = this.getPlatformAPI()
    if (!api || !api.createImage) {
      console.warn('平台不支持图片加载')
      return null
    }

    const loadPromise = new Promise((resolve, reject) => {
      try {
        const image = api.createImage()
        image.onload = () => {
          this.imageCache.set(imagePath, image)
          this.memoryUsage += this.estimateImageSize(image)
          this.cleanupIfNeeded()
          this.loadingPromises.delete(imagePath)
          resolve(image)
        }
        image.onerror = (error) => {
          console.error('图片加载失败:', imagePath, error)
          this.loadingPromises.delete(imagePath)
          reject(error)
        }
        image.src = imagePath
      } catch (error) {
        console.error('创建图片对象失败:', error)
        this.loadingPromises.delete(imagePath)
        reject(error)
      }
    })

    this.loadingPromises.set(imagePath, loadPromise)
    return loadPromise
  }

  estimateImageSize(image) {
    if (image.width && image.height) {
      return image.width * image.height * 4
    }
    return 100 * 100 * 4
  }

  cleanupIfNeeded() {
    if (this.memoryUsage > this.maxMemoryUsage || this.imageCache.size > this.maxCacheSize) {
      this.cleanupLRU()
    }
  }

  cleanupLRU() {
    const entries = Array.from(this.imageCache.entries())
    const removeCount = Math.floor(entries.length * 0.3)

    for (let i = 0; i < removeCount; i++) {
      const [key, value] = entries[i]
      this.memoryUsage -= this.estimateImageSize(value)
      this.imageCache.delete(key)
    }

    console.log(`清理缓存，移除 ${removeCount} 个资源`)
  }

  preloadImages(imagePaths) {
    const promises = imagePaths.map(path => this.loadImage(path))
    return Promise.all(promises)
  }

  getImage(imagePath) {
    return this.imageCache.get(imagePath) || null
  }

  hasImage(imagePath) {
    return this.imageCache.has(imagePath)
  }

  removeImage(imagePath) {
    const image = this.imageCache.get(imagePath)
    if (image) {
      this.memoryUsage -= this.estimateImageSize(image)
      this.imageCache.delete(imagePath)
    }
  }

  clearImageCache() {
    this.imageCache.clear()
    this.memoryUsage = 0
  }

  getMemoryUsage() {
    return {
      current: this.memoryUsage,
      max: this.maxMemoryUsage,
      percentage: (this.memoryUsage / this.maxMemoryUsage) * 100,
      cachedCount: this.imageCache.size
    }
  }

  getCacheInfo() {
    return {
      images: this.imageCache.size,
      sounds: this.soundCache.size,
      loading: this.loadingPromises.size,
      memory: this.getMemoryUsage()
    }
  }

  destroy() {
    this.clearImageCache()
    this.soundCache.clear()
    this.loadingPromises.clear()
  }
}

module.exports = ResourceManager
