# 事件处理

VitePress 图片预览插件提供了丰富的事件系统，让你可以监听和响应用户的各种操作，实现更加个性化的交互体验。

## 事件概览

插件支持以下事件：

| 事件名称 | 触发时机 | 参数 |
|---------|---------|------|
| `open` | 预览打开时 | `{ image, index, gallery }` |
| `close` | 预览关闭时 | `{ reason }` |
| `change` | 切换图片时 | `{ image, index, prevIndex, gallery }` |
| `zoom` | 缩放图片时 | `{ scale, image, center }` |
| `download` | 下载图片时 | `{ image, url, filename }` |
| `error` | 发生错误时 | `{ error, image, type }` |
| `load` | 图片加载完成时 | `{ image, naturalWidth, naturalHeight }` |
| `beforeOpen` | 预览打开前 | `{ image, index }` |
| `beforeClose` | 预览关闭前 | `{ reason }` |
| `beforeChange` | 切换图片前 | `{ currentIndex, nextIndex }` |

## 基础事件监听

### 在插件配置中监听

```typescript
import { createPicPreview } from 'vitepress-pic-preview'

createPicPreview({
  // 其他配置...
  
  // 事件监听器
  onOpen: (event) => {
    console.log('预览打开:', event.image.src)
    console.log('当前索引:', event.index)
  },
  
  onClose: (event) => {
    console.log('预览关闭，原因:', event.reason)
  },
  
  onChange: (event) => {
    console.log('从第', event.prevIndex, '张切换到第', event.index, '张')
  },
  
  onDownload: (event) => {
    console.log('下载图片:', event.filename)
  }
})
```

### 使用事件监听器 API

```typescript
import { usePicPreview } from 'vitepress-pic-preview'

const preview = usePicPreview()

// 添加事件监听器
preview.on('open', (event) => {
  console.log('预览打开:', event)
})

preview.on('change', (event) => {
  console.log('图片切换:', event)
})

// 移除事件监听器
preview.off('open', handler)

// 一次性监听器
preview.once('close', (event) => {
  console.log('预览首次关闭')
})
```

## 详细事件说明

### open 事件

当用户点击图片打开预览时触发。

```typescript
interface OpenEvent {
  image: HTMLImageElement  // 当前图片元素
  index: number           // 图片在画廊中的索引
  gallery: ImageItem[]    // 完整的图片画廊数组
  trigger: 'click' | 'keyboard' | 'api' // 触发方式
}

preview.on('open', (event) => {
  // 记录用户行为
  analytics.track('image_preview_open', {
    imageUrl: event.image.src,
    imageIndex: event.index,
    gallerySize: event.gallery.length,
    trigger: event.trigger
  })
  
  // 预加载相邻图片
  preloadAdjacentImages(event.gallery, event.index)
})
```

### close 事件

当预览关闭时触发。

```typescript
interface CloseEvent {
  reason: 'escape' | 'click' | 'button' | 'api' // 关闭原因
  duration: number // 预览持续时间（毫秒）
}

preview.on('close', (event) => {
  console.log(`预览关闭，持续了 ${event.duration}ms`)
  
  // 根据关闭原因执行不同逻辑
  if (event.reason === 'escape') {
    console.log('用户按 ESC 键关闭')
  }
})
```

### change 事件

当切换到不同图片时触发。

```typescript
interface ChangeEvent {
  image: HTMLImageElement    // 新的图片元素
  index: number             // 新的图片索引
  prevIndex: number         // 之前的图片索引
  gallery: ImageItem[]      // 图片画廊
  direction: 'next' | 'prev' | 'jump' // 切换方向
}

preview.on('change', (event) => {
  // 更新浏览器历史
  if (event.direction !== 'jump') {
    history.pushState(null, '', `#image-${event.index}`)
  }
  
  // 预加载下一张图片
  if (event.index < event.gallery.length - 1) {
    preloadImage(event.gallery[event.index + 1].src)
  }
})
```

### zoom 事件

当图片缩放时触发。

```typescript
interface ZoomEvent {
  scale: number           // 当前缩放比例
  image: HTMLImageElement // 图片元素
  center: { x: number, y: number } // 缩放中心点
  trigger: 'wheel' | 'pinch' | 'button' | 'doubleclick' // 触发方式
}

preview.on('zoom', (event) => {
  // 显示缩放比例
  showZoomIndicator(`${Math.round(event.scale * 100)}%`)
  
  // 限制缩放范围
  if (event.scale > 3) {
    preview.setZoom(3)
  }
})
```

### download 事件

当用户下载图片时触发。

```typescript
interface DownloadEvent {
  image: HTMLImageElement // 图片元素
  url: string            // 图片 URL
  filename: string       // 文件名
  size?: number         // 文件大小（字节）
}

