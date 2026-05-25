const express = require('express')
const router = express.Router()
const { getDb, saveDb } = require('../db/database')
const { generateSentence } = require('../services/sentence')
const { getNextWord, updateMastery } = require('../services/srs')

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

/**
 * GET /api/practice/next
 * 获取下一道练习题（SRS加权选词）
 */
router.get('/practice/next', asyncHandler(async (req, res) => {
  const { mode = 'cloze', category } = req.query
  const db = await getDb()

  const word = getNextWord(db, category)
  if (!word) {
    return res.json({ word: null, message: '暂无可练习的单词，请先导入单词' })
  }

  // 生成填空句子（传入 word 和 meaning 用于生成中文翻译）
  let sentence = null
  if (mode === 'cloze') {
    sentence = generateSentence(word.word, word.meaning)
  }

  res.json({
    word: {
      id: word.id,
      word: word.word,
      phonetic: word.phonetic,
      meaning: word.meaning,
      category: word.category,
    },
    sentence
  })
}))

/**
 * POST /api/practice/answer
 * 提交练习答案
 * 填空模式: input 为完整英文句子（单词用空格分隔）
 */
router.post('/practice/answer', asyncHandler(async (req, res) => {
  const { word_id, mode, input, answer_text } = req.body

  if (!word_id || !input) {
    return res.status(400).json({ error: '缺少必要参数' })
  }

  const db = await getDb()

  // 获取正确答案
  const result = db.exec('SELECT * FROM words WHERE id = ?', [Number(word_id)])
  if (!result[0] || result[0].values.length === 0) {
    return res.status(404).json({ error: '单词不存在' })
  }

  const columns = result[0].columns
  const row = result[0].values[0]
  const word = {}
  columns.forEach((col, i) => { word[col] = row[i] })

  // 判断是否正确
  let isCorrect
  if (mode === 'cloze') {
    if (!answer_text) {
      return res.status(400).json({ error: '缺少整句答案' })
    }
    // 填空模式：比对整句（忽略大小写和首尾空格）
    isCorrect = input.trim().toLowerCase() === answer_text.trim().toLowerCase()
  } else {
    // 听写模式：比对单个单词
    isCorrect = input.trim().toLowerCase() === word.word.toLowerCase()
  }

  // 记录练习日志
  db.run(`
    INSERT INTO practice_logs (word_id, mode, input, is_correct)
    VALUES (?, ?, ?, ?)
  `, [Number(word_id), mode, input, isCorrect ? 1 : 0])

  // 更新 SRS 数据
  updateMastery(db, Number(word_id), isCorrect)
  saveDb(db)

  res.json({
    is_correct: isCorrect,
    correct_answer: word.word,
    correct_sentence: answer_text || word.word
  })
}))

module.exports = router
