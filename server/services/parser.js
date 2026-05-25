/**
 * 文本格式解析器
 *
 * 解析用户固定格式的单词笔记文本
 * 分类行格式: "数字. 分类名" (如 "1. 健身与身体相关")
 * 单词行格式: "• word /phonetic/：meaning" (如 "• fitness /ˈfɪtnəs/：健身、身体健康")
 */

/**
 * 解析导入文本，返回单词数组和解析错误
 * @param {string} text - 用户粘贴的原始文本
 * @returns {{ words: Array, errors: Array }}
 */
function parseImportText(text) {
  const words = []
  const errors = []
  const lines = text.split('\n')

  let currentCategory = '未分类'

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue // 跳过空行

    // 尝试匹配分类行: "数字. 分类名" 或 "数字．分类名"（全角句号）
    const categoryMatch = line.match(/^(\d+)[.．]\s*(.+)$/)
    if (categoryMatch) {
      currentCategory = categoryMatch[2].trim()
      continue
    }

    // 尝试匹配单词行: "• word /phonetic/：meaning" 或 "- word /phonetic/：meaning"
    const wordMatch = line.match(/^[•\-]\s*(.+)$/)
    if (wordMatch) {
      const parsed = parseWordLine(wordMatch[1].trim(), i + 1)
      if (parsed) {
        words.push({ ...parsed, category: currentCategory })
      } else {
        errors.push({ line: i + 1, content: line, reason: '格式不正确，应为: word /phonetic/：meaning' })
      }
      continue
    }

    // 无法识别的行记录为错误（但不阻塞导入）
    errors.push({ line: i + 1, content: line, reason: '无法识别该行格式' })
  }

  return { words, errors }
}

/**
 * 解析单行单词文本
 * 支持格式: "word /phonetic/：meaning" 或 "word：meaning"（无音标）
 * @param {string} text - 单词行内容（去掉 • 前缀后的部分）
 * @param {number} lineNum - 行号（用于错误提示）
 * @returns {object|null} - { word, phonetic, meaning } 或 null
 */
function parseWordLine(text) {
  // 尝试匹配完整格式: word /phonetic/：meaning
  // 支持中文冒号（：）和英文冒号（:）
  let match = text.match(/^(\S+)\s+\/([^/]+)\/\s*[：:]\s*(.+)$/)
  if (match) {
    return {
      word: match[1].trim(),
      phonetic: '/' + match[2].trim() + '/',
      meaning: match[3].trim()
    }
  }

  // 尝试匹配无音标格式: word：meaning
  match = text.match(/^(\S+)\s*[：:]\s*(.+)$/)
  if (match) {
    return {
      word: match[1].trim(),
      phonetic: '',
      meaning: match[2].trim()
    }
  }

  // 尝试匹配只有单词和音标: word /phonetic/
  match = text.match(/^(\S+)\s+\/([^/]+)\/\s*$/)
  if (match) {
    return {
      word: match[1].trim(),
      phonetic: '/' + match[2].trim() + '/',
      meaning: ''
    }
  }

  return null
}

module.exports = { parseImportText }
