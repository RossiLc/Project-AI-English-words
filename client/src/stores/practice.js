import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getPracticeSession, submitAnswer } from '../api/index.js'

/**
 * 练习会话状态管理（整句填空版）
 *
 * 状态机:
 * - idle: 没有开始练习
 * - playing: 显示题目，等待用户逐词输入整句
 * - correct: 答对了，显示绿色反馈，1.5秒后自动下一题
 *
 * 答错不会离开 playing 状态，只是显示错误提示，用户可以继续删除修改
 */
export const usePracticeStore = defineStore('practice', () => {
  // 当前状态
  const state = ref('idle') // idle | playing | correct

  // 当前题目数据
  const sessionItems = ref([])
  const currentItemIndex = ref(-1)
  const currentWord = ref(null)
  const sentence = ref(null) // { text, parts, chinese, chineseParts, targetWord, answerText }

  // 每个单词的输入（数组，对应 sentence.parts 中 type='word' 的项）
  const wordInputs = ref([])
  // 当前正在填写的单词索引
  const activeWordIndex = ref(0)

  // 错误标记（提交后答错时为 true，用户开始修改后自动清除）
  const isWrong = ref(false)
  // 显示答案（用户手动点击答案按钮时为 true）
  const showAnswer = ref(false)

  // 答题反馈
  const isCorrect = ref(false)
  const isLoadingNext = ref(false)

  // 练习统计
  const currentCount = ref(0)
  const totalCount = ref(0)
  const correctCount = ref(0)
  const score = ref(0)

  // 计时器
  const startTime = ref(null)
  const elapsedSeconds = ref(0)
  let timerInterval = null

  // 计算属性
  const isPlaying = computed(() => state.value === 'playing')
  const isCorrectState = computed(() => state.value === 'correct')

  // 获取句子中的单词部分（过滤出 type='word' 的部分）
  const wordParts = computed(() => {
    if (!sentence.value?.parts) return []
    return sentence.value.parts.filter(p => p.type === 'word')
  })

  /** 开始计时 */
  function startTimer() {
    startTime.value = Date.now()
    elapsedSeconds.value = 0
    if (timerInterval) clearInterval(timerInterval)
    timerInterval = setInterval(() => {
      elapsedSeconds.value = Math.floor((Date.now() - startTime.value) / 1000)
    }, 1000)
  }

  /** 停止计时 */
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }

  function applyCurrentItem() {
    const item = sessionItems.value[currentItemIndex.value]
    if (!item) {
      state.value = 'idle'
      currentWord.value = null
      sentence.value = null
      return false
    }

    currentWord.value = item.word
    sentence.value = item.sentence

    const words = item.sentence?.parts?.filter(p => p.type === 'word') || []
    wordInputs.value = words.map(() => '')
    activeWordIndex.value = 0

    isWrong.value = false
    showAnswer.value = false
    isCorrect.value = false
    state.value = 'playing'
    currentCount.value = currentItemIndex.value + 1
    startTimer()

    return true
  }

  /** 开始一轮练习 */
  async function loadNext(mode = 'cloze', options = {}) {
    if (isLoadingNext.value) return false
    isLoadingNext.value = true
    try {
      const { data } = await getPracticeSession(mode, options)
      sessionItems.value = data.items || []
      totalCount.value = sessionItems.value.length
      currentItemIndex.value = 0

      if (sessionItems.value.length === 0) {
        state.value = 'idle'
        return false
      }

      return applyCurrentItem()
    } catch (err) {
      console.error('加载题目失败:', err)
      return false
    } finally {
      isLoadingNext.value = false
    }
  }

  function moveToNextItem() {
    stopTimer()
    if (currentItemIndex.value >= sessionItems.value.length - 1) {
      state.value = 'idle'
      currentWord.value = null
      sentence.value = null
      return false
    }
    currentItemIndex.value++
    return applyCurrentItem()
  }

  /**
   * 在当前单词位置输入一个字母
   * 限制不超过该单词的答案长度
   */
  function typeLetter(letter) {
    if (state.value !== 'playing') return
    isWrong.value = false // 开始修改后清除错误标记
    showAnswer.value = false
    const idx = activeWordIndex.value
    const part = wordParts.value[idx]
    if (!part) return
    if (wordInputs.value[idx].length < part.answer.length) {
      wordInputs.value[idx] += letter
    }
  }

  /**
   * 删除操作
   * 如果当前单词有输入，删除最后一个字母
   * 如果当前单词为空，跳回上一个单词
   */
  function backspace() {
    if (state.value !== 'playing') return
    isWrong.value = false
    showAnswer.value = false
    const idx = activeWordIndex.value
    if (wordInputs.value[idx].length > 0) {
      wordInputs.value[idx] = wordInputs.value[idx].slice(0, -1)
    } else if (idx > 0) {
      activeWordIndex.value = idx - 1
    }
  }

  /**
   * 移动到下一个单词（按空格时触发）
   * 只有当前单词有输入时才移动
   */
  function nextWord() {
    if (state.value !== 'playing') return
    const idx = activeWordIndex.value
    // 当前单词必须填了至少一个字母才能跳到下一个
    if (wordInputs.value[idx].length === 0) return
    if (idx < wordParts.value.length - 1) {
      activeWordIndex.value = idx + 1
    }
  }

  /** 获取用户输入的完整句子文本 */
  function getUserSentence() {
    return wordInputs.value.join(' ')
  }

  /** 提交当前整句答案 */
  async function submit(mode = 'cloze') {
    if (state.value !== 'playing' || !currentWord.value) return

    const inputSentence = getUserSentence()
    if (!inputSentence.trim()) return

    try {
      const { data } = await submitAnswer(
        currentWord.value.id,
        mode,
        inputSentence,
        sentence.value?.answerText || ''
      )

      isCorrect.value = data.is_correct

      if (isCorrect.value) {
        // 答对：进入正确状态
        state.value = 'correct'
        correctCount.value++
        score.value += Math.max(10, 50 - elapsedSeconds.value * 2)
        stopTimer()
      } else {
        // 答错：留在 playing 状态，标记错误
        isWrong.value = true
      }
    } catch (err) {
      console.error('提交答案失败:', err)
    }
  }

  /** 揭示答案（用户手动点击，不提交） */
  function revealAnswer() {
    if (!currentWord.value) return
    showAnswer.value = true
    // 自动填入所有正确答案
    wordParts.value.forEach((part, i) => {
      wordInputs.value[i] = part.answer
    })
  }

  /** 跳过当前题 */
  async function skip() {
    moveToNextItem()
  }

  /** 重置练习会话 */
  function reset() {
    stopTimer()
    state.value = 'idle'
    isLoadingNext.value = false
    sessionItems.value = []
    currentItemIndex.value = -1
    currentWord.value = null
    sentence.value = null
    wordInputs.value = []
    activeWordIndex.value = 0
    isWrong.value = false
    showAnswer.value = false
    isCorrect.value = false
    currentCount.value = 0
    totalCount.value = 0
    correctCount.value = 0
    score.value = 0
    elapsedSeconds.value = 0
  }

  return {
    state, sessionItems, currentItemIndex, currentWord, sentence,
    wordInputs, activeWordIndex,
    isWrong, showAnswer, isCorrect, isLoadingNext,
    currentCount, totalCount, correctCount, score,
    startTime, elapsedSeconds,
    isPlaying, isCorrectState, wordParts,
    loadNext, moveToNextItem, submit, revealAnswer, skip, reset,
    typeLetter, backspace, nextWord, getUserSentence,
    startTimer, stopTimer
  }
})
