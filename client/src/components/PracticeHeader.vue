<template>
  <!-- 练习页面顶部信息栏 -->
  <div class="flex items-center justify-between px-6 py-3 border-b border-practice-border">
    <!-- 左侧: 计时器 -->
    <div class="flex items-center gap-4">
      <span class="text-sm text-gray-400 font-mono">{{ timer }}</span>
      <span class="text-sm text-gray-400">得分: <span class="text-white font-medium">{{ score }}</span></span>
    </div>

    <!-- 中间: 标题和进度 -->
    <div class="text-center">
      <span class="text-sm text-gray-300">填空练习</span>
      <span class="text-sm text-gray-500 ml-2">({{ current }}/{{ total }})</span>
      <span class="text-sm text-gray-600 ml-2">正确 {{ correct }}</span>
    </div>

    <!-- 右侧: 功能按钮 -->
    <div class="flex items-center gap-3">
      <button
        @click="$emit('go-back')"
        class="text-gray-500 hover:text-white transition-colors text-sm"
        title="返回 (Esc)"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  timer: { type: String, default: '00:00' },
  score: { type: Number, default: 0 },
  current: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  correct: { type: Number, default: 0 },
})

defineEmits(['go-back'])
</script>
