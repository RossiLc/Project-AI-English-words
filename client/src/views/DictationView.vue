<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-bold text-gray-800 mb-2">听力听写</h1>
    <p class="text-sm text-gray-500 mb-6">听发音，写下你听到的单词</p>

    <!-- 还未开始 -->
    <div v-if="!currentWord" class="text-center py-16">
      <button
        @click="loadNext"
        class="px-8 py-3 bg-practice-accent text-white rounded-lg text-lg font-medium hover:opacity-90 transition-opacity"
      >
        开始听写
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
          <p class="text-gray-500 text-sm mt-2">{{ currentWord.meaning }}</p>
        </div>

        <!-- 操作按钮 -->
        <div class="flex justify-center mt-4">
          <button
            v-if="isFeedback"
            @click="loadNext"
            class="px-6 py-2 bg-practice-accent text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            下一题 (Enter)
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
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { getNextPractice, submitAnswer as apiSubmitAnswer, getAudioUrl } from '../api/index.js'

const currentWord = ref(null)
const userInput = ref('')
const isFeedback = ref(false)
const isCorrect = ref(false)
const totalCount = ref(0)
const correctCount = ref(0)
const playbackRate = ref(1.0)
const isPlaying = ref(false)
const inputRef = ref(null)

const speeds = [0.75, 1.0, 1.25]

// 正确答案拆分为字符数组
const correctChars = computed(() => (currentWord.value?.word || '').split(''))
// 用户输入拆分为字符数组
const inputChars = computed(() => userInput.value.split(''))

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

// 加载下一题
async function loadNext() {
  try {
    const { data } = await getNextPractice('dictation')
    if (!data.word) return
    currentWord.value = data.word
    userInput.value = ''
    isFeedback.value = false
    isCorrect.value = false
    totalCount.value++
    await nextTick()
    inputRef.value?.focus()
    // 自动播放发音
    setTimeout(playAudio, 300)
  } catch (err) {
    console.error('加载题目失败:', err)
  }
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
