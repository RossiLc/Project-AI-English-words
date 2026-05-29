const fetch = require('node-fetch')
const { saveDb } = require('../db/database')

const fallbackTemplates = [
  { en: 'The article treats {word} as a key part of the wider issue.', zh: '这篇文章把{meaning}视为更大问题中的关键部分。' },
  { en: 'In this context, {word} changes how people understand the situation.', zh: '在这个语境中，{meaning}会改变人们理解局势的方式。' },
  { en: 'A careful reader may notice how {word} shapes the argument.', zh: '细心的读者可能会注意到{meaning}如何影响论证。' },
  { en: 'The speaker used {word} to make the point more precise.', zh: '说话者用{meaning}让观点更加准确。' },
  { en: 'Without enough context, {word} can be easily misunderstood.', zh: '如果缺少足够语境，{meaning}很容易被误解。' },
  { en: 'The discussion becomes more concrete when {word} is introduced.', zh: '当引入{meaning}后，讨论会变得更具体。' },
]

const contextualTemplateGroups = [
  {
    keywords: ['健身', '身体', '健康', '运动', '医疗', '饮食'],
    templates: [
      { en: 'A sustainable fitness plan depends on {word}, not just motivation.', zh: '一个可持续的健身计划依赖{meaning}，而不只是动力。' },
      { en: 'Many health problems become easier to manage with better {word}.', zh: '有了更好的{meaning}，许多健康问题会更容易管理。' },
      { en: 'During recovery, {word} often matters more than short-term progress.', zh: '恢复期间，{meaning}往往比短期进展更重要。' },
      { en: 'The coach emphasized {word} as part of a balanced routine.', zh: '教练强调{meaning}是均衡训练安排的一部分。' },
    ],
  },
  {
    keywords: ['学习', '教育', '学术', '考试', '阅读', '写作'],
    templates: [
      { en: 'In academic writing, {word} helps make the argument clearer.', zh: '在学术写作中，{meaning}有助于让论证更清晰。' },
      { en: 'The lesson becomes more meaningful when students apply {word}.', zh: '当学生运用{meaning}时，这节课会变得更有意义。' },
      { en: 'A strong explanation often connects {word} with real examples.', zh: '一个有力的解释通常会把{meaning}和真实例子联系起来。' },
      { en: 'The teacher asked students to compare {word} across different texts.', zh: '老师要求学生在不同文本中比较{meaning}。' },
    ],
  },
  {
    keywords: ['工作', '商务', '职场', '管理', '沟通', '会议'],
    templates: [
      { en: 'The team discussed {word} before making the final decision.', zh: '团队在做最终决定前讨论了{meaning}。' },
      { en: 'Good managers consider {word} when setting priorities.', zh: '优秀的管理者在设定优先级时会考虑{meaning}。' },
      { en: 'The proposal became stronger after it addressed {word}.', zh: '这份提案在回应{meaning}之后变得更有说服力。' },
      { en: 'In the meeting, {word} became the focus of the debate.', zh: '会议中，{meaning}成了争论的焦点。' },
    ],
  },
  {
    keywords: ['科技', '技术', '互联网', '软件', '数据', '人工智能', 'ai'],
    templates: [
      { en: 'Modern software systems often rely on {word} to improve reliability.', zh: '现代软件系统经常依靠{meaning}来提升可靠性。' },
      { en: 'The product team used {word} to refine the user experience.', zh: '产品团队使用{meaning}来优化用户体验。' },
      { en: 'As technology evolves, {word} becomes harder to ignore.', zh: '随着技术发展，{meaning}变得越来越难以忽视。' },
      { en: 'The data suggests that {word} affects long-term performance.', zh: '数据表明，{meaning}会影响长期表现。' },
    ],
  },
  {
    keywords: ['心理', '情绪', '性格', '关系', '社交'],
    templates: [
      { en: 'In difficult conversations, {word} can change the emotional tone.', zh: '在困难对话中，{meaning}会改变情绪基调。' },
      { en: 'People often reveal {word} through small everyday choices.', zh: '人们常常通过日常小选择展现{meaning}。' },
      { en: 'The relationship improved once both sides understood {word}.', zh: '当双方理解{meaning}后，关系有所改善。' },
      { en: 'A mature response requires {word} as well as patience.', zh: '成熟的回应既需要耐心，也需要{meaning}。' },
    ],
  },
  {
    keywords: ['社会', '政治', '法律', '经济', '文化', '环境'],
    templates: [
      { en: 'Public debates about policy often depend on how people define {word}.', zh: '关于政策的公共辩论往往取决于人们如何定义{meaning}。' },
      { en: 'The report links {word} to broader social and economic changes.', zh: '报告把{meaning}与更广泛的社会和经济变化联系起来。' },
      { en: 'Local communities respond differently when {word} becomes urgent.', zh: '当{meaning}变得紧迫时，当地社区会有不同反应。' },
      { en: 'The law treats {word} as more than a private matter.', zh: '法律并不只把{meaning}视为私人问题。' },
    ],
  },
  {
    keywords: ['旅行', '城市', '交通', '生活', '日常'],
    templates: [
      { en: 'In a busy city, {word} can affect the rhythm of daily life.', zh: '在繁忙的城市里，{meaning}会影响日常生活的节奏。' },
      { en: 'Travelers quickly learn why {word} matters in unfamiliar places.', zh: '旅行者很快会明白为什么{meaning}在陌生地方很重要。' },
      { en: 'A small change in {word} can make the whole trip easier.', zh: '{meaning}上的一个小变化就能让整趟旅程更轻松。' },
      { en: 'Daily routines become smoother when people plan around {word}.', zh: '当人们围绕{meaning}做安排时，日常流程会更顺畅。' },
    ],
  },
]

