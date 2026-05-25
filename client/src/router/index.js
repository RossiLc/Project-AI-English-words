import { createRouter, createWebHistory } from 'vue-router'
import VocabularyView from '../views/VocabularyView.vue'
import ClozePracticeView from '../views/ClozePracticeView.vue'
import DictationView from '../views/DictationView.vue'

// 三个主页面路由
const routes = [
  {
    path: '/',
    redirect: '/vocabulary'
  },
  {
    path: '/vocabulary',
    name: 'Vocabulary',
    component: VocabularyView,
    meta: { title: '单词本' }
  },
  {
    path: '/practice',
    name: 'ClozePractice',
    component: ClozePracticeView,
    meta: { title: '填空练习' }
  },
  {
    path: '/dictation',
    name: 'Dictation',
    component: DictationView,
    meta: { title: '听力听写' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
