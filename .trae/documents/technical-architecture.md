# VitePress 图片预览插件技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[VitePress 应用] --> B[插件主入口]
    B --> C[Markdown 处理器]
    B --> D[Vue 组件注册]
    C --> E[图片标记处理]
    D --> F[预览组件]
    F --> G[图片画廊逻辑]
    F --> H[键盘事件处理]
    F --> I[触摸手势处理]
    
    subgraph "插件层"
        B
        C
        D
    end
    
    subgraph "组件层"
        F
        G
        H
        I
    end
    
    subgraph "工具层"
        E
    end
```

## 2. 技术描述

- 前端：Vue@3 + TypeScript + Vite
- 构建工具：Rollup + TypeScript
- 测试框架：Vitest + Vue Test Utils
- 代码规范：ESLint + Prettier
- 包管理：支持 ESM 和 CommonJS

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| 无路由系统 | 插件作为 VitePress 主题扩展，不涉及路由配置 |

## 4. API 定义

### 4.1 核心 API

插件配置接口
```typescript
interface PicPreviewOptions {
  // 是否启用导航按钮
  navigation?: boolean
  // 是否显示下载按钮  
  download?: boolean
  // 是否启用 ESC 键关闭
  escClose?: boolean
  // 是否启用键盘导航
  keyboard?: boolean
  // 自定义选择器
  selector?: string
  // 背景颜色
  background?: string
  // 动画持续时间
  animationDuration?: number
}
```

组件事件接口
```typescript
interface PicPreviewEvents {
  // 预览打开事件
  onOpen?: (image: HTMLImageElement, index: number) => void
  // 预览关闭事件
  onClose?: () => void
  // 图片切换事件
  onChange?: (image: HTMLImageElement, index: number) => void
  // 下载事件
  onDownload?: (image: HTMLImageElement) => void
}
```

插件安装方法
```typescript
// 插件安装
function install(app: App, options?: PicPreviewOptions): void

// 手动初始化
function initPicPreview(container?: HTMLElement, options?: PicPreviewOptions): PicPreviewInstance
```

## 5. 服务器架构图

```mermaid
graph TD
    A[开发者] --> B[NPM 包管理]
    B --> C[插件分发]
    C --> D[VitePress 构建]
    D --> E[静态站点]
    
    subgraph "开发环境"
        A
        B
    end
    
    subgraph "构建环境"
        C
        D
    end
    
    subgraph "生产环境"
        E
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    PLUGIN_CONFIG {
        boolean navigation
        boolean download
        boolean escClose
        boolean keyboard
        string selector
        string background
        number animationDuration
    }
    
    IMAGE_GALLERY {
        number currentIndex
        array images
        boolean isOpen
        HTMLElement container
    }
    
    IMAGE_ITEM {
        string src
        string alt
        number width
        number height
        HTMLElement element
    }
    
    PLUGIN_CONFIG ||--|| IMAGE_GALLERY : configures
    IMAGE_GALLERY ||--o{ IMAGE_ITEM : contains
```

### 6.2 数据定义语言

核心配置类型定义
```typescript
// 插件配置类型
export interface PicPreviewOptions {
  navigation?: boolean;
  download?: boolean;
  escClose?: boolean;
  keyboard?: boolean;
  selector?: string;
  background?: string;
  animationDuration?: number;
}

// 图片项类型
export interface ImageItem {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  element: HTMLImageElement;
}

// 画廊实例类型
export interface GalleryInstance {
  images: ImageItem[];
  currentIndex: number;
  isOpen: boolean;
  container: HTMLElement;
  open(index: number): void;
  close(): void;
  next(): void;
  prev(): void;
  goTo(index: number): void;
}

// 插件实例类型
export interface PicPreviewInstance {
  gallery: GalleryInstance;
  options: Required<PicPreviewOptions>;
  init(): void;
  destroy(): void;
  updateOptions(options: Partial<PicPreviewOptions>): void;
}
```

默认配置常量
```typescript
// 默认配置
export const DEFAULT_OPTIONS: Required<PicPreviewOptions> = {
  navigation: true,
  download: true,
  escClose: true,
  keyboard: true,
  selector: 'img',
  background: 'rgba(0, 0, 0, 0.8)',
  animationDuration: 300
};

// CSS 类名常量
export const CSS_CLASSES = {
  OVERLAY: 'pic-preview-overlay',
  CONTAINER: 'pic-preview-container',
  IMAGE: 'pic-preview-image',
  NAVIGATION: 'pic-preview-nav',
  TOOLBAR: 'pic-preview-toolbar',
  THUMBNAILS: 'pic-preview-thumbnails'
} as const;
```