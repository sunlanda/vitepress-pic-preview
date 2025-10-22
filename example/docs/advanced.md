# 高级配置

本页面介绍 VitePress 图片预览插件的高级配置和自定义选项。

## 全局配置

### 基础配置

```ts
// .vitepress/config.ts
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  vite: {
    plugins: [
      createPicPreview({
        // 基础功能开关
        navigation: true,      // 显示导航按钮
        download: true,        // 显示下载按钮
        keyboard: true,        // 启用键盘导航
        escClose: true,        // ESC键关闭
        showInfo: true,        // 显示图片信息
        
        // 外观配置
        background: 'rgba(0, 0, 0, 0.8)',  // 遮罩背景
        zIndex: 9999,          // 层级
        
        // 缩放配置
        minZoom: 0.1,          // 最小缩放比例
        maxZoom: 5,            // 最大缩放比例
        zoomStep: 0.2,         // 缩放步长
        
        // 动画配置
        animationDuration: 300, // 动画持续时间
        
        // 选择器配置
        selector: 'img',       // 图片选择器
        excludeSelector: '.no-preview' // 排除选择器
      })
    ]
  }
})
```

### 高级配置示例

```ts
createPicPreview({
  // 自定义图片过滤
  selector: 'img:not(.avatar):not(.icon)',
  
  // 排除特定图片
  excludeSelector: '.no-preview, .thumbnail',
  
  // 自定义样式
  background: 'linear-gradient(45deg, rgba(0,0,0,0.8), rgba(0,0,0,0.9))',
  
  // 高层级确保显示在最前
  zIndex: 99999,
  
  // 精细缩放控制
  minZoom: 0.05,
  maxZoom: 10,
  zoomStep: 0.1,
  
  // 快速动画
  animationDuration: 200,
  
  // 移动端优化
  touchSensitivity: 0.8,
  swipeThreshold: 50
})
```

## 运行时配置

### 动态创建画廊

```ts
import { createGallery } from 'vitepress-pic-preview'

// 为特定容器创建画廊
const gallery = createGallery('.custom-gallery', {
  navigation: true,
  download: false,
  showInfo: true
})

// 打开画廊
gallery.open(0) // 打开第一张图片

// 切换图片
gallery.next()
gallery.prev()

// 关闭画廊
gallery.close()

// 销毁画廊
gallery.destroy()
```

### 全局选项设置

```ts
import { setGlobalOptions } from 'vitepress-pic-preview'

// 动态更新全局配置
setGlobalOptions({
  background: 'rgba(255, 255, 255, 0.9)', // 白色主题
  keyboard: false, // 禁用键盘
  download: false  // 禁用下载
})
```

## 自定义样式

### CSS 变量

插件提供了 CSS 变量用于自定义样式：

```css
:root {
  /* 遮罩层 */
  --pic-preview-bg: rgba(0, 0, 0, 0.8);
  --pic-preview-z-index: 9999;
  
  /* 工具栏 */
  --pic-preview-toolbar-bg: rgba(0, 0, 0, 0.5);
  --pic-preview-toolbar-color: #fff;
  --pic-preview-toolbar-hover: rgba(255, 255, 255, 0.1);
  
  /* 导航按钮 */
  --pic-preview-nav-bg: rgba(0, 0, 0, 0.3);
  --pic-preview-nav-color: #fff;
  --pic-preview-nav-hover: rgba(0, 0, 0, 0.5);
  
  /* 缩放控件 */
  --pic-preview-zoom-bg: rgba(0, 0, 0, 0.6);
  --pic-preview-zoom-color: #fff;
  
  /* 信息显示 */
  --pic-preview-info-bg: rgba(0, 0, 0, 0.6);
  --pic-preview-info-color: #fff;
  
  /* 加载状态 */
  --pic-preview-loading-color: #fff;
  
  /* 动画时长 */
  --pic-preview-transition: 0.3s ease;
}
```

### 自定义主题

#### 亮色主题

```css
/* 亮色主题 */
.pic-preview-light {
  --pic-preview-bg: rgba(255, 255, 255, 0.95);
  --pic-preview-toolbar-bg: rgba(255, 255, 255, 0.9);
  --pic-preview-toolbar-color: #333;
  --pic-preview-nav-bg: rgba(255, 255, 255, 0.8);
  --pic-preview-nav-color: #333;
  --pic-preview-zoom-bg: rgba(255, 255, 255, 0.9);
  --pic-preview-zoom-color: #333;
  --pic-preview-info-bg: rgba(255, 255, 255, 0.9);
  --pic-preview-info-color: #333;
  --pic-preview-loading-color: #333;
}
```

#### 彩色主题

```css
/* 彩色主题 */
.pic-preview-colorful {
  --pic-preview-bg: linear-gradient(45deg, 
    rgba(139, 92, 246, 0.8), 
    rgba(59, 130, 246, 0.8));
  --pic-preview-toolbar-bg: rgba(139, 92, 246, 0.9);
  --pic-preview-nav-bg: rgba(59, 130, 246, 0.8);
  --pic-preview-zoom-bg: rgba(139, 92, 246, 0.9);
  --pic-preview-info-bg: rgba(59, 130, 246, 0.9);
}
```

