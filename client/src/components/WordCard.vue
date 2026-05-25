<template>
  <div class="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-300 transition-colors">
    <div class="flex items-center justify-between">
      <!-- 左侧：单词信息 -->
      <div class="flex-1">
        <div class="flex items-center gap-3">
          <span class="text-lg font-bold text-gray-800">{{ word.word }}</span>
          <span v-if="word.phonetic" class="text-sm text-gray-400">{{ word.phonetic }}</span>
          <!-- 状态标签 -->
          <span
            class="text-xs px-2 py-0.5 rounded-full"
            :class="statusClass"
          >
            {{ statusLabel }}
          </span>
        </div>
        <p class="text-sm text-gray-600 mt-1">{{ word.meaning }}</p>
        <p class="text-xs text-gray-400 mt-1">
          分类: {{ word.category }}
          <span class="ml-2">练习 {{ word.practice_count }} 次</span>
          <span class="ml-2">错误 {{ word.error_count }} 次</span>
        </p>
      </div>

      <!-- 右侧：操作按钮 -->
      <div class="flex items-center gap-1 ml-4">
        <!-- 播放发音按钮 -->
        <button
          @click="playAudio"
          class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-practice-accent rounded-full hover:bg-gray-100 transition-colors"
          title="播放发音"
        >
          🔊
        </button>

        <!-- 状态切换按钮组 -->
        <button
          v-for="s in statuses"
          :key="s.value"
          @click="changeStatus(s.value)"
          class="w-8 h-8 flex items-center justify-center rounded-full text-xs transition-colors"
          :class="word.status === s.value
            ? 'bg-practice-accent text-white'
            : 'text-gray-400 hover:bg-gray-100'"
          :title="s.label"
        >
          {{ s.icon }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { updateWordStatus, getAudioUrl } from '../api/index.js'

const props = defineProps({
  word: { type: Object, required: true }
})
const emit = defineEmits(['status-change'])

// 状态配置
const statuses = [
  { value: 'unmastered', label: '未掌握', icon: '📖' },
  { value: 'mastered', label: '已掌握', icon: '✓' },
  { value: 'difficult', label: '易错', icon: '⚡' },
]

// 当前状态对应的标签样式
const statusClass = computed(() => {
  const map = {
    unmastered: 'bg-gray-100 text-gray-600',
    mastered: 'bg-green-100 text-green-700',
    difficult: 'bg-red-100 text-red-700',
  }
  return map[props.word.status] || map.unmastered
})

const statusLabel = computed(() => {
  const map = { unmastered: '未掌握', mastered: '已掌握', difficult: '易错' }
  return map[props.word.status] || '未掌握'
})

// 切换单词状态
async function changeStatus(status) {
  try {
    await updateWordStatus(props.word.id, status)
    emit('status-change')
  } catch (err) {
    console.error('更新状态失败:', err)
  }
}

// 播放单词发音
function playAudio() {
  const url = getAudioUrl(props.word.word)
  const audio = new Audio(url)
  audio.play().catch(() => {
    // 无法播放时静默失败
  })
}
</script>
