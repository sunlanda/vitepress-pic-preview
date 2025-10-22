# 基础用法

本页面展示了 VitePress 图片预览插件的基础使用方法。

## 安装和配置

### 1. 安装插件

```bash
npm install vitepress-pic-preview
```

### 2. 配置 VitePress

在 `.vitepress/config.ts` 中添加插件：

```ts
import { defineConfig } from 'vitepress'
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  // ... 其他配置
  vite: {
    plugins: [
      createPicPreview()
    ]
  }
})
```

### 3. 在 Markdown 中使用

```markdown
![图片描述](./path/to/image.jpg)
```

## 基础示例

### 单张图片

点击下面的图片查看预览效果：

![Vue.js 生态系统](https://vuejs.org/images/ecosystem.png)

### 多张图片画廊

当页面包含多张图片时，插件会自动创建画廊，支持前后切换：

![图片 1](https://via.placeholder.com/600x400/3b82f6/ffffff?text=Image+1)

![图片 2](https://via.placeholder.com/600x400/10b981/ffffff?text=Image+2)

![图片 3](https://via.placeholder.com/600x400/f59e0b/ffffff?text=Image+3)

![图片 4](https://via.placeholder.com/600x400/ef4444/ffffff?text=Image+4)

### 不同格式的图片

插件支持常见的图片格式：

#### JPEG 图片
![JPEG 示例](https://via.placeholder.com/500x300/8b5cf6/ffffff?text=JPEG+Format)

#### PNG 图片
![PNG 示例](https://via.placeholder.com/500x300/06b6d4/ffffff?text=PNG+Format)

#### SVG 图片
![SVG 示例](https://via.placeholder.com/500x300/84cc16/ffffff?text=SVG+Format)

### 不同尺寸的图片

#### 小尺寸图片
![小图](https://via.placeholder.com/200x150/6366f1/ffffff?text=Small)

#### 中等尺寸图片
![中图](https://via.placeholder.com/400x300/8b5cf6/ffffff?text=Medium)

#### 大尺寸图片
![大图](https://via.placeholder.com/800x600/a855f7/ffffff?text=Large)

## 操作说明

### 打开预览
- 点击任意图片即可打开预览模态框

### 导航操作
- 使用左右箭头键或点击导航按钮切换图片
- 在移动设备上可以左右滑动切换

### 缩放操作
- 双击图片进行缩放
- 使用鼠标滚轮缩放
- 在移动设备上使用双指手势缩放
- 点击缩放控制按钮

### 下载图片
- 点击下载按钮保存当前图片

### 关闭预览
- 按 ESC 键关闭
- 点击遮罩区域关闭
- 点击关闭按钮

## 图片信息显示

预览时会显示当前图片的信息：

![带标题的图片](https://via.placeholder.com/600x400/f97316/ffffff?text=Image+with+Title)

信息包括：
- 图片标题（来自 alt 属性）
- 当前位置（如：1 / 5）

## 响应式设计

插件针对不同设备进行了优化：

### 桌面端
- 完整的工具栏和导航按钮
- 鼠标悬停效果
- 键盘快捷键支持

### 平板设备
- 适配触摸操作
- 优化的按钮大小
- 手势支持

### 移动设备
- 全屏预览体验
- 触摸友好的界面
- 滑动手势导航

## 性能优化

插件包含多项性能优化：

### 图片预加载
- 自动预加载相邻图片
- 提升切换体验

### 懒加载支持
- 兼容图片懒加载
- 按需加载图片资源

### 内存管理
- 自动清理不需要的图片
- 防止内存泄漏

## 兼容性

### 浏览器支持
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### VitePress 版本
- VitePress 1.0+
- Vue 3.0+

## 常见问题

### Q: 图片无法预览？
A: 请检查图片路径是否正确，确保图片可以正常加载。

### Q: 键盘导航不工作？
A: 确保在配置中启用了 `keyboard: true` 选项。

### Q: 移动端手势不响应？
A: 检查是否有其他脚本干扰了触摸事件。

### Q: 样式冲突？
A: 插件使用了独立的 CSS 类名，如有冲突可以通过自定义样式覆盖。

## 下一步

- 查看 [高级配置](/advanced) 了解更多自定义选项
- 阅读 [API 文档](/api) 了解编程接口
- 查看 [配置选项](/options) 了解所有可用配置