<template>
  <div class="flex items-center justify-center gap-3 flex-wrap">
    <template v-for="(part, index) in parts" :key="index">
      <div
        v-if="part.type === 'word'"
        class="flex flex-col items-center cursor-text transition-all duration-200"
        :class="{ 'ring-1 ring-practice-accent/40 rounded-md px-1 pt-0.5 pb-1': isPlaying && activeWordIndex === index }"
        @click="$emit('select-word', index)"
      >
        <div class="relative mb-1">
          <!-- 字母格子 -->
          <div class="flex gap-px">
            <LetterBlank
              v-for="(char, ci) in part.answer"
              :key="ci"
              :targetChar="part.answer[ci]"
              :inputChar="(wordInputs[index] || '')[ci] || ''"
              :isActive="isPlaying && activeWordIndex === index"
              :isTarget="part.isTarget"
              :isRevealed="isRevealed"
              :isCorrect="isCorrect"
              :isWrong="isWrong"
              :cursorPos="isPlaying && activeWordIndex === index ? (wordInputs[index] || '').length : -1"
              :charIndex="ci"
            />
          </div>
          <!-- 单词填满时在末尾显示光标 -->
          <div
            v-if="isPlaying && activeWordIndex === index && (wordInputs[index] || '').length >= part.answer.length"
            class="absolute right-0 top-1.5 w-0.5 h-5 bg-practice-accent animate-blink"
          ></div>
          <!-- 下划线：当前活动词紫色，目标词浅紫色，其他灰色 -->
          <div
            class="h-0.5 rounded-full transition-colors duration-200"
            :class="underlineClass(index, part)"
            :style="{ width: (part.answer.length * 1.25) + 'rem' }"
          ></div>
          <span
            v-if="part.suffix"
            class="absolute -right-2 -bottom-3 text-sm leading-none text-gray-500 pointer-events-none"
          >{{ part.suffix }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import LetterBlank from './LetterBlank.vue'

const props = defineProps({
  parts: { type: Array, default: () => [] },
  wordInputs: { type: Array, default: () => [] },
  activeWordIndex: { type: Number, default: 0 },
  isPlaying: { type: Boolean, default: false },
  isRevealed: { type: Boolean, default: false },
  isCorrect: { type: Boolean, default: false },
  isWrong: { type: Boolean, default: false },
  isCorrectState: { type: Boolean, default: false },
})

defineEmits(['select-word'])

// 下划线颜色
function underlineClass(index, part) {
  // 显示答案时全部黄色
  if (props.isRevealed) return 'bg-yellow-400'
  // 答对时全部绿色
  if (props.isCorrectState) return 'bg-practice-correct'
  // 当前活动词紫色
  if (props.isPlaying && props.activeWordIndex === index) return 'bg-practice-accent'
  // 目标单词浅紫色
  if (part.isTarget) return 'bg-practice-accent/50'
  // 其他灰色
  return 'bg-practice-gray'
}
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
