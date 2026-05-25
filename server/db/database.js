const initSqlJs = require('sql.js')
const path = require('path')
const fs = require('fs')

// 数据目录和数据库文件路径
const dataDir = path.join(__dirname, '..', 'data')
const dbPath = path.join(dataDir, 'words.db')

// 确保数据目录存在
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// sql.js 使用 WASM，需要异步初始化
// 提供 SQLite 数据库单例的 Promise
let dbPromise = null

function getDb() {
  if (!dbPromise) {
    dbPromise = initSqlJs().then(SQL => {
      let db
      // 如果已有数据库文件则加载，否则创建新的
      if (fs.existsSync(dbPath)) {
        const buffer = fs.readFileSync(dbPath)
        db = new SQL.Database(buffer)
      } else {
        db = new SQL.Database()
      }
      console.log('[数据库] SQLite (sql.js) 初始化完成')
      return db
    })
  }
  return dbPromise
}

// 保存数据库到磁盘
function saveDb(db) {
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(dbPath, buffer)
}

module.exports = { getDb, saveDb }
