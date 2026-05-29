<template>
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
    <div class="w-full max-w-4xl max-h-[86vh] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden">
      <div class="px-5 py-4 border-b border-gray-200 flex items-start justify-between gap-4">
        <div>
          <h2 class="text-lg font-bold text-gray-800">选择练习单词</h2>
          <p class="text-sm text-gray-500 mt-1">每次最多选择 20 个，建议保持短时专注练习。</p>
        </div>
        <button
          @click="$emit('close')"
          class="text-gray-400 hover:text-gray-700 text-xl leading-none"
          title="关闭"
        >
          ×
        </button>
      </div>

      <div class="p-4 border-b border-gray-100 space-y-3">
        <input
          v-model.trim="searchText"
          type="text"
          placeholder="搜索英文单词或中文释义"
          class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-practice-accent/30 focus:border-practice-accent"
        />

        <div class="flex flex-wrap gap-2">
          <button
            @click="selectedCategory = '全部'"
            class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
            :class="selectedCategory === '全部' ? 'bg-practice-accent text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
          >
            全部分类
          </button>
          <button
            v-for="cat in categories"
            :key="cat.name"
            @click="selectedCategory = cat.name"
            class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
            :class="selectedCategory === cat.name ? 'bg-practice-accent text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
          >
            {{ cat.name }} ({{ cat.count }})
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="status in statusFilters"
              :key="status.value"
              @click="selectedStatus = status.value"
              class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
              :class="selectedStatus === status.value ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            >
              {{ status.label }} ({{ statusCount(status.value) }})
            </button>
          </div>

          <div class="flex items-center gap-2 text-xs">
            <button
              @click="selectFirstVisible"
              class="px-3 py-1 rounded border border-gray-200 text-gray-600 hover:border-practice-accent hover:text-practice-accent transition-colors"
            >
              选择当前前 20 个
            </button>
            <button
              @click="clearSelection"
              class="px-3 py-1 rounded border border-gray-200 text-gray-600 hover:border-gray-400 transition-colors"
            >
              清空选择
            </button>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-4 bg-gray-50">
        <div v-if="isLoading" class="text-center py-12 text-gray-400">正在加载单词...</div>
        <div v-else-if="filteredWords.length === 0" class="text-center py-12 text-gray-400">没有匹配的单词</div>
        <div v-else class="space-y-2">
          <label
            v-for="word in filteredWords"
            :key="word.id"
            class="flex items-start gap-3 bg-white border border-gray-200 rounded-lg p-3 transition-colors"
            :class="isSelected(word.id) ? 'border-practice-accent bg-practice-accent/5' : 'hover:border-gray-300'"
          >
            <input
              type="checkbox"
              class="mt-1 w-4 h-4 accent-practice-accent"
              :checked="isSelected(word.id)"
              :disabled="!isSelected(word.id) && selectedCount >= maxSelection"
              @change="toggleWord(word.id)"
            />
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-gray-800">{{ word.word }}</span>
                <span v-if="word.phonetic" class="text-xs text-gray-400">{{ word.phonetic }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full" :class="statusClass(word.status)">
                  {{ statusLabel(word.status) }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mt-1">{{ word.meaning }}</p>
              <p class="text-xs text-gray-400 mt-1">
                分类: {{ word.category }}
                <span class="ml-2">练习 {{ word.practice_count }} 次</span>
                <span class="ml-2">错误 {{ word.error_count }} 次</span>
              </p>
            </div>
          </label>
        </div>
      </div>

      <div class="px-5 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
        <p class="text-sm" :class="selectedCount >= maxSelection ? 'text-practice-accent font-medium' : 'text-gray-500'">
          已选择 {{ selectedCount }}/{{ maxSelection }}
        </p>
        <div class="flex items-center gap-2">
          <button
            @click="$emit('close')"
            class="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
          >
            取消
          </button>
          <button
            @click="confirmSelection"
            :disabled="selectedCount === 0"
            class="px-5 py-2 rounded-lg bg-practice-accent text-white hover:opacity-90 transition-opacity text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            开始练习
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getWords } from '../api/index.js'

const emit = defineEmits(['confirm', 'close'])

const maxSelection = 20
const isLoading = ref(false)
const words = ref([])
const categories = ref([])
const selectedIds = ref(new Set())
const selectedCategory = ref('全部')
const selectedStatus = ref('all')
const searchText = ref('')

const statusFilters = [
  { value: 'all', label: '全部状态' },
  { value: 'unmastered', label: '未掌握' },
  { value: 'difficult', label: '易错' },
  { value: 'mastered', label: '已掌握' },
]

const selectedCount = computed(() => selectedIds.value.size)

const filteredWords = computed(() => {
  const query = searchText.value.toLowerCase()
  return words.value.filter(word => {
    const matchesCategory = selectedCategory.value === '全部' || word.category === selectedCategory.value
    const matchesStatus = selectedStatus.value === 'all' || word.status === selectedStatus.value
    const matchesSearch = !query
      || word.word.toLowerCase().includes(query)
      || word.meaning.toLowerCase().includes(query)
    return matchesCategory && matchesStatus && matchesSearch
  })
})

function statusCount(status) {
  if (status === 'all') return words.value.length
  return words.value.filter(word => word.status === status).length
}

function isSelected(id) {
  return selectedIds.value.has(id)
}

function toggleWord(id) {
  const next = new Set(selectedIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else if (next.size < maxSelection) {
    next.add(id)
  }
  selectedIds.value = next
}

function selectFirstVisible() {
  const next = new Set()
  filteredWords.value.slice(0, maxSelection).forEach(word => next.add(word.id))
  selectedIds.value = next
}

function clearSelection() {
  selectedIds.value = new Set()
}

function confirmSelection() {
  if (selectedCount.value === 0) return
  emit('confirm', [...selectedIds.value])
}

function statusLabel(status) {
  const map = { unmastered: '未掌握', mastered: '已掌握', difficult: '易错' }
  return map[status] || '未掌握'
}

function statusClass(status) {
  const map = {
    unmastered: 'bg-gray-100 text-gray-600',
    mastered: 'bg-green-100 text-green-700',
    difficult: 'bg-red-100 text-red-700',
  }
  return map[status] || map.unmastered
}

async function loadWords() {
  isLoading.value = true
  try {
    const { data } = await getWords()
    words.value = data.words || []
    categories.value = data.categories || []
  } catch (err) {
    console.error('加载单词失败:', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(loadWords)
</script>
