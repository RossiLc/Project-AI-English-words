<template>
  <!-- 底部快捷键提示栏 -->
  <div class="flex items-center justify-between px-6 py-3 border-t border-practice-border">
    <!-- 左侧: 导航箭头 -->
    <div class="flex items-center gap-2">
      <button
        @click="$emit('go-back')"
        class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white rounded hover:bg-practice-border transition-colors"
        title="返回"
      >
        ←
      </button>
      <button
        @click="$emit('next')"
        class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white rounded hover:bg-practice-border transition-colors"
        title="下一个 (Ctrl+N)"
      >
        →
      </button>
    </div>

    <!-- 右侧: 快捷键按钮 -->
    <div class="flex items-center gap-3">
      <button
        @click="$emit('play-audio')"
        class="px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-practice-border rounded hover:border-gray-500 transition-colors"
      >
        Ctrl+. 播放
      </button>
      <button
        @click="$emit('mark-mastered')"
        class="px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-practice-border rounded hover:border-gray-500 transition-colors"
      >
        Ctrl+M 掌握
      </button>
      <button
        @click="$emit('reveal')"
        class="px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-practice-border rounded hover:border-gray-500 transition-colors"
      >
        Ctrl+; 答案
      </button>
      <button
        @click="$emit('submit')"
        class="px-3 py-1.5 text-xs text-practice-accent border border-practice-accent rounded hover:bg-practice-accent hover:text-white transition-colors"
      >
        Enter 提交
      </button>
    </div>
  </div>
</template>

<script setup>
defineEmits(['play-audio', 'mark-mastered', 'next', 'reveal', 'submit', 'go-back'])
</script>
