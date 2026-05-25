const express = require('express')
const router = express.Router()
const { getDb, saveDb } = require('../db/database')

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

/**
 * GET /api/words
 * 获取单词列表，支持按分类筛选
 */
router.get('/words', asyncHandler(async (req, res) => {
  const { category } = req.query
  const db = await getDb()

  let result
  if (category && category !== '全部') {
    result = db.exec(`
      SELECT id, word, phonetic, meaning, category, status,
             practice_count, error_count, mastery
      FROM words WHERE category = ?
      ORDER BY created_at ASC
    `, [category])
  } else {
    result = db.exec(`
      SELECT id, word, phonetic, meaning, category, status,
             practice_count, error_count, mastery
      FROM words ORDER BY category, created_at ASC
    `)
  }

  // sql.js exec 返回 [{ columns, values }]，需要转换为对象数组
  const words = result[0] ? result[0].values.map(row => ({
    id: row[0], word: row[1], phonetic: row[2], meaning: row[3],
    category: row[4], status: row[5], practice_count: row[6],
    error_count: row[7], mastery: row[8]
  })) : []

  // 获取所有分类及其单词数量
  const catResult = db.exec(`
    SELECT category, COUNT(*) as count
    FROM words GROUP BY category
    ORDER BY MIN(created_at) ASC
  `)
  const categories = catResult[0] ? catResult[0].values.map(row => ({
    name: row[0], count: row[1]
  })) : []

  res.json({ words, categories })
}))

/**
 * PATCH /api/words/:id/status
 * 更新单词学习状态
 */
router.patch('/words/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params
  const { status } = req.body
  const validStatuses = ['unmastered', 'mastered', 'difficult']

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: '无效的状态值' })
  }

  const db = await getDb()
  db.run(`
    UPDATE words SET status = ?, updated_at = datetime('now')
    WHERE id = ?
  `, [status, Number(id)])
  saveDb(db)

  res.json({ success: true })
}))

module.exports = router
