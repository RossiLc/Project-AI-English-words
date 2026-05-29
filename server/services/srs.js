/**
 * SRS (间隔重复记忆) 算法模块
 *
 * 简化版 SRS，控制练习词序和复习间隔:
 * - 优先级: 易错词 > 到期复习 > 未掌握 > 已掌握
 * - 答对: 提高熟练度、推迟下次复习
 * - 答错: 降低熟练度、缩短复习间隔
 */

/**
 * 根据SRS权重选取下一个需要练习的单词
 * @param {object} db - sql.js 数据库实例
 * @param {string} category - 可选，按分类筛选
 * @returns {object|null} - 单词对象或 null
 */
function getCategoryFilter(category) {
  return category && category !== '全部'
    ? ` AND category = '${category.replace(/'/g, "''")}'`
    : ''
}

function getPracticeWordCount(db, category) {
  const categoryFilter = getCategoryFilter(category)
  const result = db.exec(`SELECT COUNT(*) FROM words WHERE 1 = 1${categoryFilter}`)
  return result[0]?.values?.[0]?.[0] || 0
}

function mapRow(columns, row) {
  const item = {}
  columns.forEach((col, i) => { item[col] = row[i] })
  return item
}

function getPracticeWords(db, category, limit = 20) {
  const categoryFilter = getCategoryFilter(category)
  const safeLimit = Math.max(1, Math.min(Number(limit) || 20, 20))
  const result = db.exec(`
    SELECT * FROM words
    WHERE 1 = 1${categoryFilter}
    ORDER BY
      CASE
        WHEN status = 'difficult' THEN 0
        WHEN next_review_at <= datetime('now') AND status != 'difficult' THEN 1
        WHEN status = 'unmastered' THEN 2
        ELSE 3
      END,
      mastery ASC,
      RANDOM()
    LIMIT ${safeLimit}
  `)

  if (!result[0]?.values?.length) return []
  return result[0].values.map(row => mapRow(result[0].columns, row))
}

function getWordsByIds(db, ids) {
  if (!ids.length) return []
  const placeholders = ids.map(() => '?').join(',')
  const result = db.exec(`SELECT * FROM words WHERE id IN (${placeholders})`, ids)
  if (!result[0]?.values?.length) return []

  const wordMap = new Map(
    result[0].values.map(row => {
      const word = mapRow(result[0].columns, row)
      return [Number(word.id), word]
    })
  )

  return ids.map(id => wordMap.get(id)).filter(Boolean)
}

function getNextWord(db, category) {
  const categoryFilter = getCategoryFilter(category)

  // 按优先级分层查询: difficult > 到期复习 > unmastered > mastered
  const queries = [
    // 第一优先级: 易错词
    `SELECT * FROM words WHERE status = 'difficult'${categoryFilter} ORDER BY RANDOM() LIMIT 1`,
    // 第二优先级: 到期需要复习的词
    `SELECT * FROM words WHERE next_review_at <= datetime('now') AND status != 'difficult'${categoryFilter} ORDER BY mastery ASC, RANDOM() LIMIT 1`,
    // 第三优先级: 未掌握的词
    `SELECT * FROM words WHERE status = 'unmastered'${categoryFilter} ORDER BY RANDOM() LIMIT 1`,
    // 最后: 已掌握的词（偶尔复习）
    `SELECT * FROM words WHERE status = 'mastered'${categoryFilter} ORDER BY RANDOM() LIMIT 1`,
  ]

  for (const sql of queries) {
    const result = db.exec(sql)
    if (result[0] && result[0].values.length > 0) {
      return mapRow(result[0].columns, result[0].values[0])
    }
  }

  return null
}

/**
 * 根据答题结果更新单词的 SRS 数据
 * @param {object} db - sql.js 数据库实例
 * @param {number} wordId - 单词ID
 * @param {boolean} isCorrect - 是否答对
 */
function updateMastery(db, wordId, isCorrect) {
  // 获取当前数据
  const result = db.exec(
    'SELECT practice_count, error_count, mastery FROM words WHERE id = ?',
    [wordId]
  )
  if (!result[0] || result[0].values.length === 0) return

  const practiceCount = result[0].values[0][0]
  const errorCount = result[0].values[0][1]
  const mastery = result[0].values[0][2]

  let newMastery, newErrorCount, nextReviewAt

  if (isCorrect) {
    // 答对: 提升熟练度，推迟复习
    newMastery = Math.min(1.0, mastery + 0.15)
    newErrorCount = errorCount
    nextReviewAt = calculateNextReview(practiceCount, newMastery)
  } else {
    // 答错: 降低熟练度，缩短复习间隔
    newMastery = Math.max(0.0, mastery - 0.2)
    newErrorCount = errorCount + 1
    nextReviewAt = getNowPlusMinutes(30)
  }

  db.run(`
    UPDATE words SET
      practice_count = practice_count + 1,
      error_count = ?,
      mastery = ?,
      next_review_at = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `, [newErrorCount, newMastery, nextReviewAt, wordId])
}

/**
 * 根据练习次数和熟练度计算下次复习时间
 */
function calculateNextReview(practiceCount, mastery) {
  let hours
  if (practiceCount <= 2 && mastery < 0.3) {
    hours = 4 // 新词: 4小时后复习
  } else if (practiceCount <= 5) {
    hours = 24 // 初步掌握: 1天
  } else if (practiceCount <= 10) {
    hours = 72 // 较熟练: 3天
  } else {
    hours = 168 // 高度熟练: 7天
  }
  return getNowPlusHours(hours)
}

/** 获取当前时间加N分钟后的ISO时间字符串 */
function getNowPlusMinutes(minutes) {
  const d = new Date(Date.now() + minutes * 60 * 1000)
  return d.toISOString().replace('T', ' ').replace(/\.\d+Z$/, '')
}

/** 获取当前时间加N小时后的ISO时间字符串 */
function getNowPlusHours(hours) {
  return getNowPlusMinutes(hours * 60)
}

module.exports = { getNextWord, getPracticeWordCount, getPracticeWords, getWordsByIds, updateMastery }