async function generateSentence(word, meaning, category, db) {
  const example = db ? await getExampleSentence(word, db) : null
  const fallbackTemplate = pickFallbackTemplate(category)
  const enText = example?.text || fallbackTemplate.en.replace('{word}', word)
  const chinese = example?.translation || fallbackTemplate.zh.replace('{meaning}', meaning)
  const chineseParts = example?.translation
    ? [{ text: chinese, highlight: false }]
    : parseChineseTemplate(fallbackTemplate.zh, meaning)
  const parts = splitSentenceIntoParts(enText, word)

  return {
    text: enText,
    parts,
    chinese,
    chineseParts,
    targetWord: word,
    answerText: parts.map(p => p.type === 'word' ? p.answer : '').filter(Boolean).join(' '),
    source: example?.source || 'template'
  }
}

async function generateExampleSentences(word, meaning, category, db, count = 3) {
  const examples = []
  if (db) {
    getCachedExamples(word, db, count).forEach(example => addUniqueExample(examples, example))
  }

  if (examples.length < count) {
    const fetchedExamples = await fetchTatoebaExamples(word)
    for (const example of fetchedExamples) {
      if (db) cacheExample(word, example, db)
      addUniqueExample(examples, example)
      if (examples.length >= count) break
    }
  }

  if (examples.length < count) {
    for (const template of shuffled(getFallbackTemplates(category))) {
      addUniqueExample(examples, {
        text: template.en.replace('{word}', word),
        translation: template.zh.replace('{meaning}', meaning),
        source: 'template'
      })
      if (examples.length >= count) break
    }
  }

  return examples.slice(0, count)
}

async function getExampleSentence(word, db) {
  const cached = getCachedExample(word, db)
  if (cached) return cached

  const examples = await fetchTatoebaExamples(word)
  if (examples.length === 0) return null

  const example = examples[Math.floor(Math.random() * Math.min(examples.length, 5))]
  cacheExample(word, example, db)
  return example
}

function getCachedExample(word, db) {
  return getCachedExamples(word, db, 1)[0] || null
}

