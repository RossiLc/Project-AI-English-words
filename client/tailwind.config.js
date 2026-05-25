/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js}',
  ],
  theme: {
    extend: {
      // 练习页暗色主题配色
      colors: {
        'practice-bg': '#000000',
        'practice-accent': '#9333EA',
        'practice-correct': '#22C55E',
        'practice-wrong': '#EF4444',
        'practice-gray': '#6B7280',
        'practice-border': '#374151',
      }
    },
  },
  plugins: [],
}
