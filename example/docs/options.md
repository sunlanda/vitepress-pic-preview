# 配置选项

VitePress 图片预览插件提供了丰富的配置选项，让你可以根据需要自定义插件的行为和外观。

## 基础配置

### navigation

- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 是否显示导航按钮（上一张/下一张）

```typescript
createPicPreview({
  navigation: true // 显示导航按钮
})
```

### download

- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 是否显示下载按钮

```typescript
createPicPreview({
  download: true // 显示下载按钮
})
```

### keyboard

- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 是否启用键盘控制

支持的键盘快捷键：
- `←` / `→`: 切换图片
- `Esc`: 关闭预览
- `Space`: 暂停/播放自动播放
- `+` / `-`: 缩放图片

```typescript
createPicPreview({
  keyboard: true // 启用键盘控制
})
```

### escClose

- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 是否允许按 ESC 键关闭预览

```typescript
createPicPreview({
  escClose: true // 允许 ESC 键关闭
})
```

### showInfo

- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 是否显示图片信息（标题、描述、索引等）

```typescript
createPicPreview({
  showInfo: true // 显示图片信息
})
```

## 外观配置

### background

- **类型**: `string`
- **默认值**: `'rgba(0, 0, 0, 0.8)'`
- **描述**: 预览背景颜色

```typescript
createPicPreview({
  background: 'rgba(0, 0, 0, 0.9)' // 更深的背景
})
```

### zIndex

- **类型**: `number`
- **默认值**: `9999`
- **描述**: 预览层的 z-index 值

```typescript
createPicPreview({
  zIndex: 10000 // 确保在最顶层
})
```

### borderRadius

- **类型**: `string`
- **默认值**: `'8px'`
- **描述**: 预览图片的圆角大小

```typescript
createPicPreview({
  borderRadius: '12px' // 更大的圆角
})
```

## 缩放配置

### zoom

- **类型**: `ZoomOptions`
- **默认值**: 见下方
- **描述**: 缩放相关配置

```typescript
interface ZoomOptions {
  min: number      // 最小缩放比例，默认 0.1
  max: number      // 最大缩放比例，默认 5
  step: number     // 缩放步长，默认 0.1
  wheel: boolean   // 是否启用鼠标滚轮缩放，默认 true
  doubleClick: boolean // 是否启用双击缩放，默认 true
}

createPicPreview({
  zoom: {
    min: 0.2,
    max: 3,
    step: 0.2,
    wheel: true,
    doubleClick: true
  }
})
```

## 选择器配置

### selector

- **类型**: `string`
- **默认值**: `'img'`
- **描述**: 图片选择器，用于指定哪些图片启用预览功能

```typescript
createPicPreview({
  selector: '.preview-image' // 只对带有 preview-image 类的图片启用预览
})
```

### exclude

- **类型**: `string`
- **默认值**: `''`
- **描述**: 排除选择器，用于排除某些图片

```typescript
createPicPreview({
  exclude: '.no-preview' // 排除带有 no-preview 类的图片
})
```

## 动画配置

### animation

- **类型**: `AnimationOptions`
- **默认值**: 见下方
- **描述**: 动画相关配置

```typescript
interface AnimationOptions {
  duration: number    // 动画持续时间（毫秒），默认 300
  easing: string     // 动画缓动函数，默认 'ease-out'
  fadeIn: boolean    // 是否启用淡入动画，默认 true
  slideIn: boolean   // 是否启用滑入动画，默认 true
}

createPicPreview({
  animation: {
    duration: 400,
    easing: 'ease-in-out',
    fadeIn: true,
    slideIn: true
  }
})
```

## 触摸配置

### touch

- **类型**: `TouchOptions`
- **默认值**: 见下方
- **描述**: 触摸手势相关配置

```typescript
interface TouchOptions {
  swipe: boolean     // 是否启用滑动切换，默认 true
  pinch: boolean     // 是否启用双指缩放，默认 true
  rotate: boolean    // 是否启用旋转手势，默认 false
  threshold: number  // 滑动阈值（像素），默认 50
}

createPicPreview({
  touch: {
    swipe: true,
    pinch: true,
    rotate: false,
    threshold: 80
  }
})
```

## 完整配置示例

```typescript
import { defineConfig } from 'vitepress'
import { createPicPreview } from 'vitepress-pic-preview'

export default defineConfig({
  // ... 其他配置
  
  vite: {
    plugins: [
      createPicPreview({
        // 基础功能
        navigation: true,
        download: true,
        keyboard: true,
        escClose: true,
        showInfo: true,
        
        // 外观设置
        background: 'rgba(0, 0, 0, 0.85)',
        zIndex: 10000,
        borderRadius: '10px',
        
        // 选择器
        selector: 'img:not(.no-preview)',
        exclude: '.avatar, .icon',
        
        // 缩放配置
        zoom: {
          min: 0.2,
          max: 4,
          step: 0.15,
          wheel: true,
          doubleClick: true
        },
        
        // 动画配置
        animation: {
          duration: 350,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fadeIn: true,
          slideIn: true
        },
        
        // 触摸配置
        touch: {
          swipe: true,
          pinch: true,
          rotate: false,
          threshold: 60
        }
      })
    ]
  }
})
```

## 高级配置技巧

### 1. 条件配置

根据不同环境使用不同配置：

```typescript
const isDev = process.env.NODE_ENV === 'development'

createPicPreview({
  showInfo: isDev, // 开发环境显示调试信息
  animation: {
    duration: isDev ? 100 : 300 // 开发环境使用更快的动画
  }
})
```

### 2. 响应式配置

根据屏幕尺寸调整配置：

```typescript
createPicPreview({
  zoom: {
    min: window.innerWidth < 768 ? 0.5 : 0.2, // 移动端限制最小缩放
    max: window.innerWidth < 768 ? 2 : 5
  },
  touch: {
    threshold: window.innerWidth < 768 ? 30 : 50 // 移动端更敏感的滑动
  }
})
```

### 3. 主题适配

根据主题模式调整外观：

```typescript
const isDark = document.documentElement.classList.contains('dark')

createPicPreview({
  background: isDark 
    ? 'rgba(0, 0, 0, 0.9)' 
    : 'rgba(255, 255, 255, 0.9)',
  borderRadius: isDark ? '12px' : '8px'
})
```

### 4. 自定义样式

通过 CSS 变量进一步自定义样式：

```css
:root {
  --pic-preview-bg: rgba(0, 0, 0, 0.85);
  --pic-preview-border: 2px solid #fff;
  --pic-preview-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  --pic-preview-button-bg: rgba(255, 255, 255, 0.1);
  --pic-preview-button-hover: rgba(255, 255, 255, 0.2);
}
```

## 配置验证

插件会自动验证配置选项，如果发现无效配置会在控制台输出警告信息。你可以通过以下方式检查配置是否正确：

```typescript
import { validateOptions } from 'vitepress-pic-preview'

const options = {
  navigation: true,
  zoom: { min: -1 } // 无效配置
}

const validatedOptions = validateOptions(options)
console.log(validatedOptions) // 会自动修正无效值
```