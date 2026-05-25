<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航栏 -->
    <NavBar v-if="showNav" />
    <!-- 页面内容区域 -->
    <router-view />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'

const route = useRoute()

// 练习页面不显示导航栏（全屏沉浸式）
const showNav = computed(() => {
  return !route.path.includes('/practice')
})
</script>
