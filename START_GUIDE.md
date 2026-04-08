# 🚀 快速启动指南

## 📋 运行前准备

### 1. 安装开发工具

#### 微信小程序开发
1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 安装并启动工具
3. 使用微信账号登录

#### 抖音小程序开发
1. 下载 [抖音开发者工具](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/developer-tools/developer-tools-update-and-download)
2. 安装并启动工具
3. 使用抖音账号登录

---

## 🎮 运行游戏

### 微信小程序

1. **打开微信开发者工具**
2. **选择"小程序"或"小游戏"项目**
3. **导入项目**
   - 项目目录：`d:\workspace\test\my-mini-game`
   - AppID：选择"测试号"或输入你的AppID
4. **点击"编译"**
5. **在模拟器中预览游戏**

### 抖音小程序

1. **打开抖音开发者工具**
2. **选择"小游戏"项目**
3. **导入项目**
   - 项目目录：`d:\workspace\test\my-mini-game`
   - AppID：选择"测试号"或输入你的AppID
4. **点击"编译"**
5. **在模拟器中预览游戏**

---

## 🧪 运行单元测试

在命令行中运行：

```bash
cd d:\workspace\test\my-mini-game
node test.js
```

测试结果：
```
开始测试游戏组件...

1. 测试 GameConfig...
✓ GameConfig 创建成功

2. 测试 Module...
✓ Module 创建成功

...

========================================
✅ 所有测试通过！
========================================
```

---

## ⚙️ 配置广告（可选）

如果需要启用广告功能，编辑 `ad.js` 文件：

```javascript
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
```

**获取广告ID：**
- 微信：[微信广告平台](https://e.qq.com/dev/)
- 抖音：[抖音广告平台](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/advertise/ad-component-introduction)

---

## 🎯 游戏操作说明

### 基本玩法
1. **点击两个相邻的模块**进行运算
2. **运算规则**：
   - `+`：相加
   - `-`：相减
   - `×`：相乘
3. **消除规则**：结果为0时模块消除
4. **得分规则**：
   - 普通组合：10分
   - 消除组合：50分
   - Combo加成：1.5x - 3.0x

### 特殊功能
- 💡 **提示**：点击提示按钮查看最佳组合
- 🎁 **每日奖励**：点击每日奖励按钮签到领奖
- 🔄 **复活**：游戏结束后可看广告复活
- ⏸️ **暂停**：点击右上角暂停按钮

### 游戏目标
- ⏰ 在60秒内获得最高分
- 🏆 打破最高分记录
- 🔥 保持Combo连击
- 💣 尽量消除更多模块

---

## 📊 性能监控

游戏内置性能监控系统，可以实时查看：

- **FPS**：帧率
- **内存使用**：内存占用
- **粒子数量**：当前粒子数
- **模块数量**：当前模块数

查看性能报告：
```javascript
const report = game.performanceMonitor.getPerformanceReport()
console.log(report)
```

---

## 🔧 自定义配置

### 修改游戏参数

编辑 `game-config.js`：

```javascript
this.defaultConfig = {
  game: {
    width: 375,      // 游戏宽度
    height: 667,     // 游戏高度
    targetFPS: 60,   // 目标帧率
    cellSize: 60,    // 单元格大小
    gridColumns: 6,  // 网格列数
    gridRows: 15,    // 网格行数
    maxModules: 150  // 最大模块数
  },
  gameplay: {
    initialTime: 60,    // 初始时间（秒）
    reviveTime: 30,     // 复活时间（秒）
    spawnInterval: 2000,// 生成间隔（毫秒）
    comboTimeout: 3000  // Combo超时（毫秒）
  }
  // ... 更多配置
}
```

### 修改性能参数

```javascript
performance: {
  maxCacheSize: 50,           // 最大缓存数量
  maxMemoryUsage: 30 * 1024 * 1024, // 最大内存使用
  particleLimit: 200,         // 粒子数量限制
  popupLimit: 20              // 弹窗数量限制
}
```

---

## 📱 发布准备

### 1. 测试
- ✅ 在模拟器中充分测试
- ✅ 在真机上测试
- ✅ 测试所有功能
- ✅ 检查性能表现

### 2. 配置
- ✅ 配置广告ID
- ✅ 设置AppID
- ✅ 配置游戏参数
- ✅ 优化资源

### 3. 打包
- ✅ 清理临时文件
- ✅ 压缩资源
- ✅ 生成发布包

### 4. 提交
- ✅ 上传代码
- ✅ 提交审核
- ✅ 等待审核通过

---

## 🐛 常见问题

### Q1: 游戏无法运行？
**A:** 检查是否正确安装了开发者工具，并选择了正确的项目类型（小程序/小游戏）。

### Q2: 广告不显示？
**A:** 需要配置正确的广告ID，并在微信/抖音广告平台创建广告位。

### Q3: 性能不佳？
**A:** 可以调整 `game-config.js` 中的性能参数，降低粒子数量或优化资源。

### Q4: 无法保存数据？
**A:** 确保在微信/抖音开发者工具中运行，本地Node.js环境无法完整运行。

---

## 📞 获取帮助

- 📖 查看 [README.md](./README.md) 了解详细文档
- 📊 查看 [PROJECT_STATUS.md](./PROJECT_STATUS.md) 了解项目状态
- 🧪 运行 `test.js` 进行单元测试
- 💬 查看代码注释了解实现细节

---

**🎮 开始游戏吧！祝你玩得开心！**

*最后更新：2026-04-08*
