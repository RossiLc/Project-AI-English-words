/**
 * 音频缓存服务
 *
 * 从有道词典API获取真人发音，缓存到本地
 * 不使用机械TTS，无音频时返回 null
 */

const path = require('path')
const fs = require('fs')
const fetch = require('node-fetch')

const cacheDir = path.join(__dirname, '..', 'data', 'audio-cache')

// 确保缓存目录存在
if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true })
}

/**
 * 获取单词的本地缓存音频路径
 * @param {string} word
 * @returns {string|null}
 */
function getAudioPath(word) {
  const filePath = path.join(cacheDir, `${word.toLowerCase()}.mp3`)
  return filePath
}

/**
 * 从网络获取单词发音并缓存到本地
 * 使用有道词典免费发音接口（美式发音 type=2）
 * @param {string} word
 * @returns {string|null} - 缓存后的文件路径，失败返回 null
 */
async function cacheAudio(word) {
  const filePath = getAudioPath(word)

  // 已缓存则直接返回
  if (fs.existsSync(filePath)) {
    return filePath
  }

  try {
    // 有道词典美式发音接口（免费，无需API key）
    const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 8000
    })

    if (!response.ok) return null

    const buffer = await response.buffer()

    // 检查是否为有效音频数据（至少1KB）
    if (buffer.length < 1024) return null

    fs.writeFileSync(filePath, buffer)
    return filePath
  } catch (err) {
    console.error(`[音频缓存] 获取 "${word}" 发音失败:`, err.message)
    return null
  }
}

module.exports = { getAudioPath, cacheAudio }
