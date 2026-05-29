import axios from 'axios'

// 创建 Axios 实例，所有 API 请求的基础配置
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ==================== 单词本相关 API ====================

/** 导入单词文本 */
export function importWords(text) {
  return api.post('/import', { text })
}

/** 获取单词列表，支持分类筛选 */
export function getWords(category) {
  const params = {}
  if (category) params.category = category
  return api.get('/words', { params })
}

/** 更新单词状态（已掌握/未掌握/易错） */
export function updateWordStatus(id, status) {
  return api.patch(`/words/${id}/status`, { status })
}

// ==================== 练习相关 API ====================

/** 开始一轮练习 */
export function getPracticeSession(mode = 'cloze', options = {}) {
  const params = { mode }
  if (options.category) params.category = options.category
  if (options.ids?.length) params.ids = options.ids.join(',')
  return api.get('/practice/session', { params })
}

/** 获取下一道练习题 */
export function getNextPractice(mode = 'cloze', category) {
  const params = { mode }
  if (category) params.category = category
  return api.get('/practice/next', { params })
}

/** 提交练习答案 */
export function submitAnswer(wordId, mode, input, answerText) {
  return api.post('/practice/answer', { word_id: wordId, mode, input, answer_text: answerText })
}

// ==================== 音频相关 API ====================

/** 获取单词发音音频URL */
export function getAudioUrl(word) {
  return `/api/audio/${encodeURIComponent(word)}`
}

export default api
