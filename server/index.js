const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const path = require('path')
const { initTables } = require('./db/init')

const app = express()
const PORT = 20004

// 中间件
app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

// 静态文件：音频缓存目录
app.use('/api/audio-cache', express.static(
  path.join(__dirname, 'data', 'audio-cache')
))

// 异步启动：先初始化数据库，再注册路由和启动服务
async function start() {
  await initTables()

  // 数据库就绪后注册路由
  app.use('/api', require('./routes/import'))
  app.use('/api', require('./routes/words'))
  app.use('/api', require('./routes/practice'))
  app.use('/api', require('./routes/audio'))

  app.listen(PORT, () => {
    console.log(`[服务启动] 后端运行在 http://localhost:${PORT}`)
  })
}

start().catch(err => {
  console.error('[启动失败]', err)
  process.exit(1)
})
