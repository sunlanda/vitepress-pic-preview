import { defineConfig } from 'vitepress'
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  title: 'VitePress 图片预览插件',
  description: '一个专业的 VitePress 图片预览插件示例',
  
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '基础用法', link: '/basic' },
      { text: '高级配置', link: '/advanced' },
      { text: 'API 文档', link: '/api' }
    ],
    
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/getting-started' },
          { text: '基础用法', link: '/basic' },
          { text: '高级配置', link: '/advanced' }
        ]
      },
      {
        text: '参考',
        items: [
          { text: 'API 文档', link: '/api' },
          { text: '配置选项', link: '/options' },
          { text: '事件处理', link: '/events' }
        ]
      }
    ],
    
    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-username/vitepress-pic-preview' }
    ]
  },
  
  // 配置插件
  vite: {
    plugins: [
      createPicPreview({
        // 全局配置
        navigation: true,
        download: true,
        keyboard: true,
        escClose: true,
        showInfo: true,
        background: 'rgba(0, 0, 0, 0.8)',
        zIndex: 9999
      })
    ]
  }
})