preview.on('download', async (event) => {
  // 记录下载统计
  analytics.track('image_download', {
    filename: event.filename,
    size: event.size
  })
  
  // 自定义下载逻辑
  try {
    const response = await fetch(event.url)
    const blob = await response.blob()
    
    // 添加水印或处理
    const processedBlob = await addWatermark(blob)
    
    // 触发下载
    const link = document.createElement('a')
    link.href = URL.createObjectURL(processedBlob)
    link.download = event.filename
    link.click()
  } catch (error) {
    console.error('下载失败:', error)
  }
})
```

### error 事件

当发生错误时触发。

```typescript
interface ErrorEvent {
  error: Error           // 错误对象
  image?: HTMLImageElement // 相关图片元素
  type: 'load' | 'network' | 'permission' | 'unknown' // 错误类型
}

preview.on('error', (event) => {
  console.error('预览错误:', event.error.message)
  
  // 根据错误类型处理
  switch (event.type) {
    case 'load':
      showMessage('图片加载失败，请稍后重试')
      break
    case 'network':
      showMessage('网络连接异常')
      break
    case 'permission':
      showMessage('没有访问权限')
      break
    default:
      showMessage('发生未知错误')
  }
})
```

## 高级事件处理

### 事件拦截和阻止

某些事件支持阻止默认行为：

```typescript
preview.on('beforeOpen', (event) => {
  // 检查权限
  if (!hasPermission(event.image.src)) {
    event.preventDefault() // 阻止打开预览
    showMessage('您没有查看此图片的权限')
    return false
  }
})

preview.on('beforeDownload', (event) => {
  // 检查下载限制
  if (downloadCount >= maxDownloads) {
    event.preventDefault()
    showMessage('今日下载次数已达上限')
    return false
  }
})
```

### 事件链式处理

```typescript
preview
  .on('open', logOpenEvent)
  .on('change', updateHistory)
  .on('close', cleanupResources)
  .on('error', handleError)
```

### 条件事件监听

```typescript
// 只在特定条件下监听事件
if (isAnalyticsEnabled) {
  preview.on('open', trackImageView)
  preview.on('download', trackDownload)
}

// 根据用户角色监听不同事件
if (userRole === 'admin') {
  preview.on('error', reportError)
} else {
  preview.on('error', showUserFriendlyError)
}
```

## 自定义事件

你也可以触发自定义事件：

```typescript
// 触发自定义事件
preview.emit('customEvent', {
  data: 'custom data',
  timestamp: Date.now()
})

// 监听自定义事件
preview.on('customEvent', (event) => {
  console.log('自定义事件:', event)
})
```

## 事件调试

开启调试模式来查看所有事件：

```typescript
createPicPreview({
  debug: true, // 开启调试模式
  
  // 或者自定义调试处理
  onDebug: (eventName, eventData) => {
    console.group(`[PicPreview] ${eventName}`)
    console.log(eventData)
    console.groupEnd()
  }
})
```

## 实际应用示例

### 1. 图片浏览统计

```typescript
let viewDuration = 0
let startTime = 0

preview.on('open', () => {
  startTime = Date.now()
})

preview.on('close', () => {
  viewDuration = Date.now() - startTime
  
  // 发送统计数据
  analytics.track('image_view_duration', {
    duration: viewDuration,
    timestamp: new Date().toISOString()
  })
})
```

### 2. 键盘快捷键扩展

```typescript
preview.on('open', () => {
  document.addEventListener('keydown', handleCustomKeys)
})

preview.on('close', () => {
  document.removeEventListener('keydown', handleCustomKeys)
})

function handleCustomKeys(event) {
  switch (event.key) {
    case 'f':
      preview.toggleFullscreen()
      break
    case 'r':
      preview.rotate(90)
      break
    case 'i':
      preview.toggleInfo()
      break
  }
}
```

### 3. 图片预加载优化

```typescript
preview.on('change', (event) => {
  const { index, gallery } = event
  
  // 预加载前后各2张图片
  for (let i = Math.max(0, index - 2); i <= Math.min(gallery.length - 1, index + 2); i++) {
    if (i !== index) {
      preloadImage(gallery[i].src)
    }
  }
})

function preloadImage(src) {
  const img = new Image()
  img.src = src
}
```

### 4. 社交分享集成

```typescript
preview.on('open', (event) => {
  // 添加分享按钮
  const shareButton = createShareButton(event.image.src)
  document.querySelector('.pic-preview-toolbar').appendChild(shareButton)
})

function createShareButton(imageUrl) {
  const button = document.createElement('button')
  button.textContent = '分享'
  button.onclick = () => {
    if (navigator.share) {
      navigator.share({
        title: '查看这张图片',
        url: imageUrl
      })
    }
  }
  return button
}
```

通过这些事件处理机制，你可以创建出功能丰富、交互性强的图片预览体验。