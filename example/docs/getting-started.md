# 快速开始

欢迎使用 VitePress 图片预览插件！这是一个专为 VitePress 设计的现代化图片预览解决方案，让你的文档和博客拥有专业的图片浏览体验。

## ✨ 插件特性

- 🖼️ **一键预览** - 点击任意图片即可全屏预览
- 🎨 **图片画廊** - 自动检测相邻图片，构建完整画廊
- ⌨️ **键盘导航** - 支持方向键、ESC 等快捷键操作
- 🔍 **缩放功能** - 鼠标滚轮、双击、手势缩放
- 📱 **移动友好** - 完美支持触摸手势和响应式设计
- ⚡ **高性能** - 基于 Vue 3 组合式 API，轻量高效
- 🎯 **高度可配置** - 丰富的配置选项，满足各种需求
- 📦 **开箱即用** - 零配置即可使用，同时支持深度定制

## 📦 安装

### 使用 npm
```bash
npm install vitepress-pic-preview
```

### 使用 pnpm
```bash
pnpm add vitepress-pic-preview
```

### 使用 yarn
```bash
yarn add vitepress-pic-preview
```

## ⚙️ 基础配置

### 1. 在 VitePress 配置文件中引入插件

在你的 `.vitepress/config.ts` 文件中添加插件配置：

```typescript
import { defineConfig } from 'vitepress'
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  // ... 其他配置
  
  vite: {
    plugins: [
      createPicPreview({
        // 基础配置
        navigation: true,    // 显示导航按钮
        download: true,      // 显示下载按钮
        keyboard: true,      // 启用键盘控制
        escClose: true,      // ESC 键关闭
        showInfo: true       // 显示图片信息
      })
    ]
  }
})
```

### 2. 引入样式（可选）

如果你需要自定义样式，可以在主题文件中引入：

```typescript
// .vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import 'vitepress-pic-preview/style.css'

export default DefaultTheme
```

## 🚀 第一个示例

配置完成后，你就可以在 Markdown 文件中正常使用图片了：

```markdown
# 我的文档

这是一张普通的图片：

![示例图片](./images/example.jpg)

## 图片画廊

当页面中有多张图片时，插件会自动构建画廊：

![图片 1](./images/gallery-1.jpg)
![图片 2](./images/gallery-2.jpg)
![图片 3](./images/gallery-3.jpg)
```

点击任意图片，就会打开预览窗口，你可以：

- 🖱️ **点击左右箭头** 或 **按方向键** 切换图片
- 🔍 **滚动鼠标滚轮** 或 **双击** 缩放图片
- 📱 **使用手势** 在移动设备上缩放和拖拽
- 💾 **点击下载按钮** 保存图片
- ❌ **按 ESC 键** 或 **点击关闭按钮** 退出预览

## 🎯 进阶配置

### 自定义外观

```typescript
createPicPreview({
  // 外观配置
  background: 'rgba(0, 0, 0, 0.9)',  // 背景颜色
  zIndex: 9999,                       // 层级
  borderRadius: '8px',                // 圆角
  
  // 动画配置
  animation: {
    duration: 300,                    // 动画时长
    easing: 'ease-out'               // 缓动函数
  }
})
```

### 选择器配置

```typescript
createPicPreview({
  // 只对特定图片生效
  selector: '.preview-image',
  
  // 排除某些图片
  exclude: '.no-preview'
})
```

### 事件监听

```typescript
createPicPreview({
  // 事件回调
  onOpen: (image, index) => {
    console.log('图片预览打开', image, index)
  },
  onClose: () => {
    console.log('图片预览关闭')
  },
  onChange: (image, index) => {
    console.log('切换到图片', image, index)
  }
})
```

## ❓ 常见问题

### Q: 为什么图片点击没有反应？

A: 请检查以下几点：
1. 确保插件已正确安装和配置
2. 检查图片路径是否正确
3. 确认图片元素没有被 CSS 阻止点击事件

### Q: 如何禁用某些图片的预览功能？

A: 有两种方法：
1. 使用 `exclude` 配置排除特定 CSS 类
2. 给图片添加 `data-no-preview` 属性

```markdown
![不预览的图片](./image.jpg){data-no-preview}
```

### Q: 移动端体验不佳怎么办？

A: 插件已经针对移动端进行了优化，如果遇到问题：
1. 确保使用最新版本
2. 检查是否有其他 CSS 样式冲突
3. 可以通过配置调整触摸灵敏度

### Q: 如何自定义样式？

A: 插件提供了 CSS 变量和类名，你可以通过以下方式自定义：

```css
:root {
  --pic-preview-bg: rgba(0, 0, 0, 0.9);
  --pic-preview-border-radius: 8px;
}

.pic-preview-overlay {
  /* 自定义遮罩样式 */
}
```

## 📚 下一步

现在你已经成功配置了基础的图片预览功能！接下来你可以：

- 📖 查看 [基础用法](/basic) 了解更多使用技巧
- ⚙️ 阅读 [配置选项](/options) 深度定制插件
- 🎯 学习 [高级配置](/advanced) 实现复杂需求
- 📋 参考 [API 文档](/api) 了解完整接口
- 🎪 查看 [事件处理](/events) 实现自定义逻辑

如果遇到问题，欢迎在 [GitHub](https://github.com/your-username/vitepress-pic-preview) 上提交 Issue 或参与讨论！

---

🎉 **恭喜！** 你已经成功为你的 VitePress 站点添加了专业的图片预览功能。现在就去试试点击页面中的图片吧！