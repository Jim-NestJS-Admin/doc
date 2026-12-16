import { onContentUpdated, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './style.css'

function prepareScreenshot(image: HTMLImageElement) {
  const link = image.closest('a')
  // 插件会响应容器内所有图片的点击。教程入口图仍由外层链接负责跳转。
  if (link && link.href !== image.src) {
    image.style.pointerEvents = 'none'
    return
  }
  image.dataset.preview = ''
  if (link) {
    // 保留原图链接，支持无脚本浏览和在新标签页打开。
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        event.stopPropagation()
        return
      }
      event.preventDefault()
      if (event.target === link) image.click()
    }
  } else {
    image.tabIndex = 0
    image.setAttribute('role', 'button')
    image.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        image.click()
      }
    }
  }
}

export default {
  extends: DefaultTheme,
  setup() {
    onContentUpdated(() => {
      document.querySelectorAll<HTMLImageElement>('.vp-doc img').forEach(prepareScreenshot)
    })
  }
} satisfies Theme