function getCachedExamples(word, db, limit) {
  const result = db.exec(`
    SELECT text, translation, source
    FROM example_sentences
    WHERE lower(word) = lower(?)
    ORDER BY RANDOM()
    LIMIT ?
  `, [word, limit])

  if (!result[0]?.values?.length) return []
  return result[0].values.map(([text, translation, source]) => ({ text, translation, source }))
}

function cacheExample(word, example, db) {
  db.run(`
    INSERT OR IGNORE INTO example_sentences (word, source, text, translation)
    VALUES (?, ?, ?, ?)
  `, [word.toLowerCase(), example.source, example.text, example.translation || ''])
  saveDb(db)
}

async function fetchTatoebaExamples(word) {
  const params = new URLSearchParams({
    lang: 'eng',
    q: `=${word}`,
    showtrans: 'cmn',
    sort: 'words',
    limit: '20'
  })
  const url = `https://api.tatoeba.org/v1/sentences?${params.toString()}`

  try {
    const response = await fetch(url, { timeout: 5000 })
    if (!response.ok) return []
    const data = await response.json()
    const items = Array.isArray(data?.data) ? data.data : []
    return items
      .map(item => normalizeTatoebaItem(item))
      .filter(example => isUsableExample(example, word))
      .sort((a, b) => sentenceScore(a.text, word) - sentenceScore(b.text, word))
  } catch (err) {
    console.warn('[例句] Tatoeba 请求失败:', err.message)
    return []
  }
}

function normalizeTatoebaItem(item) {
  const text = cleanSentenceText(item?.text || '')
  const translation = findChineseTranslation(item)
  return { text, translation, source: 'tatoeba' }
}

function findChineseTranslation(item) {
  const translations = flattenTranslations(item?.translations || [])
  const translation = translations.find(t => t?.lang === 'cmn' && t?.text)
  return cleanSentenceText(translation?.text || '')
}

function flattenTranslations(translations) {
  if (!Array.isArray(translations)) return []
  return translations.flatMap(group => Array.isArray(group) ? group : [group])
}

function isUsableExample(example, word) {
  if (!example.text) return false
  if (!containsWord(example.text, word)) return false
  if (!/^[A-Za-z0-9\s.,!?;:'"()\-]+$/.test(example.text)) return false
  const wordCount = splitWords(example.text).length
  return wordCount >= 5 && wordCount <= 28
}

function containsWord(sentence, word) {
  const escaped = escapeRegExp(word)
  return new RegExp(`(^|[^a-zA-Z])${escaped}(s|es|ed|ing)?([^a-zA-Z]|$)`, 'i').test(sentence)
}

function sentenceScore(sentence, word) {
  const wordCount = splitWords(sentence).length
  const lengthPenalty = Math.abs(wordCount - 16)
  const translationBonus = sentence.includes(word) ? 0 : 2
  return lengthPenalty + translationBonus
}

function splitWords(sentence) {
  return sentence.match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g) || []
}

function cleanSentenceText(text) {
  return String(text).replace(/\s+/g, ' ').trim()
}

function pickFallbackTemplate(category = '') {
  const templates = getFallbackTemplates(category)
  return templates[Math.floor(Math.random() * templates.length)]
}

function getFallbackTemplates(category = '') {
  const normalizedCategory = String(category).toLowerCase()
  const group = contextualTemplateGroups.find(({ keywords }) =>
    keywords.some(keyword => normalizedCategory.includes(keyword))
  )
  return group?.templates || fallbackTemplates
}

function addUniqueExample(examples, example) {
  const text = cleanSentenceText(example?.text || '')
  if (!text) return
  const key = text.toLowerCase()
  if (examples.some(item => item.text.toLowerCase() === key)) return
  examples.push({
    text,
    translation: cleanSentenceText(example.translation || ''),
    source: example.source || 'unknown'
  })
}

function shuffled(items) {
  return [...items].sort(() => Math.random() - 0.5)
}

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

function splitSentenceIntoParts(text, targetWord) {
  const tokens = text.split(' ')
  const parts = []

  for (const token of tokens) {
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

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

module.exports = { generateSentence, generateExampleSentences }
