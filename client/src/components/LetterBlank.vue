<template>
  <!-- 单个字母位置的下划线格子 -->
  <div
    class="w-5 h-8 flex items-center justify-center relative"
    :class="{ 'animate-cursor-blink': showCursor }"
  >
    <span
      class="text-lg font-mono tracking-wide transition-colors duration-200"
      :class="charClass"
    >
      {{ displayChar }}
    </span>
    <!-- 光标指示器（当前输入位置闪烁的竖线） -->
    <div
      v-if="showCursor"
      class="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-practice-accent animate-blink"
    ></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  targetChar: { type: String, default: '' },
  inputChar: { type: String, default: '' },
  isActive: { type: Boolean, default: false },
  isTarget: { type: Boolean, default: false },
  isRevealed: { type: Boolean, default: false },
  isCorrect: { type: Boolean, default: false },
  isWrong: { type: Boolean, default: false },
  cursorPos: { type: Number, default: -1 },
  charIndex: { type: Number, default: 0 },
})

// 是否显示闪烁光标
const showCursor = computed(() => {
  return props.isActive && props.cursorPos === props.charIndex && !props.inputChar
})

// 显示的字符
const displayChar = computed(() => {
  if (props.inputChar) return props.inputChar
  if (props.isRevealed) return props.targetChar
  return ''
})

// 字符颜色样式
const charClass = computed(() => {
  if (props.isRevealed) return 'text-yellow-400' // 揭示答案黄色
  if (props.isCorrect) return 'text-practice-correct' // 答对绿色
  if (props.isWrong && props.inputChar) {
    // 答错时逐字母比对
    return props.inputChar === props.targetChar
      ? 'text-practice-correct'
      : 'text-practice-wrong'
  }
  if (props.inputChar) return 'text-white' // 正在输入白色
  return 'text-transparent' // 未输入（占位）
})
</script>

<style scoped>
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
.animate-blink {
  animation: blink 1s ease-in-out infinite;
}
</style>
