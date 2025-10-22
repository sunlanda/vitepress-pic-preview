#!/usr/bin/env node

import { build } from 'vite'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

/**
 * 构建脚本
 * 用于构建插件的生产版本
 */
async function buildPlugin() {
  console.log('🚀 开始构建 VitePress 图片预览插件...')
  
  try {
    // 构建库文件
    await build({
      configFile: resolve(__dirname, '../vite.config.ts'),
      mode: 'production'
    })
    
    console.log('✅ 插件构建完成!')
    console.log('📦 输出目录: dist/')
    console.log('📄 文件列表:')
    console.log('  - index.js (ESM)')
    console.log('  - index.cjs (CommonJS)')
    console.log('  - index.d.ts (TypeScript 声明)')
    console.log('  - style.css (样式文件)')
    
  } catch (error) {
    console.error('❌ 构建失败:', error)
    process.exit(1)
  }
}

// 执行构建
buildPlugin()