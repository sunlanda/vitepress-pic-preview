# VitePress 图片预览插件

一个专业的 VitePress 图片预览插件，提供优雅的图片浏览体验。

## ✨ 特性

- 🖼️ **图片预览** - 点击图片即可弹窗预览
- 🎯 **自动画廊** - 自动构建页面图片画廊
- ⌨️ **键盘导航** - 支持方向键和ESC键操作
- 📱 **触摸手势** - 支持移动端滑动和缩放
- 🔍 **缩放功能** - 支持鼠标滚轮和双击缩放
- 📥 **下载功能** - 一键下载当前图片
- 🎨 **自定义样式** - 丰富的配置选项
- 📦 **TypeScript** - 完整的类型定义支持

## 🚀 快速开始

### 安装

```bash
npm install vitepress-pic-preview
# 或
pnpm add vitepress-pic-preview
# 或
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
        navigation: true,
        download: true,
        keyboard: true
      })
    ]
  }
})
```

### 基础使用

在你的 Markdown 文件中正常使用图片：

```markdown
![示例图片](./images/example.jpg)
```

插件会自动为页面中的所有图片添加预览功能。

## 📖 示例

### 单张图片预览

点击下面的图片试试：

![Vue.js Logo](https://vuejs.org/images/logo.png)

### 多图片画廊

当页面有多张图片时，会自动构建画廊，支持前后切换：

![React Logo](https://reactjs.org/logo-og.png)

![Angular Logo](https://angular.io/assets/images/logos/angular/angular.png)

![Svelte Logo](https://svelte.dev/svelte-logo-horizontal.svg)

### 不同尺寸的图片

插件会自动适配不同尺寸的图片：

![小图片](https://via.placeholder.com/200x150/4f46e5/ffffff?text=Small)

![大图片](https://via.placeholder.com/1200x800/06b6d4/ffffff?text=Large+Image)

## 🎮 操作指南

### 键盘操作

- `←` / `→` - 切换上一张/下一张图片
- `Esc` - 关闭预览
- `+` / `-` - 放大/缩小图片

### 鼠标操作

- **单击图片** - 打开预览
- **双击图片** - 缩放图片
- **滚轮** - 缩放图片
- **拖拽** - 移动图片位置
- **点击遮罩** - 关闭预览

### 触摸操作

- **单击** - 打开预览
- **双击** - 缩放图片
- **双指缩放** - 缩放图片
- **单指拖拽** - 移动图片
- **左右滑动** - 切换图片

## 🔧 配置选项

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `navigation` | `boolean` | `true` | 是否显示导航按钮 |
| `download` | `boolean` | `true` | 是否显示下载按钮 |
| `keyboard` | `boolean` | `true` | 是否启用键盘导航 |
| `escClose` | `boolean` | `true` | 是否允许ESC键关闭 |
| `showInfo` | `boolean` | `true` | 是否显示图片信息 |
| `background` | `string` | `'rgba(0, 0, 0, 0.8)'` | 遮罩背景色 |
| `zIndex` | `number` | `9999` | 预览层级 |

## 📚 更多文档

- [基础用法](/basic) - 详细的使用说明
- [高级配置](/advanced) - 高级配置和自定义
- [API 文档](/api) - 完整的 API 参考

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License