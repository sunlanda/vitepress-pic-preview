# VitePress 图片预览插件

<div align="center">

![VitePress Pic Preview](https://via.placeholder.com/600x200/4f46e5/ffffff?text=VitePress+Pic+Preview)

一个专业的 VitePress 图片预览插件，提供优雅的图片浏览体验。

[![NPM Version](https://img.shields.io/npm/v/vitepress-pic-preview.svg)](https://www.npmjs.com/package/vitepress-pic-preview)
[![NPM Downloads](https://img.shields.io/npm/dm/vitepress-pic-preview.svg)](https://www.npmjs.com/package/vitepress-pic-preview)
[![License](https://img.shields.io/npm/l/vitepress-pic-preview.svg)](https://github.com/your-username/vitepress-pic-preview/blob/main/LICENSE)
[![Build Status](https://github.com/your-username/vitepress-pic-preview/workflows/CI/badge.svg)](https://github.com/your-username/vitepress-pic-preview/actions)
[![Coverage](https://codecov.io/gh/your-username/vitepress-pic-preview/branch/main/graph/badge.svg)](https://codecov.io/gh/your-username/vitepress-pic-preview)

[English](./README.en.md) | 简体中文

</div>

## ✨ 特性

- 🖼️ **图片预览** - 点击图片即可弹窗预览，支持全屏查看
- 🎯 **自动画廊** - 自动构建页面图片画廊，无需额外配置
- ⌨️ **键盘导航** - 支持方向键切换和 ESC 键关闭
- 📱 **触摸手势** - 完美支持移动端滑动、缩放等手势操作
- 🔍 **缩放功能** - 支持鼠标滚轮、双击、双指缩放
- 📥 **下载功能** - 一键下载当前预览的图片
- 🎨 **自定义样式** - 丰富的配置选项，支持主题定制
- 📦 **TypeScript** - 完整的类型定义，开发体验更佳
- 🚀 **高性能** - 图片预加载、懒加载、内存优化
- 📱 **响应式设计** - 完美适配桌面端、平板和移动设备

## 🚀 快速开始

### 安装

```bash
# 使用 npm
npm install vitepress-pic-preview

# 使用 pnpm
pnpm add vitepress-pic-preview

# 使用 yarn
yarn add vitepress-pic-preview
```

### 配置

在你的 VitePress 配置文件中添加插件：

```ts
// .vitepress/config.ts
import { defineConfig } from 'vitepress'
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  // ... 其他配置
  vite: {
    plugins: [
      createPicPreview({
        // 插件配置选项
        navigation: true,    // 显示导航按钮
        download: true,      // 显示下载按钮
        keyboard: true,      // 启用键盘导航
        escClose: true,      // ESC 键关闭
        showInfo: true,      // 显示图片信息
        background: 'rgba(0, 0, 0, 0.8)', // 遮罩背景
        zIndex: 9999         // 层级
      })
    ]
  }
})
```

### 基础使用

在你的 Markdown 文件中正常使用图片，插件会自动为所有图片添加预览功能：

```markdown
![示例图片](./images/example.jpg)

![另一张图片](./images/another.png)
```

就是这么简单！🎉

## 📖 详细文档

### 配置选项

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `navigation` | `boolean` | `true` | 是否显示导航按钮（上一张/下一张） |
| `download` | `boolean` | `true` | 是否显示下载按钮 |
| `keyboard` | `boolean` | `true` | 是否启用键盘导航（方向键、ESC） |
| `escClose` | `boolean` | `true` | 是否允许 ESC 键关闭预览 |
| `showInfo` | `boolean` | `true` | 是否显示图片信息（标题、位置） |
| `background` | `string` | `'rgba(0, 0, 0, 0.8)'` | 遮罩层背景色 |
| `zIndex` | `number` | `9999` | 预览层的 z-index 值 |
| `minZoom` | `number` | `0.1` | 最小缩放比例 |
| `maxZoom` | `number` | `5` | 最大缩放比例 |
| `zoomStep` | `number` | `0.2` | 缩放步长 |
| `animationDuration` | `number` | `300` | 动画持续时间（毫秒） |
| `selector` | `string` | `'img'` | 图片选择器 |
| `excludeSelector` | `string` | `undefined` | 排除的图片选择器 |

### 高级配置

```ts
createPicPreview({
  // 自定义图片过滤
  selector: 'img:not(.avatar):not(.icon)',
  
  // 排除特定图片
  excludeSelector: '.no-preview, .thumbnail',
  
  // 自定义样式
  background: 'linear-gradient(45deg, rgba(0,0,0,0.8), rgba(0,0,0,0.9))',
  
  // 精细缩放控制
  minZoom: 0.05,
  maxZoom: 10,
  zoomStep: 0.1,
  
  // 事件回调
  onOpen: (image, index) => {
    console.log('预览打开:', image, index)
  },
  
  onClose: () => {
    console.log('预览关闭')
  },
  
  onChange: (image, index) => {
    console.log('图片切换:', image, index)
  }
})
```

## 🎮 操作指南

### 键盘操作

- `←` / `→` - 切换上一张/下一张图片
- `Esc` - 关闭预览
- `+` / `-` - 放大/缩小图片（如果启用缩放控件）

### 鼠标操作

- **单击图片** - 打开预览
- **双击图片** - 缩放图片
- **滚轮** - 缩放图片
- **拖拽** - 移动图片位置
- **点击遮罩** - 关闭预览

### 触摸操作（移动端）

- **单击** - 打开预览
- **双击** - 缩放图片
- **双指缩放** - 缩放图片
- **单指拖拽** - 移动图片
- **左右滑动** - 切换图片

## 🎨 自定义样式

插件提供了 CSS 变量用于自定义样式：

```css
:root {
  /* 遮罩层 */
  --pic-preview-bg: rgba(0, 0, 0, 0.8);
  --pic-preview-z-index: 9999;
  
  /* 工具栏 */
  --pic-preview-toolbar-bg: rgba(0, 0, 0, 0.5);
  --pic-preview-toolbar-color: #fff;
  
  /* 导航按钮 */
  --pic-preview-nav-bg: rgba(0, 0, 0, 0.3);
  --pic-preview-nav-color: #fff;
  
  /* 动画时长 */
  --pic-preview-transition: 0.3s ease;
}
```

### 亮色主题示例

```css
.pic-preview-light {
  --pic-preview-bg: rgba(255, 255, 255, 0.95);
  --pic-preview-toolbar-bg: rgba(255, 255, 255, 0.9);
  --pic-preview-toolbar-color: #333;
  --pic-preview-nav-bg: rgba(255, 255, 255, 0.8);
  --pic-preview-nav-color: #333;
}
```

## 🔧 编程 API

### 运行时创建画廊

```ts
import { createGallery } from 'vitepress-pic-preview'

// 为特定容器创建画廊
const gallery = createGallery('.custom-gallery', {
  navigation: true,
  download: false
})

// 打开画廊
gallery.open(0) // 打开第一张图片

// 控制画廊
gallery.next()    // 下一张
gallery.prev()    // 上一张
gallery.close()   // 关闭
gallery.destroy() // 销毁
```

### 全局配置

```ts
import { setGlobalOptions } from 'vitepress-pic-preview'

// 动态更新全局配置
setGlobalOptions({
  background: 'rgba(255, 255, 255, 0.9)',
  keyboard: false
})
```

### 事件监听

```ts
// 监听画廊事件
gallery.on('open', (image, index) => {
  console.log('画廊打开:', image, index)
})

gallery.on('change', (image, index) => {
  console.log('图片切换:', image, index)
})

// 全局事件监听
document.addEventListener('pic-preview:open', (event) => {
  console.log('全局画廊打开:', event.detail)
})
```

## 📱 兼容性

### 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### 框架版本

- VitePress 1.0+
- Vue 3.0+
- Node.js 16+

## 🛠️ 开发

### 克隆项目

```bash
git clone https://github.com/your-username/vitepress-pic-preview.git
cd vitepress-pic-preview
```

### 安装依赖

```bash
pnpm install
```

### 开发命令

```bash
# 开发模式
pnpm dev

# 构建
pnpm build

# 测试
pnpm test

# 代码检查
pnpm lint

# 格式化代码
pnpm format

# 类型检查
pnpm type-check
```

### 运行示例

```bash
# 进入示例目录
cd example

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

## 📦 构建和发布

### 构建项目

```bash
pnpm build
```

### 发布到 NPM

```bash
# 发布补丁版本
pnpm release

# 发布次要版本
pnpm release minor

# 发布主要版本
pnpm release major
```

## 🤝 贡献

我们欢迎所有形式的贡献！

### 贡献指南

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

### 开发规范

- 使用 TypeScript 编写代码
- 遵循 ESLint 和 Prettier 规范
- 为新功能添加测试
- 更新相关文档

## 📄 许可证

本项目基于 [MIT](./LICENSE) 许可证开源。

## 🙏 致谢

- [VitePress](https://vitepress.dev/) - 优秀的静态站点生成器
- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vite](https://vitejs.dev/) - 下一代前端构建工具

## 📞 支持

如果你觉得这个项目有用，请给它一个 ⭐️！

- 🐛 [报告 Bug](https://github.com/your-username/vitepress-pic-preview/issues)
- 💡 [功能建议](https://github.com/your-username/vitepress-pic-preview/issues)
- 📖 [查看文档](https://vitepress-pic-preview.example.com)
- 💬 [讨论交流](https://github.com/your-username/vitepress-pic-preview/discussions)

---

<div align="center">

Made with ❤️ by [Your Name](https://github.com/your-username)

</div>