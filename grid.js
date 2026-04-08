const Module = require('./module.js')

class Grid {
  constructor(columns = 6, cellSize = 60) {
    this.columns = columns
    this.cellSize = cellSize
    this.rows = 15
    this.modules = []
    this.maxHeight = 12
    this.collapseThreshold = 6
  }

  init() {
    this.modules = []
    for (let y = 0; y < this.rows; y++) {
      this.modules[y] = []
      for (let x = 0; x < this.columns; x++) {
        this.modules[y][x] = null
      }
    }
  }

  addModule(module, x, y) {
    if (x >= 0 && x < this.columns && y >= 0 && y < this.rows) {
      this.modules[y][x] = module
      module.x = x
      module.y = y
      return true
    }
    return false
  }

  getModule(x, y) {
    if (x >= 0 && x < this.columns && y >= 0 && y < this.rows) {
      return this.modules[y][x]
    }
    return null
  }

  removeModule(x, y) {
    if (x >= 0 && x < this.columns && y >= 0 && y < this.rows) {
      const module = this.modules[y][x]
      this.modules[y][x] = null
      return module
    }
    return null
  }

  isEmpty(x, y) {
    return this.getModule(x, y) === null
  }

  getTopRowInColumn(column) {
    for (let y = this.rows - 1; y >= 0; y--) {
      if (this.modules[y][column] !== null) {
        return y
      }
    }
    return -1
  }

  getColumnHeight(column) {
    const topRow = this.getTopRowInColumn(column)
    return topRow === -1 ? 0 : this.rows - topRow
  }

  getMaxColumnHeight() {
    let maxHeight = 0
    for (let x = 0; x < this.columns; x++) {
      const height = this.getColumnHeight(x)
      if (height > maxHeight) {
        maxHeight = height
      }
    }
    return maxHeight
  }

  getAdjacentModules(gridX, gridY) {
    const adjacent = []
    const directions = [
      { dx: 0, dy: -1, name: 'up' },
      { dx: 0, dy: 1, name: 'down' },
      { dx: -1, dy: 0, name: 'left' },
      { dx: 1, dy: 0, name: 'right' }
    ]

    for (const dir of directions) {
      const newX = gridX + dir.dx
      const newY = gridY + dir.dy

      if (newX >= 0 && newX < this.columns && 
          newY >= 0 && newY < this.rows) {
        const module = this.modules[newY][newX]
        if (module !== null) {
          adjacent.push({
            x: newX,
            y: newY,
            direction: dir.name,
            module: module
          })
        }
      }
    }

    return adjacent
  }

  findBestCombination(gridX, gridY, sourceModule) {
    const adjacent = this.getAdjacentModules(gridX, gridY)
    if (adjacent.length === 0) return null

    let bestMatch = null
    let bestScore = -Infinity

    for (const adj of adjacent) {
      const result = this.calculateOperationResult(sourceModule, adj.module)
      let score = 0

      if (result === 0) {
        score = 100
      } else if (Math.abs(result) <= 9) {
        score = 50
      } else {
        score = 10
      }

      if (adj.direction === 'up' || adj.direction === 'left') {
        score += 5
      }

      if (score > bestScore) {
        bestScore = score
        bestMatch = adj
      }
    }

    return bestMatch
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

  draw(ctx, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        const module = this.modules[y][x]
        if (module !== null) {
          module.draw(ctx, x, y, this.cellSize)
        }
      }
    }
  }

  getAllModules() {
    const modules = []
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        const module = this.modules[y][x]
        if (module !== null) {
          modules.push({
            x: x,
            y: y,
            module: module
          })
        }
      }
    }
    return modules
  }

  pixelToGrid(pixelX, pixelY) {
    const gridX = Math.floor(pixelX / this.cellSize)
    const gridY = Math.floor(pixelY / this.cellSize)
    return { gridX, gridY }
  }

  gridToPixel(gridX, gridY) {
    const pixelX = gridX * this.cellSize
    const pixelY = gridY * this.cellSize
    return { pixelX, pixelY }
  }

  checkCollapse() {
    let collapsed = false
    for (let x = 0; x < this.columns; x++) {
      for (let y = 0; y < this.rows; y++) {
        const module = this.modules[y][x]
        if (module !== null && module.isFalling && module.fallOffset > 240) {
          collapsed = true
          break
        }
      }
      if (collapsed) break
    }
    return collapsed
  }

  applyGravity() {
    for (let x = 0; x < this.columns; x++) {
      let writeIndex = this.rows - 1

      for (let readIndex = this.rows - 1; readIndex >= 0; readIndex--) {
        if (this.modules[readIndex][x] !== null) {
          if (readIndex !== writeIndex) {
            const module = this.modules[readIndex][x]
            this.modules[writeIndex][x] = module
            this.modules[readIndex][x] = null
            module.y = writeIndex
            module.startFalling(writeIndex, this.cellSize)
          }
          writeIndex--
        }
      }
    }
  }

  updateModules(deltaTime) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        const module = this.modules[y][x]
        if (module !== null) {
          module.update(deltaTime)
        }
      }
    }
  }

  clear() {
    this.init()
  }

  getTotalModuleCount() {
    let count = 0
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        if (this.modules[y][x] !== null) {
          count++
        }
      }
    }
    return count
  }
}

module.exports = Grid
