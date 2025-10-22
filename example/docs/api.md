# API 文档

本页面提供 VitePress 图片预览插件的完整 API 参考。

## 插件 API

### createPicPreview(options?)

创建 VitePress 插件实例。

```ts
import { createPicPreview } from 'vitepress-pic-preview'

const plugin = createPicPreview({
  navigation: true,
  download: true,
  keyboard: true
})
```

**参数:**
- `options` - 可选的配置对象

**返回值:**
- Vite 插件实例

## 核心 API

### createGallery(selector, options?)

为指定选择器创建图片画廊实例。

```ts
import { createGallery } from 'vitepress-pic-preview'

const gallery = createGallery('.my-gallery', {
  navigation: true,
  download: true
})
```

**参数:**
- `selector: string` - CSS 选择器
- `options?: PicPreviewOptions` - 配置选项

**返回值:**
- `GalleryInstance` - 画廊实例

### setGlobalOptions(options)

设置全局配置选项。

```ts
import { setGlobalOptions } from 'vitepress-pic-preview'

setGlobalOptions({
  background: 'rgba(0, 0, 0, 0.9)',
  zIndex: 10000
})
```

**参数:**
- `options: Partial<PicPreviewOptions>` - 配置选项

### destroyAll()

销毁所有画廊实例。

```ts
import { destroyAll } from 'vitepress-pic-preview'

destroyAll()
```

## 类型定义

### PicPreviewOptions

插件配置选项接口。

```ts
interface PicPreviewOptions {
  // 功能开关
  navigation?: boolean          // 显示导航按钮，默认: true
  download?: boolean           // 显示下载按钮，默认: true
  keyboard?: boolean           // 启用键盘导航，默认: true
  escClose?: boolean           // ESC键关闭，默认: true
  showInfo?: boolean           // 显示图片信息，默认: true
  
  // 外观配置
  background?: string          // 遮罩背景，默认: 'rgba(0, 0, 0, 0.8)'
  zIndex?: number             // 层级，默认: 9999
  
  // 缩放配置
  minZoom?: number            // 最小缩放，默认: 0.1
  maxZoom?: number            // 最大缩放，默认: 5
  zoomStep?: number           // 缩放步长，默认: 0.2
  
  // 动画配置
  animationDuration?: number   // 动画时长，默认: 300
  
  // 选择器配置
  selector?: string           // 图片选择器，默认: 'img'
  excludeSelector?: string    // 排除选择器
  
  // 事件回调
  onOpen?: (image: ImageItem, index: number) => void
  onClose?: () => void
  onChange?: (image: ImageItem, index: number) => void
  onZoom?: (scale: number) => void
  onDownload?: (image: ImageItem) => boolean | void
  onError?: (error: Error) => void
}
```

### ImageItem

图片数据接口。

```ts
interface ImageItem {
  src: string              // 图片地址
  alt?: string            // 替代文本
  title?: string          // 图片标题
  element: HTMLImageElement // DOM 元素
}
```

### GalleryInstance

画廊实例接口。

```ts
interface GalleryInstance {
  // 属性
  readonly images: ImageItem[]     // 图片列表
  readonly currentIndex: number    // 当前索引
  readonly isOpen: boolean        // 是否打开
  readonly options: PicPreviewOptions // 配置选项
  
  // 方法
  open(index?: number): void      // 打开画廊
  close(): void                   // 关闭画廊
  next(): void                    // 下一张
  prev(): void                    // 上一张
  goTo(index: number): void       // 跳转到指定图片
  zoomIn(): void                  // 放大
  zoomOut(): void                 // 缩小
  zoomReset(): void               // 重置缩放
  download(image?: ImageItem): void // 下载图片
  refresh(): void                 // 刷新图片列表
  destroy(): void                 // 销毁实例
  
  // 事件方法
  on(event: string, callback: Function): void    // 监听事件
  off(event: string, callback: Function): void   // 移除监听
  emit(event: string, ...args: any[]): void      // 触发事件
}
```

## 实例方法详解

### open(index?)

打开图片预览。

```ts
// 打开第一张图片
gallery.open()

// 打开指定索引的图片
gallery.open(2)
```

**参数:**
- `index?: number` - 图片索引，默认为 0

### close()

关闭图片预览。

```ts
gallery.close()
```

### next()

切换到下一张图片。

```ts
gallery.next()
```

### prev()

切换到上一张图片。

```ts
gallery.prev()
```

### goTo(index)

跳转到指定索引的图片。

```ts
gallery.goTo(3) // 跳转到第4张图片
```

**参数:**
- `index: number` - 目标图片索引

### zoomIn()

放大当前图片。

```ts
gallery.zoomIn()
```

### zoomOut()

缩小当前图片。

```ts
gallery.zoomOut()
```

### zoomReset()

重置图片缩放。

```ts
gallery.zoomReset()
```

### download(image?)

下载图片。

```ts
// 下载当前图片
gallery.download()

// 下载指定图片
gallery.download(gallery.images[0])
```

**参数:**
- `image?: ImageItem` - 要下载的图片，默认为当前图片

### refresh()

刷新图片列表。

```ts
gallery.refresh()
```

### destroy()

销毁画廊实例。

```ts
gallery.destroy()
```

## 事件系统

### 事件监听

```ts
// 监听打开事件
gallery.on('open', (image, index) => {
  console.log('画廊打开:', image, index)
})

// 监听关闭事件
gallery.on('close', () => {
  console.log('画廊关闭')
})

// 监听切换事件
gallery.on('change', (image, index) => {
  console.log('图片切换:', image, index)
})

// 监听缩放事件
gallery.on('zoom', (scale) => {
  console.log('缩放变化:', scale)
})

// 监听下载事件
gallery.on('download', (image) => {
  console.log('下载图片:', image)
})

// 监听错误事件
gallery.on('error', (error) => {
  console.error('发生错误:', error)
})
```

