<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <!-- 页面标题和操作按钮 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">单词本</h1>
        <p class="text-sm text-gray-500 mt-1">
          共 {{ totalWords }} 个单词，{{ categories.length }} 个分类
        </p>
      </div>
      <button
        @click="showImport = true"
        class="px-4 py-2 bg-practice-accent text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
      >
        导入单词
      </button>
    </div>

    <!-- 导入弹窗 -->
    <ImportDialog
      v-if="showImport"
      @close="showImport = false"
      @imported="onImported"
    />

    <!-- 导入结果提示 -->
    <div
      v-if="importResult"
      class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700"
    >
      导入完成：共识别 {{ importResult.total }} 个，新增 {{ importResult.added }} 个，重复 {{ importResult.duplicates }} 个
      <button @click="importResult = null" class="ml-2 text-green-500 hover:text-green-700">✕</button>
      <div v-if="importResult.errors.length > 0" class="mt-2 text-xs text-yellow-600">
        <p>以下行解析失败：</p>
        <p v-for="e in importResult.errors" :key="e.line">第{{ e.line }}行: {{ e.reason }}</p>
      </div>
    </div>

    <!-- 分类筛选标签 -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button
        @click="selectedCategory = '全部'"
        class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
        :class="selectedCategory === '全部'
          ? 'bg-practice-accent text-white'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
      >
        全部 ({{ totalWords }})
      </button>
      <button
        v-for="cat in categories"
        :key="cat.name"
        @click="selectedCategory = cat.name"
        class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
        :class="selectedCategory === cat.name
          ? 'bg-practice-accent text-white'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
      >
        {{ cat.name }} ({{ cat.count }})
      </button>
    </div>

    <!-- 掌握状态筛选标签 -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button
        v-for="option in statusOptions"
        :key="option.value"
        @click="selectedStatus = option.value"
        class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
        :class="selectedStatus === option.value
          ? 'bg-practice-accent text-white'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
      >
        {{ option.label }} ({{ getStatusCount(option.value) }})
      </button>
    </div>

    <!-- 单词列表 -->
    <div v-if="filteredWords.length > 0">
      <div
        v-for="word in filteredWords"
        :key="word.id"
        class="mb-2"
      >
        <WordCard :word="word" @status-change="loadWords" />
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="text-center py-16">
      <p class="text-gray-400 text-lg mb-2">还没有单词</p>
      <p class="text-gray-400 text-sm">点击右上角「导入单词」开始学习</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getWords } from '../api/index.js'
import ImportDialog from '../components/ImportDialog.vue'
import WordCard from '../components/WordCard.vue'

const showImport = ref(false)
const importResult = ref(null)
const words = ref([])
const categories = ref([])
const selectedCategory = ref('全部')
const selectedStatus = ref('全部')
const statusOptions = [
  { value: '全部', label: '全部状态' },
  { value: 'mastered', label: '已掌握' },
  { value: 'unmastered', label: '未掌握' },
]

// 总单词数
const totalWords = computed(() => words.value.length)

const categoryFilteredWords = computed(() => {
  if (selectedCategory.value === '全部') return words.value
  return words.value.filter(w => w.category === selectedCategory.value)
})

function getStatusCount(status) {
  if (status === '全部') return categoryFilteredWords.value.length
  return categoryFilteredWords.value.filter(w => w.status === status).length
}

// 按分类和掌握状态筛选后的单词列表
const filteredWords = computed(() => {
  if (selectedStatus.value === '全部') return categoryFilteredWords.value
  return categoryFilteredWords.value.filter(w => w.status === selectedStatus.value)
})

// 加载单词数据
async function loadWords() {
  try {
    const { data } = await getWords()
    words.value = data.words
    categories.value = data.categories
  } catch (err) {
    console.error('加载单词失败:', err)
  }
}

// 导入成功回调
function onImported(result) {
  importResult.value = result
  showImport.value = false
  loadWords()
}

onMounted(loadWords)
</script>
