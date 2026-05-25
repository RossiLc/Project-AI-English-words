<template>
  <!-- 全屏遮罩弹窗 -->
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="$emit('close')">
    <div class="bg-white rounded-xl shadow-xl w-full max-w-xl mx-4 p-6">
      <h2 class="text-lg font-bold text-gray-800 mb-2">导入单词</h2>
      <p class="text-sm text-gray-500 mb-4">
        粘贴固定格式的单词文本。格式示例：<br>
        <code class="text-xs bg-gray-100 px-1">1. 分类名</code><br>
        <code class="text-xs bg-gray-100 px-1">• word /音标/：中文释义</code>
      </p>

      <!-- 文本输入区 -->
      <textarea
        v-model="text"
        class="w-full h-48 p-3 border border-gray-300 rounded-lg text-sm font-mono resize-none focus:ring-2 focus:ring-practice-accent focus:border-transparent"
        placeholder="1. 健身与身体相关
• fitness /ˈfɪtnəs/：健身、身体健康
• muscle /ˈmʌsl/：肌肉
2. 习惯与自律相关
• habit /ˈhæbɪt/：习惯"
        @keydown.ctrl.enter="doImport"
      ></textarea>

      <!-- 操作按钮 -->
      <div class="flex justify-end gap-3 mt-4">
        <button
          @click="$emit('close')"
          class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
        >
          取消
        </button>
        <button
          @click="doImport"
          :disabled="loading || !text.trim()"
          class="px-4 py-2 bg-practice-accent text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {{ loading ? '导入中...' : '导入 (Ctrl+Enter)' }}
        </button>
      </div>

      <!-- 错误提示 -->
      <p v-if="error" class="mt-3 text-sm text-red-500">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { importWords } from '../api/index.js'

const text = ref('')
const loading = ref(false)
const error = ref('')

const emit = defineEmits(['close', 'imported'])

// 执行导入
async function doImport() {
  if (!text.value.trim()) return

  loading.value = true
  error.value = ''

  try {
    const { data } = await importWords(text.value)
    emit('imported', data)
    text.value = ''
  } catch (err) {
    error.value = err.response?.data?.error || '导入失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>
