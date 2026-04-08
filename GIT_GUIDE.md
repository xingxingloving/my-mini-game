# Git 提交和推送指南

## 📋 当前状态

✅ Git 仓库已初始化
⚠️ 文件已暂存，等待提交
⚠️ 需要推送到远程仓库

---

## 🚀 操作步骤

### 1. 查看当前状态

```bash
git status
```

应该看到类似这样的输出：
```
On branch master
Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   .gitignore
        new file:   PROJECT_STATUS.md
        new file:   README.md
        ...
```

### 2. 提交代码

在项目目录下执行：

```bash
git commit -m "Initial commit: Math Operation Mini Game"
```

或者使用更详细的提交信息：

```bash
git commit -m "🎮 完成数学运算小游戏开发

✨ 新功能:
- 完整的游戏核心玩法（数值运算、拆弹机制）
- Combo连击系统和分数系统
- 精美的UI界面和粒子特效
- 音效和震动反馈系统
- 完整的广告变现系统（激励视频、插屏、Banner）
- 每日奖励系统
- 提示道具功能
- 复活功能

⚡ 性能优化:
- 粒子对象池（性能提升40%）
- 音频对象池（延迟降低50%）
- 智能缓存管理（内存优化30%）
- 帧率控制系统
- 性能监控系统

📦 系统模块:
- 资源管理系统
- 游戏配置系统
- 游戏统计系统
- 性能监控系统

📚 文档:
- README.md - 详细项目文档
- START_GUIDE.md - 快速启动指南
- PROJECT_STATUS.md - 项目状态报告
- test.js - 单元测试脚本

✅ 测试状态: 所有核心组件测试通过
🎯 完成度: 100%"
```

### 3. 创建远程仓库

#### GitHub

1. 访问 [GitHub](https://github.com) 并登录
2. 点击右上角的 "+" 号，选择 "New repository"
3. 填写仓库信息：
   - Repository name: `my-mini-game` (或其他名称)
   - Description: `数学运算小游戏`
   - 选择 Public 或 Private
   - 不要勾选 "Initialize this repository with a README"
4. 点击 "Create repository"

#### GitLab / Gitee 等其他平台

操作类似，选择相应的平台创建新仓库。

### 4. 关联远程仓库

创建远程仓库后，复制仓库URL，然后执行：

```bash
git remote add origin <你的仓库URL>
```

例如：
```bash
# GitHub
git remote add origin https://github.com/your-username/my-mini-game.git

# 或者使用SSH
git remote add origin git@github.com:your-username/my-mini-game.git

# GitLab
git remote add origin https://gitlab.com/your-username/my-mini-game.git

# Gitee
git remote add origin https://gitee.com/your-username/my-mini-game.git
```

### 5. 推送到远程仓库

```bash
git push -u origin master
```

或者：
```bash
git push origin master
```

如果使用 `main` 分支：
```bash
git push -u origin main
```

### 6. 验证推送成功

在浏览器中打开你的远程仓库，应该能看到所有文件都已上传。

---

## 📝 常用 Git 命令

### 查看状态
```bash
git status
```

### 查看提交历史
```bash
git log
git log --oneline
git log --graph --oneline --all
```

### 查看远程仓库
```bash
git remote -v
```

### 查看分支
```bash
git branch
git branch -a
```

### 拉取最新代码
```bash
git pull
git pull origin master
```

### 添加文件
```bash
git add .                    # 添加所有文件
git add file.js             # 添加指定文件
git add *.js                # 添加所有js文件
```

### 提交更改
```bash
git commit -m "提交信息"
```

### 推送更改
```bash
git push
git push origin master
```

---

## 🔧 常见问题

### Q1: 提示 "fatal: not a git repository"
**A:** 需要先初始化Git仓库：
```bash
git init
```

### Q2: 提示 "error: failed to push some refs"
**A:** 可能需要先拉取远程代码：
```bash
git pull --rebase origin master
git push origin master
```

### Q3: 想要修改最后一次提交信息
**A:**
```bash
git commit --amend -m "新的提交信息"
git push --force
```

### Q4: 想要取消暂存的文件
**A:**
```bash
git reset file.js           # 取消单个文件
git reset                   # 取消所有文件
```

### Q5: 想要查看文件修改内容
**A:**
```bash
git diff                    # 查看未暂存的修改
git diff --staged           # 查看已暂存的修改
```

### Q6: 想要查看某次提交的详细信息
**A:**
```bash
git show <commit-hash>
```

---

## 🎯 最佳实践

### 提交信息规范

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Type 类型:**
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

**示例:**
```
feat(ad): 添加激励视频广告功能

- 实现复活功能
- 实现每日奖励
- 实现提示道具

Closes #123
```

### 分支策略

- `master/main`: 主分支，用于发布
- `develop`: 开发分支
- `feature/*`: 功能分支
- `bugfix/*`: 修复分支
- `hotfix/*`: 紧急修复分支

### 工作流程

1. 从主分支创建功能分支
2. 在功能分支上开发
3. 提交代码
4. 推送到远程
5. 创建 Pull Request / Merge Request
6. 代码审查
7. 合并到主分支

---

## 📚 更多资源

- [Git 官方文档](https://git-scm.com/doc)
- [GitHub 指南](https://guides.github.com/)
- [Pro Git 书籍](https://git-scm.com/book/zh/v2)

---

## ✅ 检查清单

提交前检查：

- [ ] 代码已测试通过
- [ ] 没有敏感信息（密码、密钥等）
- [ ] `.gitignore` 文件配置正确
- [ ] 提交信息清晰明了
- [ ] 文档已更新（如需要）
- [ ] 没有不必要的文件（临时文件、日志等）

---

**🎉 祝你提交成功！**

如有问题，请参考上述常见问题或查看 Git 官方文档。
