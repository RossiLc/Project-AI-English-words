import { onMounted, onUnmounted } from 'vue'

/**
 * 键盘事件处理组合函数
 *
 * 捕获全局键盘事件用于练习页面的快捷键操作
 * - 字母键: 输入到当前空白
 * - Backspace: 删除最后一个字符
 * - Enter: 提交答案
 * - Space: 当空白填满时提交
 * - Ctrl+.: 播放发音
 * - Ctrl+M: 标记掌握
 * - Ctrl+N: 跳过/下一个
 * - Ctrl+;: 显示答案
 * - Escape: 返回主页
 */
export function useKeyboard(handlers) {
  function onKeydown(e) {
    const { onLetter, onBackspace, onEnter, onSpace, onPlayAudio, onMarkMastered, onNext, onReveal, onEscape } = handlers

    // Ctrl 组合键
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case '.':
          e.preventDefault()
          onPlayAudio?.()
          return
        case 'm':
        case 'M':
          e.preventDefault()
          onMarkMastered?.()
          return
        case 'n':
        case 'N':
          e.preventDefault()
          onNext?.()
          return
        case ';':
        case ':':
          e.preventDefault()
          onReveal?.()
          return
      }
      return
    }

    // Escape 键
    if (e.key === 'Escape') {
      onEscape?.()
      return
    }

    // Enter 键
    if (e.key === 'Enter') {
      e.preventDefault()
      onEnter?.()
      return
    }

    // 空格键
    if (e.key === ' ') {
      e.preventDefault()
      onSpace?.()
      return
    }

    // Backspace 键
    if (e.key === 'Backspace') {
      e.preventDefault()
      onBackspace?.()
      return
    }

    // 字母键（a-z，不含修饰键）
    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault()
      onLetter?.(e.key.toLowerCase())
      return
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))
}
