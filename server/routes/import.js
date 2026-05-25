const express = require('express')
const router = express.Router()
const { getDb, saveDb } = require('../db/database')
const { parseImportText } = require('../services/parser')

// 异步路由错误处理包装
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

/**
 * POST /api/import
 * 解析用户粘贴的固定格式文本，批量导入单词
 * 请求体: { text: string }
 * 返回: { total, added, duplicates, errors }
 */
router.post('/import', asyncHandler(async (req, res) => {
  const { text } = req.body
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: '请提供有效的文本内容' })
  }

  // 解析文本
  const { words, errors } = parseImportText(text)

  if (words.length === 0 && errors.length === 0) {
    return res.status(400).json({ error: '未识别到任何有效内容，请检查格式' })
  }

  // 批量插入，自动去重
  const db = await getDb()
  let added = 0
  let duplicates = 0

  for (const w of words) {
    // 检查是否已存在（按小写单词去重）
    const existing = db.exec(
      'SELECT id FROM words WHERE word = ?',
      [w.word.toLowerCase()]
    )
    if (existing[0] && existing[0].values.length > 0) {
      duplicates++
      continue
    }
    db.run(
      'INSERT INTO words (word, phonetic, meaning, category) VALUES (?, ?, ?, ?)',
      [w.word.toLowerCase(), w.phonetic || '', w.meaning, w.category || '未分类']
    )
    added++
  }

  saveDb(db)

  res.json({
    total: words.length,
    added,
    duplicates,
    errors
  })
}))

module.exports = router
