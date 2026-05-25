/**
 * 模板句子生成器
 *
 * 为单词生成填空短句，包含英文句子和中文翻译
 * 英文句子所有单词都作为填空，目标单词用紫色高亮下划线
 * 中文翻译中当前学习单词的释义用特殊颜色标注
 */

// 句子模板：英文模板用 {word} 占位，中文模板用 {meaning} 占位
const templates = [
  { en: 'I need {word} today.', zh: '我今天需要{meaning}。' },
  { en: 'This is {word}.', zh: '这是{meaning}。' },
  { en: 'She likes {word}.', zh: '她喜欢{meaning}。' },
  { en: 'We practice {word} every day.', zh: '我们每天练习{meaning}。' },
  { en: 'He studies {word} carefully.', zh: '他认真地学习{meaning}。' },
  { en: 'The {word} is very important.', zh: '{meaning}非常重要。' },
  { en: 'Do you know {word}?', zh: '你知道{meaning}吗？' },
  { en: 'I am learning {word}.', zh: '我正在学习{meaning}。' },
  { en: '{word} is essential for us.', zh: '{meaning}对我们来说很必要。' },
  { en: 'Let me tell you about {word}.', zh: '让我告诉你关于{meaning}。' },
  { en: 'I really enjoy {word}.', zh: '我真的很享受{meaning}。' },
  { en: 'Can you explain {word}?', zh: '你能解释一下{meaning}吗？' },
  { en: '{word} makes me happy.', zh: '{meaning}让我快乐。' },
  { en: 'We should focus on {word}.', zh: '我们应该专注于{meaning}。' },
  { en: 'I have heard of {word}.', zh: '我听说过{meaning}。' },
  { en: 'Please tell me about {word}.', zh: '请告诉我关于{meaning}。' },
  { en: 'I want to learn {word}.', zh: '我想学习{meaning}。' },
  { en: 'Everyone needs {word}.', zh: '每个人都需要{meaning}。' },
  { en: 'She is good at {word}.', zh: '她擅长{meaning}。' },
  { en: 'He told me about {word}.', zh: '他告诉我关于{meaning}。' },
]

/**
 * 为给定单词生成填空句子（整句填空）
 * @param {string} word - 目标单词
 * @param {string} meaning - 单词中文释义
 * @returns {object} 句子数据
 */
function generateSentence(word, meaning) {
  const template = templates[Math.floor(Math.random() * templates.length)]

  // 替换英文模板中的占位符
  const enText = template.en.replace('{word}', word)

  // 解析中文模板，提取需要高亮的部分
  const chineseParts = parseChineseTemplate(template.zh, meaning)

  // 将英文句子拆分为单词部分，所有单词都是填空
  const parts = splitSentenceIntoParts(enText, word)

  // 完整的中文翻译
  const chinese = template.zh.replace('{meaning}', meaning)

  return {
    text: enText,
    parts,
    chinese,
    chineseParts,
    targetWord: word,
    // 整句正确答案（用于提交比对）
    answerText: parts.map(p => p.type === 'word' ? p.answer : '').filter(Boolean).join(' ')
  }
}

/**
 * 解析中文模板，标记高亮部分
 * 将 "我今天需要{meaning}。" 拆分为 [{text:"我今天需要",highlight:false}, {text:"健身",highlight:true}, {text:"。",highlight:false}]
 */
function parseChineseTemplate(zhTemplate, meaning) {
  const idx = zhTemplate.indexOf('{meaning}')
  if (idx === -1) {
    return [{ text: zhTemplate, highlight: false }]
  }

  const parts = []
  const before = zhTemplate.substring(0, idx)
  const after = zhTemplate.substring(idx + '{meaning}'.length)

  if (before) parts.push({ text: before, highlight: false })
  parts.push({ text: meaning, highlight: true })
  if (after) parts.push({ text: after, highlight: false })

  return parts
}

/**
 * 将英文句子拆分为单词和标点部分
 * 所有单词都作为填空项，目标单词标记 isTarget
 * 例如: "I need fitness today." →
 *   [{type:'word', answer:'i', display:'I', isTarget:false, suffix:''},
 *    {type:'word', answer:'need', display:'need', isTarget:false, suffix:''},
 *    {type:'word', answer:'fitness', display:'fitness', isTarget:true, suffix:''},
 *    {type:'word', answer:'today', display:'today', isTarget:false, suffix:'.'}]
 */
function splitSentenceIntoParts(text, targetWord) {
  const tokens = text.split(' ')
  const parts = []

  for (const token of tokens) {
    // 分离单词和尾部标点
    const match = token.match(/^([a-zA-Z'-]+)(.*)$/)
    if (match) {
      const word = match[1]
      const suffix = match[2] || ''
      parts.push({
        type: 'word',
        answer: word.toLowerCase(),
        display: word,
        isTarget: word.toLowerCase() === targetWord.toLowerCase(),
        suffix
      })
    }
  }

  return parts
}

module.exports = { generateSentence }
