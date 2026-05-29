import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 20003,
    // 开发环境代理API请求到后端
    proxy: {
      '/api': 'http://localhost:20004'
    }
  }
})
