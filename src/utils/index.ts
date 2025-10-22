import type { ImageItem, PicPreviewOptions } from '@/types'

/**
 * 合并配置选项
 * @param userOptions 用户配置
 * @param defaultOptions 默认配置
 * @returns 合并后的配置
 */
export function mergeOptions(
  userOptions: Partial<PicPreviewOptions> = {},
  defaultOptions: Required<PicPreviewOptions>
): Required<PicPreviewOptions> {
  return {
    ...defaultOptions,
    ...userOptions,
    zoom: {
      ...defaultOptions.zoom,
      ...(userOptions.zoom || {})
    }
  }
}

/**
 * 获取页面中的所有图片元素
 * @param selector 图片选择器
 * @param container 容器元素
 * @returns 图片项数组
 */
export function getImageItems(
  selector: string = 'img',
  container: HTMLElement = document.body
): ImageItem[] {
  const images = container.querySelectorAll<HTMLImageElement>(selector)
  return Array.from(images)
    .filter(img => img.src && !img.hasAttribute('data-pic-preview-ignore'))
    .map(element => ({
      src: element.src,
      alt: element.alt,
      width: element.naturalWidth || element.width,
      height: element.naturalHeight || element.height,
      title: element.title,
      element
    }))
}

/**
 * 创建图片预加载
 * @param src 图片地址
 * @returns Promise<HTMLImageElement>
 */
export function preloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * 下载图片
 * @param src 图片地址
 * @param filename 文件名
 */
export function downloadImage(src: string, filename?: string): void {
  const link = document.createElement('a')
  link.href = src
  link.download = filename || getFilenameFromUrl(src)
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * 从URL中提取文件名
 * @param url 图片URL
 * @returns 文件名
 */
export function getFilenameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname
    return pathname.split('/').pop() || 'image'
  } catch {
    // 如果不是有效的URL，直接返回原字符串
    return url.split('/').pop() || 'image'
  }
}

/**
 * 防抖函数
 * @param fn 要防抖的函数
 * @param delay 延迟时间
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn.apply(null, args), delay)
  }
}

/**
 * 节流函数
 * @param fn 要节流的函数
 * @param delay 延迟时间
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      fn.apply(null, args)
    }
  }
}

/**
 * 获取元素的边界矩形
 * @param element HTML元素
 * @returns 边界矩形信息
 */
export function getBoundingRect(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    height: rect.height,
    right: rect.right + window.scrollX,
    bottom: rect.bottom + window.scrollY
  }
}

/**
 * 检查是否为移动设备
 * @returns 是否为移动设备
 */
export function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
}

/**
 * 获取触摸坐标
 * @param event 触摸事件
 * @returns 坐标对象
 */
export function getTouchCoordinates(event: TouchEvent) {
  const touch = event.touches[0] || event.changedTouches[0]
  if (!touch) {
    return { x: 0, y: 0 }
  }
  return {
    x: touch.clientX,
    y: touch.clientY
  }
}

/**
 * 计算两点之间的距离
 * @param x1 第一个点的x坐标
 * @param y1 第一个点的y坐标
 * @param x2 第二个点的x坐标
 * @param y2 第二个点的y坐标
 * @returns 距离
 */
export function getDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2))
}

/**
 * 限制数值在指定范围内
 * @param value 数值
 * @param min 最小值
 * @param max 最大值
 * @returns 限制后的数值
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * 生成唯一ID
 * @returns 唯一ID字符串
 */
export function generateId(): string {
  return `pic-preview-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}