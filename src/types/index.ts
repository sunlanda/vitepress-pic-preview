import type { App } from 'vue'

/**
 * 插件配置选项接口
 */
export interface PicPreviewOptions {
  /** 是否启用导航按钮 */
  navigation?: boolean
  /** 是否显示下载按钮 */
  download?: boolean
  /** 是否启用 ESC 键关闭 */
  escClose?: boolean
  /** 是否启用键盘导航 */
  keyboard?: boolean
  /** 自定义图片选择器 */
  selector?: string
  /** 背景颜色 */
  background?: string
  /** 动画持续时间（毫秒） */
  animationDuration?: number
  /** 是否显示缩略图导航 */
  thumbnails?: boolean
  /** 缩放配置 */
  zoom?: {
    /** 最小缩放比例 */
    min?: number
    /** 最大缩放比例 */
    max?: number
    /** 缩放步长 */
    step?: number
  }
}

/**
 * 图片项接口
 */
export interface ImageItem {
  /** 图片源地址 */
  src: string
  /** 图片替代文本 */
  alt?: string
  /** 图片宽度 */
  width?: number
  /** 图片高度 */
  height?: number
  /** 图片DOM元素 */
  element: HTMLImageElement
  /** 图片标题 */
  title?: string
}

/**
 * 画廊实例接口
 */
export interface GalleryInstance {
  /** 图片列表 */
  images: ImageItem[]
  /** 当前图片索引 */
  currentIndex: number
  /** 是否打开状态 */
  isOpen: boolean
  /** 容器元素 */
  container: HTMLElement
  /** 打开指定索引的图片 */
  open(index: number): void
  /** 关闭画廊 */
  close(): void
  /** 下一张图片 */
  next(): void
  /** 上一张图片 */
  prev(): void
  /** 跳转到指定图片 */
  goTo(index: number): void
  /** 下载当前图片 */
  download(): void
}

/**
 * 图片预览实例接口
 */
export interface PicPreviewInstance {
  /** 实例 ID */
  id: string
  /** 打开图片预览 */
  open(index?: number): void
  /** 关闭图片预览 */
  close(): void
  /** 下一张图片 */
  next(): void
  /** 上一张图片 */
  prev(): void
  /** 跳转到指定图片 */
  goTo(index: number): void
  /** 下载当前图片 */
  download(): void
  /** 销毁实例 */
  destroy(): void
  /** 更新配置 */
  updateOptions(options: Partial<PicPreviewOptions>): void
  /** 刷新图片列表 */
  refresh(): void
}

/**
 * 事件回调接口
 */
export interface PicPreviewEvents {
  /** 预览打开事件 */
  onOpen?: (image: ImageItem, index: number) => void
  /** 预览关闭事件 */
  onClose?: () => void
  /** 图片切换事件 */
  onChange?: (image: ImageItem, index: number) => void
  /** 下载事件 */
  onDownload?: (image: ImageItem) => void
  /** 缩放事件 */
  onZoom?: (scale: number) => void
}

/**
 * 插件安装函数类型
 */
export interface PicPreviewPlugin {
  (app: App, options?: PicPreviewOptions & PicPreviewEvents): void
  install: (app: App, options?: PicPreviewOptions & PicPreviewEvents) => void
}

/**
 * 触摸事件数据
 */
export interface TouchEventData {
  startX: number
  startY: number
  endX: number
  endY: number
  startTime: number
  endTime: number
}

/**
 * 缩放状态
 */
export interface ZoomState {
  scale: number
  translateX: number
  translateY: number
  isDragging: boolean
}

/**
 * CSS类名常量
 */
export const CSS_CLASSES = {
  OVERLAY: 'pic-preview-overlay',
  CONTAINER: 'pic-preview-container',
  IMAGE: 'pic-preview-image',
  NAVIGATION: 'pic-preview-nav',
  TOOLBAR: 'pic-preview-toolbar',
  THUMBNAILS: 'pic-preview-thumbnails',
  LOADING: 'pic-preview-loading',
  ACTIVE: 'pic-preview-active',
  HIDDEN: 'pic-preview-hidden'
} as const

/**
 * 默认配置
 */
export const DEFAULT_OPTIONS: Required<PicPreviewOptions> = {
  navigation: true,
  download: true,
  escClose: true,
  keyboard: true,
  selector: 'img',
  background: 'rgba(0, 0, 0, 0.8)',
  animationDuration: 300,
  thumbnails: true,
  zoom: {
    min: 0.5,
    max: 3,
    step: 0.1
  }
}