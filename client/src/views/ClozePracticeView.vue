<template>
  <!-- 暗色主题全屏练习页面 -->
  <div
    class="fixed inset-0 bg-black text-white flex flex-col no-scrollbar select-none"
    tabindex="0"
    @keydown="onKeydown"
    ref="container"
  >
    <!-- 顶部信息栏 -->
    <PracticeHeader
      :timer="formattedTime"
      :score="store.score"
      :current="store.currentCount"
      :total="store.totalCount"
      :correct="store.correctCount"
      @go-back="goBack"
    />

    <!-- 中央练习区域 -->
    <div class="flex-1 flex flex-col items-center justify-center px-8">
      <!-- 开始页面 -->
      <div v-if="store.state === 'idle' && !store.currentWord" class="text-center">
        <p class="text-xl text-gray-400 mb-6">准备开始练习</p>
        <button
          @click="showWordSelector = true"
          :disabled="store.isLoadingNext"
          class="px-8 py-3 bg-practice-accent rounded-lg text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait"
        >
          {{ store.isLoadingNext ? '正在加载...' : '开始练习' }}
        </button>
        <p class="text-sm text-gray-500 mt-4">
          <button @click="goBack" class="text-practice-accent hover:underline">返回单词本</button>
        </p>
      </div>

      <!-- 练习进行中 -->
      <template v-if="store.currentWord">
        <!-- 中文翻译（大号显示，目标单词释义高亮） -->
        <div class="text-center mb-12">
          <p class="text-3xl font-medium leading-relaxed">
            <template v-for="(cp, ci) in store.sentence?.chineseParts || []" :key="ci">
              <span v-if="!cp.highlight" class="text-white">{{ cp.text }}</span>
              <span v-else class="text-practice-accent font-bold">{{ cp.text }}</span>
            </template>
          </p>
        </div>

        <!-- 英文整句填空 -->
        <ClozeSentence
          :parts="store.sentence?.parts || []"
          :wordInputs="store.wordInputs"
          :activeWordIndex="store.activeWordIndex"
          :isPlaying="store.isPlaying"
          :isRevealed="store.showAnswer"
          :isCorrect="store.isCorrect"
          :isWrong="store.isWrong"
          :isCorrectState="store.isCorrectState"
          @select-word="handleSelectWord"
        />

        <!-- 答对反馈 -->
        <div v-if="store.isCorrectState" class="mt-8 text-center animate-fade-in">
          <p class="text-practice-correct text-2xl font-bold">✓ 正确!</p>
          <p v-if="store.isLoadingNext" class="text-gray-400 mt-2">正在加载下一题...</p>
        </div>

        <!-- 答错提示（不揭示答案，只提示错误） -->
        <div v-if="store.isWrong" class="mt-8 text-center animate-fade-in">
          <p class="text-practice-wrong text-xl font-bold">✗ 有错误，请检查并修改</p>
        </div>
      </template>
    </div>

    <!-- 底部快捷键提示栏 -->
    <PracticeFooter
      v-if="store.currentWord"
      @play-audio="playAudio"
      @mark-mastered="markMastered"
      @next="handleNext"
      @reveal="handleReveal"
      @submit="handleSubmit"
      @go-back="goBack"
    />

    <PracticeWordSelector
      v-if="showWordSelector"
      @confirm="startPractice"
      @close="showWordSelector = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePracticeStore } from '../stores/practice.js'
import { updateWordStatus, getAudioUrl } from '../api/index.js'
import PracticeHeader from '../components/PracticeHeader.vue'
import ClozeSentence from '../components/ClozeSentence.vue'
import PracticeFooter from '../components/PracticeFooter.vue'
import PracticeWordSelector from '../components/PracticeWordSelector.vue'

const router = useRouter()
const store = usePracticeStore()
const container = ref(null)
const showWordSelector = ref(false)

// 格式化计时器显示 MM:SS
const formattedTime = computed(() => {
  const m = Math.floor(store.elapsedSeconds / 60)
  const s = store.elapsedSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

// 返回单词本
function goBack() {
  store.stopTimer()
  store.reset()
  router.push('/vocabulary')
}

// 音频播放
let currentAudio = null
function playAudio() {
  if (!store.currentWord) return
  if (currentAudio) currentAudio.pause()
  currentAudio = new Audio(getAudioUrl(store.currentWord.word))
  currentAudio.play().catch(() => {})
}

function focusPracticeContainer() {
  nextTick(() => {
    container.value?.focus()
  })
}

// 开始练习
async function startPractice(ids) {
  if (store.isLoadingNext) return
  showWordSelector.value = false
  await store.loadNext('cloze', { ids })
  focusPracticeContainer()
}

// 提交答案
async function handleSubmit() {
  if (store.isLoadingNext) return
  if (store.isPlaying) {
    await store.submit('cloze')
    // 答对后1.5秒自动下一题
    if (store.isCorrect) {
      setTimeout(() => {
        store.moveToNextItem()
        focusPracticeContainer()
      }, 1500)
    }
  } else if (store.isCorrectState) {
    store.moveToNextItem()
    focusPracticeContainer()
  }
}

function handleReveal() {
  store.revealAnswer()
  focusPracticeContainer()
}

// 下一个/跳过
async function handleNext() {
  if (store.isLoadingNext) return
  await store.skip('cloze')
  focusPracticeContainer()
}

// 标记掌握
async function markMastered() {
  if (!store.currentWord || store.isLoadingNext) return
  try {
    await updateWordStatus(store.currentWord.id, 'mastered')
    await store.skip('cloze')
    focusPracticeContainer()
  } catch (err) {
    console.error('标记掌握失败:', err)
  }
}

// 点击选择单词
function handleSelectWord(index) {
  if (!store.isPlaying) return
  store.activeWordIndex = index
  focusPracticeContainer()
}

// 键盘事件处理
function onKeydown(e) {
  // Ctrl 组合键
  if (e.ctrlKey || e.metaKey) {
    switch (e.key) {
      case '.': e.preventDefault(); playAudio(); return
      case 'm': case 'M': e.preventDefault(); markMastered(); return
      case 'n': case 'N': e.preventDefault(); handleNext(); return
      case ';': case ':': e.preventDefault(); handleReveal(); return
    }
    return
  }

  // Escape 返回
  if (e.key === 'Escape') {
    goBack()
    return
  }

  // 只有 playing 状态才处理输入
  if (!store.isPlaying || store.isLoadingNext) return

  // Enter 提交
  if (e.key === 'Enter') {
    e.preventDefault()
    handleSubmit()
    return
  }

  // 空格 → 跳到下一个单词
  if (e.key === ' ') {
    e.preventDefault()
    store.nextWord()
    return
  }

  // Backspace → 删除
  if (e.key === 'Backspace') {
    e.preventDefault()
    store.backspace()
    return
  }

  // ArrowLeft → 上一个单词
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    if (store.activeWordIndex > 0) {
      store.activeWordIndex--
    }
    return
  }

  // ArrowRight → 下一个单词
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    if (store.activeWordIndex < store.wordParts.length - 1) {
      store.activeWordIndex++
    }
    return
  }

  // 字母键输入
  if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    store.typeLetter(e.key.toLowerCase())
  }
}

// 组件卸载时清理
onUnmounted(() => {
  store.stopTimer()
  store.reset()
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
})
</script>

<style scoped>
@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}
</style>
