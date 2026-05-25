## Context

全新项目，构建一个面向中文用户的英语单词学习 Web 应用。参考 julebu.co 的交互风格，核心聚焦于"中译英"练习模式。项目从零开始，无遗留代码约束。

目标用户：希望通过主动输出（中译英）方式学习英语单词的中文用户。

技术约束：
- 需在国内可访问和部署
- 需集成国内公开的学习资源
- 注重交互体验，UI 需现代化、流畅

## Goals / Non-Goals

**Goals:**
- 构建完整的词汇学习闭环：浏览课程 → 练习（中译英）→ 记录进度 → 复习巩固
- 实现三级词汇进度管理（生词、复习中、已掌握）
- 提供课程包制作界面，支持从公开数据源导入词汇
- 交互体验达到 julebu.co 同等水平（流畅动画、即时反馈、卡片式练习）
- 支持单词和句子的语音播放
- 数据存储在本地浏览器（IndexedDB），降低部署复杂度

**Non-Goals:**
- 听写模式和听力模式（后续迭代实现）
- 多语种支持（仅面向中文用户学英语）
- 用户账号系统和云端同步（首期使用本地存储）
- 社交功能（分享、排行榜等）
- AI 生成内容（首期使用固定数据源）
- 移动端原生应用（首期仅 Web，但响应式适配移动端）

## Decisions

### 1. 技术栈：Next.js + React + Tailwind CSS + IndexedDB

**选择**：Next.js 14 (App Router) + React 18 + Tailwind CSS + shadcn/ui + Dexie.js (IndexedDB)

**理由**：
- Next.js 提供 SSR/SSG 能力，首屏加载快，SEO 友好
- shadcn/ui 提供高质量的 UI 组件基础，与 Tailwind 深度集成
- Dexie.js 是 IndexedDB 的优雅封装，支持离线存储和查询，适合词汇学习场景
- 全栈 TypeScript，类型安全

**备选方案**：
- Vite + React：更轻量但缺少 SSR，且 Next.js 生态更成熟
- Vue + Nuxt：同样可行，但 React 生态的 UI 组件库更丰富
- SQLite (WASM)：查询能力强，但浏览器兼容性和复杂度不如 IndexedDB

### 2. 数据架构：本地优先 (Local-First)

**选择**：所有用户数据（进度、课程包）存储在浏览器 IndexedDB，数据源（词典、例句）打包为静态资源

**理由**：
- 无需后端服务器，部署简单（纯静态托管即可）
- 数据隐私好，用户数据不离开浏览器
- 离线可用
- 降低开发和运维成本

**备选方案**：
- 后端 API + 数据库：功能更强，但首期过度设计
- LocalStorage：容量太小（5MB），无法存储大量词汇数据

### 3. 数据源集成策略：预处理 + 静态导入

**选择**：
- ECDICT（SQLite）在构建时预处理为 JSON，按词频和考试标签分级导出
- kajweb/dict 词书直接使用 JSON 格式
- Tatoeba 句对在构建时过滤出英中对，按词汇关联索引
- 有道 TTS API 运行时调用（免费无需密钥）
- edge-tts 作为句子级 TTS 备选

**理由**：
- 构建时预处理减少运行时计算，提升加载速度
- 有道 TTS 是国内最稳定的免费发音服务

### 4. 课程包数据模型

```
CoursePack {
  id: string
  name: string
  description: string
  source: 'preset' | 'custom'
  words: CourseWord[]
  createdAt: number
  updatedAt: number
}

CourseWord {
  word: string
  phonetic: string
  definitions: { pos: string, cn: string }[]
  exampleSentences: { en: string, cn: string }[]
  audioUrl: string
}

WordProgress {
  word: string
  status: 'new' | 'learning' | 'mastered'
  correctCount: number
  wrongCount: number
  lastPracticedAt: number
  nextReviewAt: number
}
```

### 5. 中译英练习流程设计

练习采用卡片式交互，参考 julebu.co 风格：

1. **展示阶段**：显示中文释义，隐藏英文单词
2. **输入阶段**：用户尝试输入英文（支持模糊匹配和拼写容错）
3. **揭示阶段**：显示正确答案，配合动画效果
4. **评判阶段**：自动判断正误，用户也可手动标记
5. **记录阶段**：更新词汇进度（答对次数、答错次数、下次复习时间）

### 6. UI 架构

```
/ (首页/仪表盘)
  ├── /courses (课程列表)
  │     ├── /courses/[id] (课程详情)
  │     └── /courses/create (创建课程)
  ├── /practice/[courseId] (练习界面)
  ├── /vocabulary (词汇管理)
  │     ├── 生词本
  │     ├── 复习本
  │     └── 已掌握
  └── /settings (设置)
```

## Risks / Trade-offs

- **[本地存储数据丢失]** → 提供导出/导入 JSON 功能作为备份机制
- **[有道 TTS 不稳定或被封]** → 备选 edge-tts，也可预缓存常用单词发音
- **[数据源体积过大]** → 按需加载（按课程包维度），不在首屏加载全部词典数据
- **[IndexedDB 浏览器兼容性]** → Dexie.js 已处理兼容性问题；提供降级提示
- **[无用户账号导致换设备数据丢失]** → 首期接受此限制，后续迭代添加云端同步