### 移除监听

```ts
const handler = (image, index) => {
  console.log('图片切换:', image, index)
}

// 添加监听
gallery.on('change', handler)

// 移除监听
gallery.off('change', handler)
```

### 触发事件

```ts
// 手动触发事件
gallery.emit('custom-event', data)
```

## 全局事件

插件会在 document 上触发全局事件：

```ts
// 监听全局事件
document.addEventListener('pic-preview:open', (event) => {
  console.log('画廊打开:', event.detail)
})

document.addEventListener('pic-preview:close', (event) => {
  console.log('画廊关闭:', event.detail)
})

document.addEventListener('pic-preview:change', (event) => {
  console.log('图片切换:', event.detail)
})

document.addEventListener('pic-preview:zoom', (event) => {
  console.log('缩放变化:', event.detail)
})

document.addEventListener('pic-preview:download', (event) => {
  console.log('下载图片:', event.detail)
})

document.addEventListener('pic-preview:error', (event) => {
  console.error('发生错误:', event.detail)
})
```

## 工具函数

### mergeOptions(defaults, options)

合并配置选项。

```ts
import { mergeOptions } from 'vitepress-pic-preview'

const merged = mergeOptions(defaultOptions, userOptions)
```

### getImageItems(container, selector?)

获取容器内的图片元素。

```ts
import { getImageItems } from 'vitepress-pic-preview'

const images = getImageItems(document.body, 'img:not(.exclude)')
```

### preloadImage(src)

预加载图片。

```ts
import { preloadImage } from 'vitepress-pic-preview'

preloadImage('path/to/image.jpg')
  .then(() => console.log('图片加载完成'))
  .catch(error => console.error('图片加载失败:', error))
```

### downloadImage(src, filename?)

下载图片。

```ts
import { downloadImage } from 'vitepress-pic-preview'

downloadImage('path/to/image.jpg', 'my-image.jpg')
```

## 常量

### CSS_CLASSES

CSS 类名常量。

```ts
import { CSS_CLASSES } from 'vitepress-pic-preview'

console.log(CSS_CLASSES.OVERLAY)    // 'pic-preview-overlay'
console.log(CSS_CLASSES.CONTAINER)  // 'pic-preview-container'
console.log(CSS_CLASSES.IMAGE)      // 'pic-preview-image'
// ... 其他类名
```

### DEFAULT_OPTIONS

默认配置选项。

```ts
import { DEFAULT_OPTIONS } from 'vitepress-pic-preview'

console.log(DEFAULT_OPTIONS)
// {
//   navigation: true,
//   download: true,
//   keyboard: true,
//   escClose: true,
//   showInfo: true,
//   background: 'rgba(0, 0, 0, 0.8)',
//   zIndex: 9999,
//   minZoom: 0.1,
//   maxZoom: 5,
//   zoomStep: 0.2,
//   animationDuration: 300,
//   selector: 'img'
// }
```

## TypeScript 支持

插件提供完整的 TypeScript 类型定义：

```ts
import type {
  PicPreviewOptions,
  ImageItem,
  GalleryInstance,
  PicPreviewPlugin,
  PicPreviewEvents
} from 'vitepress-pic-preview'

// 类型安全的配置
const options: PicPreviewOptions = {
  navigation: true,
  download: false
}

// 类型安全的事件处理
const handleOpen = (image: ImageItem, index: number) => {
  console.log('打开图片:', image.src, '索引:', index)
}
```

## 错误处理

### 错误类型

插件可能抛出以下错误：

```ts
// 图片加载错误
class ImageLoadError extends Error {
  constructor(src: string) {
    super(`Failed to load image: ${src}`)
    this.name = 'ImageLoadError'
  }
}

// 无效索引错误
class InvalidIndexError extends Error {
  constructor(index: number, max: number) {
    super(`Invalid index: ${index}, max: ${max}`)
    this.name = 'InvalidIndexError'
  }
}

// 画廊未找到错误
class GalleryNotFoundError extends Error {
  constructor(selector: string) {
    super(`Gallery not found: ${selector}`)
    this.name = 'GalleryNotFoundError'
  }
}
```

### 错误处理示例

```ts
try {
  const gallery = createGallery('.gallery')
  gallery.open(999) // 可能抛出 InvalidIndexError
} catch (error) {
  if (error instanceof InvalidIndexError) {
    console.error('索引超出范围:', error.message)
  } else {
    console.error('未知错误:', error)
  }
}

// 使用错误回调
createGallery('.gallery', {
  onError: (error) => {
    console.error('画廊错误:', error)
    // 自定义错误处理逻辑
  }
})
```

## 版本兼容性

### 版本检查

```ts
import { version } from 'vitepress-pic-preview'

console.log('插件版本:', version)

// 检查版本兼容性
if (version >= '1.0.0') {
  // 使用新功能
}
```

### 迁移指南

从旧版本迁移时的注意事项：

```ts
// v0.x 写法（已废弃）
// import PicPreview from 'vitepress-pic-preview'

// v1.x 写法（推荐）
import { createPicPreview } from 'vitepress-pic-preview'
```

## 调试 API

### 调试模式

```ts
createPicPreview({
  debug: true,
  onDebug: (type, data) => {
    console.log(`[Debug] ${type}:`, data)
  }
})
```

### 性能监控

```ts
createPicPreview({
  performance: true,
  onPerformance: (metrics) => {
    console.log('性能指标:', {
      loadTime: metrics.loadTime,
      renderTime: metrics.renderTime,
      memoryUsage: metrics.memoryUsage
    })
  }
})
```