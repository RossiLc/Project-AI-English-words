<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-bold text-gray-800 mb-2">听力听写</h1>
    <p class="text-sm text-gray-500 mb-6">听发音，写下你听到的单词</p>

    <!-- 还未开始 -->
    <div v-if="!currentWord" class="text-center py-16">
      <template v-if="isSessionFinished">
        <p class="text-xl font-bold text-gray-800 mb-2">本轮听写完成</p>
        <p class="text-sm text-gray-500 mb-6">
          共练习 {{ totalCount }} 个，正确 {{ correctCount }} 个，正确率 {{ totalCount > 0 ? Math.round(correctCount / totalCount * 100) : 0 }}%
        </p>
      </template>
      <button
        @click="showWordSelector = true"
        :disabled="isLoading"
        class="px-8 py-3 bg-practice-accent text-white rounded-lg text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait"
      >
        {{ isLoading ? '正在加载...' : (isSessionFinished ? '重新选择单词' : '开始听写') }}
      </button>
    </div>

    <!-- 听写进行中 -->
    <div v-else class="space-y-6">
      <!-- 音频播放区域 -->
      <div class="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <p class="text-sm text-gray-500 mb-4">点击播放按钮听发音</p>

        <!-- 大号播放按钮 -->
        <button
          @click="playAudio"
          class="w-20 h-20 rounded-full bg-practice-accent text-white flex items-center justify-center mx-auto text-3xl hover:opacity-90 transition-opacity"
        >
          {{ isPlaying ? '⏸' : '▶' }}
        </button>

        <!-- 速度控制 -->
        <div class="flex justify-center gap-2 mt-4">
          <button
            v-for="speed in speeds"
            :key="speed"
            @click="playbackRate = speed"
            class="px-3 py-1 text-xs rounded-full transition-colors"
            :class="playbackRate === speed
              ? 'bg-practice-accent text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
          >
            {{ speed }}x
          </button>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <input
          ref="inputRef"
          v-model="userInput"
          @keydown.enter="handleSubmit"
          class="w-full text-center text-2xl font-mono border-b-2 border-gray-300 focus:border-practice-accent outline-none py-2 transition-colors"
          :class="feedbackClass"
          placeholder="输入你听到的单词..."
          :disabled="isFeedback"
          autocomplete="off"
          autofocus
        />

        <!-- 答题反馈 -->
        <div v-if="isFeedback" class="mt-4 text-center">
          <p v-if="isCorrect" class="text-practice-correct font-bold text-lg">✓ 正确!</p>
          <template v-else>
            <p class="text-practice-wrong font-bold mb-2">✗ 错误</p>
            <!-- 逐字母对比 -->
            <div class="flex justify-center gap-1 mb-2">
              <span
                v-for="(char, i) in correctChars"
                :key="i"
                class="w-6 h-8 flex items-center justify-center text-lg font-mono border-b-2"
                :class="inputChars[i] === char ? 'text-practice-correct border-practice-correct' : 'text-practice-wrong border-practice-wrong'"
              >
                {{ char }}
              </span>
            </div>
            <p class="text-gray-500 text-sm">正确答案: <span class="text-gray-800 font-mono">{{ currentWord.word }}</span></p>
          </template>
        </div>

        <div class="mt-4 rounded-lg bg-gray-50 border border-gray-100 p-4">
          <p class="text-gray-500 text-sm text-center mb-3">释义：{{ currentWord.meaning }}</p>
          <div v-if="displayExamples.length > 0" class="space-y-3 text-left">
            <p class="text-xs font-medium text-gray-400 text-center">例句</p>
            <div
              v-for="(example, index) in displayExamples"
              :key="`${example.text}-${index}`"
              class="text-sm"
            >
              <p class="text-gray-700 leading-relaxed">{{ index + 1 }}. {{ example.text }}</p>
              <p v-if="example.translation" class="text-gray-400 text-xs mt-1 pl-4">{{ example.translation }}</p>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex justify-center mt-4">
          <button
            v-if="isFeedback"
            @click="loadNext"
            class="px-6 py-2 bg-practice-accent text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            {{ hasNextItem ? '下一题 (Enter)' : '完成 (Enter)' }}
          </button>
          <button
            v-else
            @click="handleSubmit"
            class="px-6 py-2 bg-practice-accent text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            提交 (Enter)
          </button>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="flex justify-center gap-6 text-sm text-gray-500">
        <span>已练习: {{ totalCount }}</span>
        <span>正确: {{ correctCount }}</span>
        <span>正确率: {{ totalCount > 0 ? Math.round(correctCount / totalCount * 100) : 0 }}%</span>
      </div>
    </div>

    <PracticeWordSelector
      v-if="showWordSelector"
      @confirm="startPractice"
      @close="showWordSelector = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { getPracticeSession, submitAnswer as apiSubmitAnswer, getAudioUrl } from '../api/index.js'
