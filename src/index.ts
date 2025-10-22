/**
 * VitePress 图片预览插件
 * 
 * 提供点击图片弹窗预览功能，支持：
 * - 自动构建图片画廊
 * - 键盘和触摸导航
 * - 缩放和拖拽
 * - 下载功能
 * - 丰富的配置选项
 * 
 * @author VitePress Pic Preview
 * @version 1.0.0
 */

// 核心功能导出
export {
  createPicPreview,
  createGallery,
  setGlobalOptions,
  destroyAll,
  getManager
} from './core/plugin'

export { Gallery } from './core/gallery'

// 类型定义导出
export type {
  PicPreviewOptions,
  ImageItem,
  GalleryInstance,
  PicPreviewInstance,
  PicPreviewEvents,
  PicPreviewPlugin,
  TouchEventData,
  ZoomState
} from './types'

// 工具函数导出
export {
  mergeOptions,
  getImageItems,
  preloadImage,
  downloadImage,
  getFilenameFromUrl,
  debounce,
  throttle,
  getBoundingRect,
  isMobile,
  getTouchCoordinates,
  getDistance,
  clamp,
  generateId
} from './utils'

// 常量导出
export { CSS_CLASSES, DEFAULT_OPTIONS } from './types'

// 默认导出插件创建函数
export { default } from './core/plugin'