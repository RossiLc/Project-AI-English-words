<template>
  <nav class="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-8">
    <router-link
      v-for="item in navItems"
      :key="item.path"
      :to="item.path"
      class="text-sm font-medium transition-colors"
      :class="isActive(item.path) ? 'text-practice-accent border-b-2 border-practice-accent pb-1' : 'text-gray-600 hover:text-gray-900'"
    >
      {{ item.label }}
    </router-link>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

// 导航菜单项
const navItems = [
  { path: '/vocabulary', label: '单词本' },
  { path: '/practice', label: '填空练习' },
  { path: '/dictation', label: '听力听写' },
]

// 判断当前激活的导航项
function isActive(path) {
  return route.path === path
}
</script>
