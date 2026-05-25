<template>
  <!-- 答题反馈提示 -->
  <div class="mt-8 text-center">
    <!-- 答对 -->
    <div v-if="isCorrect" class="animate-fade-in">
      <p class="text-practice-correct text-2xl font-bold">✓ 正确!</p>
    </div>

    <!-- 答错 -->
    <div v-else class="animate-fade-in">
      <p class="text-practice-wrong text-xl font-bold mb-2">✗ 错误</p>
      <p class="text-gray-400 text-sm">
        正确答案:
        <span class="text-white font-mono text-lg ml-1">{{ correctAnswer }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  isCorrect: { type: Boolean, default: false },
  correctAnswer: { type: String, default: '' },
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
