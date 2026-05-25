const express = require('express')
const router = express.Router()
const path = require('path')
const fs = require('fs')
const { cacheAudio, getAudioPath } = require('../services/audioCache')

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

/**
 * GET /api/audio/:word
 * 获取单词发音音频
 */
router.get('/audio/:word', asyncHandler(async (req, res) => {
  const word = req.params.word.toLowerCase().trim()

  if (!word) {
    return res.status(400).json({ error: '请提供单词' })
  }

  // 检查本地缓存
  const cachedPath = getAudioPath(word)
  if (cachedPath && fs.existsSync(cachedPath)) {
    return res.sendFile(cachedPath)
  }

  // 从网络获取并缓存
  const audioPath = await cacheAudio(word)
  if (audioPath) {
    return res.sendFile(audioPath)
  }

  res.status(404).json({ error: '暂无真人发音' })
}))

module.exports = router