import PracticeWordSelector from '../components/PracticeWordSelector.vue'

const currentWord = ref(null)
const currentExamples = ref([])
const userInput = ref('')
const isFeedback = ref(false)
const isCorrect = ref(false)
const totalCount = ref(0)
const correctCount = ref(0)
const playbackRate = ref(1.0)
const isPlaying = ref(false)
const inputRef = ref(null)
const showWordSelector = ref(false)
const sessionItems = ref([])
const currentIndex = ref(0)
const isLoading = ref(false)
const isSessionFinished = ref(false)

const speeds = [0.75, 1.0, 1.25]

// 正确答案拆分为字符数组
const correctChars = computed(() => (currentWord.value?.word || '').split(''))
// 用户输入拆分为字符数组
const inputChars = computed(() => userInput.value.split(''))
const hasNextItem = computed(() => currentIndex.value < sessionItems.value.length)
const displayExamples = computed(() => currentExamples.value.map(example => ({
  ...example,
  text: isFeedback.value ? example.text : maskTargetWord(example.text, currentWord.value?.word)
})))

// 输入框样式
const feedbackClass = computed(() => {
  if (!isFeedback.value) return ''
  return isCorrect.value ? 'text-practice-correct' : 'text-practice-wrong'
})

let currentAudio = null

// 播放单词发音
function playAudio() {
  if (!currentWord.value) return
  if (currentAudio) {
    currentAudio.pause()
    isPlaying.value = false
  }
  currentAudio = new Audio(getAudioUrl(currentWord.value.word))
  currentAudio.playbackRate = playbackRate.value
  currentAudio.play().then(() => {
    isPlaying.value = true
  }).catch(() => {})
  currentAudio.onended = () => { isPlaying.value = false }
}

async function startPractice(ids) {
  if (isLoading.value) return
  isLoading.value = true
  showWordSelector.value = false
  try {
    const { data } = await getPracticeSession('dictation', { ids })
    sessionItems.value = data.items || []
    currentIndex.value = 0
    totalCount.value = 0
    correctCount.value = 0
    isSessionFinished.value = false
    await loadNext()
  } catch (err) {
    console.error('加载听写练习失败:', err)
  } finally {
    isLoading.value = false
  }
}

// 加载下一题
async function loadNext() {
  const item = sessionItems.value[currentIndex.value]
  if (!item) {
    currentWord.value = null
    currentExamples.value = []
    userInput.value = ''
    isFeedback.value = false
    isCorrect.value = false
    isSessionFinished.value = sessionItems.value.length > 0
    return
  }

  currentIndex.value++
  currentWord.value = item.word
  currentExamples.value = item.examples || []
  userInput.value = ''
  isFeedback.value = false
  isCorrect.value = false
  totalCount.value++
  await nextTick()
  inputRef.value?.focus()
  setTimeout(playAudio, 300)
}

function maskTargetWord(text, word) {
  if (!text || !word) return text
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(`(^|[^a-zA-Z])(${escaped})(s|es|ed|ing)?(?=[^a-zA-Z]|$)`, 'gi'), '$1____')
}

// 提交答案
async function handleSubmit() {
  if (isFeedback.value) {
    await loadNext()
    return
  }
  if (!userInput.value.trim()) return

  try {
    const { data } = await apiSubmitAnswer(currentWord.value.id, 'dictation', userInput.value)
    isCorrect.value = data.is_correct
    isFeedback.value = true
    if (isCorrect.value) correctCount.value++
  } catch (err) {
    console.error('提交答案失败:', err)
  }
}

onUnmounted(() => {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
})
</script>
