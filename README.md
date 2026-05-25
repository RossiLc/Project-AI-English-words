# 英语学习网站

个人专属英语单词+句子填空学习工具。纯本地部署、极简、无广告、无付费。

## 功能

- **单词本** - 粘贴固定格式文本一键导入，自动分类管理，支持状态标记（未掌握/已掌握/易错）
- **填空练习** - 中文释义在上方，英文句子挖空，键盘逐字输入。暗色沉浸式主题，支持快捷键操作
- **听力听写** - 真人发音，听声打字默写，支持调节语速，逐字母错误高亮

## 技术栈

- 前端: Vue 3 + Vite + Tailwind CSS
- 后端: Node.js + Express
- 数据库: SQLite (sql.js)
- 发音: 有道词典免费接口

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 8

### 安装

```bash
# 克隆项目
git clone <repo-url>
cd Project-AI-English-words

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 启动开发

```bash
# 终端1: 启动后端 (端口 3001)
cd server
npm start

# 终端2: 启动前端 (端口 3000)
cd client
npm run dev
```

打开浏览器访问 http://localhost:3000

### 构建生产版本

```bash
cd client
npm run build
```

构建产物在 `client/dist/` 目录。

## 使用流程

### 1. 导入单词

点击「单词本」页面右上角的「导入单词」按钮，粘贴你的单词笔记。

支持格式：

```
1. 健身与身体相关
• fitness /ˈfɪtnəs/：健身、身体健康
• muscle /ˈmʌsl/：肌肉

2. 习惯与自律相关
• habit /ˈhæbɪt/：习惯
• discipline /ˈdɪsəplɪn/：纪律、自律
```

格式规则：
- 分类行: `数字. 分类名`（如 `1. 健身与身体相关`）
- 单词行: `• word /音标/：中文释义`
- 音标可省略: `• word：中文释义`
- 重复单词自动去重

### 2. 填空练习

1. 点击顶部导航「填空练习」
2. 点击「开始练习」
3. 看到中文释义后，在英文句子中找到紫色下划线的空位
4. 直接在键盘上输入字母填入空白
5. 输完按 **Enter** 提交，或输入完整后按 **空格** 也会提交
6. 答对自动进入下一题，答错显示正确答案

**快捷键：**

| 快捷键 | 功能 |
|--------|------|
| 字母键 | 输入字母 |
| Backspace | 删除最后一个字母 |
| Enter | 提交答案 |
| Space | 输入完成后提交 |
| Ctrl+. | 播放发音 |
| Ctrl+M | 标记掌握并跳过 |
| Ctrl+N | 跳到下一个 |
| Ctrl+; | 显示答案 |
| Esc | 返回单词本 |

### 3. 听力听写

1. 点击顶部导航「听力听写」
2. 点击「开始听写」
3. 听到发音后，在输入框输入听到的单词
4. 按 Enter 提交
5. 答错时逐字母高亮对比
6. 可调节播放速度：0.75x / 1.0x / 1.25x

### 4. 管理单词

在单词本页面可以：
- 按分类筛选查看
- 标记单词状态：未掌握 / 已掌握 / 易错
- 查看练习次数和错误次数
- 点击喇叭图标播放发音

## 复习算法

采用简化版间隔重复（SRS）：
- 易错词优先出现
- 到期复习的词次优先
- 答对推迟复习时间（4小时 → 1天 → 3天 → 7天）
- 答错30分钟后重新复习

## 项目结构

```
client/           # Vue 3 前端
  src/
    views/        # 页面组件
    components/   # UI 组件
    stores/       # Pinia 状态管理
    api/          # API 封装
    composables/  # 组合函数
    router/       # 路由配置

server/           # Express 后端
  db/             # 数据库初始化
  routes/         # API 路由
  services/       # 业务逻辑
  data/           # SQLite 数据文件（git忽略）
```

## 开发

### 添加新的句子模板

编辑 `server/services/sentence.js`，在 `templates` 数组中添加新模板：

```javascript
const templates = [
  'I need {word} today.',
  'This is {word}.',
  // 添加更多模板...
]
```

### API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/import | 导入单词文本 |
| GET | /api/words | 获取单词列表 |
| PATCH | /api/words/:id/status | 更新单词状态 |
| GET | /api/practice/next | 获取下一题 |
| POST | /api/practice/answer | 提交答案 |
| GET | /api/audio/:word | 获取发音音频 |