### 响应式自定义

```css
/* 移动端适配 */
@media (max-width: 768px) {
  .pic-preview-overlay {
    --pic-preview-toolbar-bg: rgba(0, 0, 0, 0.8);
  }
  
  .pic-preview-toolbar {
    padding: 1rem;
  }
  
  .pic-preview-nav-button {
    width: 60px;
    height: 60px;
  }
}

/* 小屏幕优化 */
@media (max-width: 480px) {
  .pic-preview-info {
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
  }
  
  .pic-preview-zoom-controls {
    bottom: 80px;
  }
}
```

## 事件处理

### 监听预览事件

```ts
import { createGallery } from 'vitepress-pic-preview'

const gallery = createGallery('.gallery', {
  // 事件回调
  onOpen: (image, index) => {
    console.log('预览打开:', image, index)
  },
  
  onClose: () => {
    console.log('预览关闭')
  },
  
  onChange: (image, index) => {
    console.log('图片切换:', image, index)
  },
  
  onZoom: (scale) => {
    console.log('缩放变化:', scale)
  },
  
  onDownload: (image) => {
    console.log('下载图片:', image)
    // 自定义下载逻辑
    return false // 阻止默认下载
  },
  
  onError: (error) => {
    console.error('预览错误:', error)
  }
})
```

### 全局事件监听

```ts
// 监听所有画廊事件
document.addEventListener('pic-preview:open', (event) => {
  console.log('画廊打开:', event.detail)
})

document.addEventListener('pic-preview:close', (event) => {
  console.log('画廊关闭:', event.detail)
})

document.addEventListener('pic-preview:change', (event) => {
  console.log('图片切换:', event.detail)
})
```

## 插件扩展

### 自定义图片处理

```ts
import { createGallery } from 'vitepress-pic-preview'

const gallery = createGallery('.gallery', {
  // 自定义图片数据处理
  imageProcessor: (img) => {
    return {
      src: img.dataset.fullsize || img.src, // 使用高清图
      alt: img.alt,
      title: img.title,
      element: img,
      // 自定义属性
      category: img.dataset.category,
      tags: img.dataset.tags?.split(',') || []
    }
  },
  
  // 自定义图片过滤
  imageFilter: (img) => {
    // 只处理特定类别的图片
    return img.dataset.category === 'gallery'
  }
})
```

### 集成第三方服务

```ts
// 集成图片统计服务
createGallery('.gallery', {
  onOpen: (image, index) => {
    // 发送统计数据
    analytics.track('image_preview_open', {
      image_src: image.src,
      image_index: index
    })
  },
  
  onDownload: (image) => {
    // 记录下载事件
    analytics.track('image_download', {
      image_src: image.src
    })
  }
})
```

## 性能优化

### 图片预加载配置

```ts
createPicPreview({
  // 预加载策略
  preloadStrategy: 'adjacent', // 'none' | 'adjacent' | 'all'
  preloadCount: 2,             // 预加载数量
  
  // 懒加载配置
  lazyLoad: true,              // 启用懒加载
  lazyLoadThreshold: 200,      // 懒加载阈值
  
  // 缓存配置
  enableCache: true,           // 启用缓存
  cacheSize: 50               // 缓存大小
})
```

### 内存管理

```ts
// 手动清理资源
import { destroyAll } from 'vitepress-pic-preview'

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  destroyAll()
})

// 路由切换时清理
router.beforeEach(() => {
  destroyAll()
})
```

## 调试和开发

### 开启调试模式

```ts
createPicPreview({
  debug: true, // 开启调试模式
  
  // 调试回调
  onDebug: (type, data) => {
    console.log(`[PicPreview Debug] ${type}:`, data)
  }
})
```

### 性能监控

```ts
createPicPreview({
  // 性能监控
  performance: true,
  
  // 性能回调
  onPerformance: (metrics) => {
    console.log('性能指标:', metrics)
  }
})
```

## 最佳实践

### 1. 图片优化
- 使用适当的图片格式和尺寸
- 提供多种分辨率的图片
- 使用 WebP 等现代格式

### 2. 用户体验
- 提供加载状态指示
- 合理设置缩放范围
- 优化移动端体验

### 3. 性能考虑
- 启用图片预加载
- 合理配置缓存
- 及时清理资源

### 4. 可访问性
- 提供键盘导航
- 添加适当的 ARIA 标签
- 支持屏幕阅读器

## 故障排除

### 常见问题解决

1. **图片不显示**
   - 检查图片路径
   - 验证 CORS 设置
   - 确认图片格式支持

2. **样式冲突**
   - 使用更具体的选择器
   - 调整 z-index 值
   - 检查 CSS 优先级

3. **性能问题**
   - 减少预加载数量
   - 优化图片大小
   - 启用懒加载

4. **移动端问题**
   - 检查触摸事件冲突
   - 调整手势灵敏度
   - 验证视口设置