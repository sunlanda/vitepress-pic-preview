import type {
  GalleryInstance,
  ImageItem,
  PicPreviewOptions,
  PicPreviewEvents,
  TouchEventData,
  ZoomState
} from '@/types'
import { getImageItems, preloadImage, downloadImage, throttle, clamp } from '@/utils'

/**
 * 图片画廊核心类
 */
export class Gallery implements GalleryInstance {
  public images: ImageItem[] = []
  public currentIndex: number = 0
  public isOpen: boolean = false
  public container: HTMLElement

  private options: Required<PicPreviewOptions>
  private events: PicPreviewEvents
  private overlayElement: HTMLElement | null = null
  private imageElement: HTMLImageElement | null = null
  private zoomState: ZoomState = {
    scale: 1,
    translateX: 0,
    translateY: 0,
    isDragging: false
  }
  private touchData: TouchEventData | null = null

  constructor(
    container: HTMLElement,
    options: Required<PicPreviewOptions>,
    events: PicPreviewEvents = {}
  ) {
    this.container = container
    this.options = options
    this.events = events
    this.init()
  }

  /**
   * 初始化画廊
   */
  private init(): void {
    this.refreshImages()
    this.bindEvents()
  }

  /**
   * 刷新图片列表
   */
  public refreshImages(): void {
    this.images = getImageItems(this.options.selector, this.container)
    this.bindImageClickEvents()
  }

  /**
   * 绑定图片点击事件
   */
  private bindImageClickEvents(): void {
    this.images.forEach((item, index) => {
      const clickHandler = (event: Event) => {
        event.preventDefault()
        this.open(index)
      }
      
      // 移除之前的事件监听器（如果存在）
      item.element.removeEventListener('click', clickHandler)
      item.element.addEventListener('click', clickHandler)
    })
  }

  /**
   * 绑定全局事件
   */
  private bindEvents(): void {
    if (this.options.keyboard) {
      document.addEventListener('keydown', this.handleKeydown.bind(this))
    }
  }

  /**
   * 处理键盘事件
   */
  private handleKeydown(event: KeyboardEvent): void {
    if (!this.isOpen) return

    switch (event.key) {
      case 'Escape':
        if (this.options.escClose) {
          this.close()
        }
        break
      case 'ArrowLeft':
        event.preventDefault()
        this.prev()
        break
      case 'ArrowRight':
        event.preventDefault()
        this.next()
        break
      case '+':
      case '=':
        event.preventDefault()
        this.zoomIn()
        break
      case '-':
        event.preventDefault()
        this.zoomOut()
        break
      case '0':
        event.preventDefault()
        this.resetZoom()
        break
    }
  }

  /**
   * 打开指定索引的图片
   */
  public async open(index: number): Promise<void> {
    if (index < 0 || index >= this.images.length) return

    this.currentIndex = index
    this.isOpen = true
    
    await this.createOverlay()
    await this.loadAndDisplayImage()
    
    this.events.onOpen?.(this.images[index], index)
  }

  /**
   * 关闭画廊
   */
  public close(): void {
    if (!this.isOpen) return

    this.isOpen = false
    this.resetZoom()
    this.removeOverlay()
    this.events.onClose?.()
  }

  /**
   * 下一张图片
   */
  public next(): void {
    if (!this.isOpen || this.images.length <= 1) return
    
    const nextIndex = (this.currentIndex + 1) % this.images.length
    this.goTo(nextIndex)
  }

  /**
   * 上一张图片
   */
  public prev(): void {
    if (!this.isOpen || this.images.length <= 1) return
    
    const prevIndex = (this.currentIndex - 1 + this.images.length) % this.images.length
    this.goTo(prevIndex)
  }

  /**
   * 跳转到指定图片
   */
  public async goTo(index: number): Promise<void> {
    if (index < 0 || index >= this.images.length || index === this.currentIndex) return

    this.currentIndex = index
    this.resetZoom()
    await this.loadAndDisplayImage()
    
    this.events.onChange?.(this.images[index], index)
  }

  /**
   * 下载当前图片
   */
  public download(): void {
    if (!this.isOpen || !this.images[this.currentIndex]) return

    const currentImage = this.images[this.currentIndex]
    downloadImage(currentImage.src, currentImage.alt || 'image')
    this.events.onDownload?.(currentImage)
  }

  /**
   * 放大图片
   */
  public zoomIn(): void {
    const newScale = clamp(
      this.zoomState.scale + (this.options.zoom?.step ?? 0.1),
      this.options.zoom?.min ?? 0.5,
      this.options.zoom?.max ?? 3
    )
    this.setZoom(newScale)
  }

  /**
   * 缩小图片
   */
  public zoomOut(): void {
    const newScale = clamp(
      this.zoomState.scale - (this.options.zoom?.step ?? 0.1),
      this.options.zoom?.min ?? 0.5,
      this.options.zoom?.max ?? 3
    )
    this.setZoom(newScale)
  }

  /**
   * 重置缩放
   */
  public resetZoom(): void {
    this.zoomState = {
      scale: 1,
      translateX: 0,
      translateY: 0,
      isDragging: false
    }
    this.updateImageTransform()
  }

  /**
   * 设置缩放比例
   */
  private setZoom(scale: number): void {
    this.zoomState.scale = scale
    this.updateImageTransform()
    this.events.onZoom?.(scale)
  }

  /**
   * 更新图片变换
   */
  private updateImageTransform(): void {
    if (!this.imageElement) return

    const { scale, translateX, translateY } = this.zoomState
    this.imageElement.style.transform = 
      `translate(${translateX}px, ${translateY}px) scale(${scale})`
  }

  /**
   * 创建遮罩层
   */
  private async createOverlay(): Promise<void> {
    if (this.overlayElement) return

    this.overlayElement = document.createElement('div')
    this.overlayElement.className = 'pic-preview-overlay'
    this.overlayElement.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: ${this.options.background};
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity ${this.options.animationDuration}ms ease;
    `

    // 点击遮罩关闭
    this.overlayElement.addEventListener('click', (event) => {
      if (event.target === this.overlayElement) {
        this.close()
      }
    })

    document.body.appendChild(this.overlayElement)
    
    // 触发动画
    requestAnimationFrame(() => {
      if (this.overlayElement) {
        this.overlayElement.style.opacity = '1'
      }
    })

    this.createControls()
  }

  /**
   * 创建控制元素
   */
  private createControls(): void {
    if (!this.overlayElement) return

    // 创建图片容器
    const imageContainer = document.createElement('div')
    imageContainer.className = 'pic-preview-container'
    imageContainer.style.cssText = `
      position: relative;
      max-width: 90%;
      max-height: 90%;
      display: flex;
      align-items: center;
      justify-content: center;
    `

    // 创建工具栏
    if (this.options.download || this.options.navigation) {
      const toolbar = this.createToolbar()
      this.overlayElement.appendChild(toolbar)
    }

    // 创建导航按钮
    if (this.options.navigation && this.images.length > 1) {
      const prevBtn = this.createNavButton('prev')
      const nextBtn = this.createNavButton('next')
      this.overlayElement.appendChild(prevBtn)
      this.overlayElement.appendChild(nextBtn)
    }

    this.overlayElement.appendChild(imageContainer)
  }

  /**
   * 创建工具栏
   */
  private createToolbar(): HTMLElement {
    const toolbar = document.createElement('div')
    toolbar.className = 'pic-preview-toolbar'
    toolbar.style.cssText = `
      position: absolute;
      top: 20px;
      right: 20px;
      display: flex;
      gap: 10px;
      z-index: 10001;
    `

    // 关闭按钮
    const closeBtn = this.createButton('×', 'close', () => this.close())
    toolbar.appendChild(closeBtn)

    // 下载按钮
    if (this.options.download) {
      const downloadBtn = this.createButton('↓', 'download', () => this.download())
      toolbar.appendChild(downloadBtn)
    }

    return toolbar
  }

  /**
   * 创建导航按钮
   */
  private createNavButton(type: 'prev' | 'next'): HTMLElement {
    const button = document.createElement('button')
    button.className = `pic-preview-nav pic-preview-nav-${type}`
    button.innerHTML = type === 'prev' ? '‹' : '›'
    button.style.cssText = `
      position: absolute;
      top: 50%;
      ${type === 'prev' ? 'left: 20px' : 'right: 20px'};
      transform: translateY(-50%);
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      font-size: 30px;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      cursor: pointer;
      z-index: 10001;
      transition: background 0.3s ease;
    `

    button.addEventListener('click', () => {
      type === 'prev' ? this.prev() : this.next()
    })

    button.addEventListener('mouseenter', () => {
      button.style.background = 'rgba(255, 255, 255, 0.3)'
    })

    button.addEventListener('mouseleave', () => {
      button.style.background = 'rgba(255, 255, 255, 0.2)'
    })

    return button
  }

  /**
   * 创建按钮
   */
  private createButton(text: string, className: string, onClick: () => void): HTMLElement {
    const button = document.createElement('button')
    button.className = `pic-preview-btn pic-preview-btn-${className}`
    button.innerHTML = text
    button.style.cssText = `
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      font-size: 18px;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      transition: background 0.3s ease;
    `

    button.addEventListener('click', onClick)
    
    button.addEventListener('mouseenter', () => {
      button.style.background = 'rgba(255, 255, 255, 0.3)'
    })

    button.addEventListener('mouseleave', () => {
      button.style.background = 'rgba(255, 255, 255, 0.2)'
    })

    return button
  }

  /**
   * 加载并显示图片
   */
  private async loadAndDisplayImage(): Promise<void> {
    if (!this.overlayElement) return

    const currentImage = this.images[this.currentIndex]
    if (!currentImage) return

    // 显示加载状态
    this.showLoading()

    try {
      // 预加载图片
      await preloadImage(currentImage.src)
      
      // 创建图片元素
      this.createImageElement(currentImage)
      
      // 隐藏加载状态
      this.hideLoading()
    } catch (error) {
      console.error('Failed to load image:', error)
      this.hideLoading()
    }
  }

  /**
   * 创建图片元素
   */
  private createImageElement(imageItem: ImageItem): void {
    if (!this.overlayElement) return

    // 移除旧的图片元素
    if (this.imageElement) {
      this.imageElement.remove()
    }

    const container = this.overlayElement.querySelector('.pic-preview-container')
    if (!container) return

    this.imageElement = document.createElement('img')
    this.imageElement.src = imageItem.src
    this.imageElement.alt = imageItem.alt || ''
    this.imageElement.className = 'pic-preview-image'
    this.imageElement.style.cssText = `
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      cursor: grab;
      transition: transform 0.3s ease;
    `

    // 绑定图片事件
    this.bindImageEvents()

    container.appendChild(this.imageElement)
  }

  /**
   * 绑定图片事件
   */
  private bindImageEvents(): void {
    if (!this.imageElement) return

    // 鼠标事件
    this.imageElement.addEventListener('mousedown', this.handleMouseDown.bind(this))
    this.imageElement.addEventListener('wheel', this.handleWheel.bind(this))

    // 触摸事件
    this.imageElement.addEventListener('touchstart', this.handleTouchStart.bind(this))
    this.imageElement.addEventListener('touchmove', this.handleTouchMove.bind(this))
    this.imageElement.addEventListener('touchend', this.handleTouchEnd.bind(this))
  }

  /**
   * 处理鼠标按下事件
   */
  private handleMouseDown(event: MouseEvent): void {
    if (this.zoomState.scale <= 1) return

    event.preventDefault()
    this.zoomState.isDragging = true
    
    const startX = event.clientX - this.zoomState.translateX
    const startY = event.clientY - this.zoomState.translateY

    const handleMouseMove = throttle((e: MouseEvent) => {
      if (!this.zoomState.isDragging) return
      
      this.zoomState.translateX = e.clientX - startX
      this.zoomState.translateY = e.clientY - startY
      this.updateImageTransform()
    }, 16)

    const handleMouseUp = () => {
      this.zoomState.isDragging = false
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      
      if (this.imageElement) {
        this.imageElement.style.cursor = 'grab'
      }
    }

    if (this.imageElement) {
      this.imageElement.style.cursor = 'grabbing'
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  /**
   * 处理滚轮事件
   */
  private handleWheel(event: WheelEvent): void {
    event.preventDefault()
    
    const delta = event.deltaY > 0 ? -(this.options.zoom?.step ?? 0.1) : (this.options.zoom?.step ?? 0.1)
    const newScale = clamp(
      this.zoomState.scale + delta,
      this.options.zoom?.min ?? 0.5,
      this.options.zoom?.max ?? 3
    )
    
    this.setZoom(newScale)
  }

  /**
   * 处理触摸开始事件
   */
  private handleTouchStart(event: TouchEvent): void {
    if (event.touches.length === 1) {
      const touch = event.touches[0]
      this.touchData = {
        startX: touch.clientX,
        startY: touch.clientY,
        endX: touch.clientX,
        endY: touch.clientY,
        startTime: Date.now(),
        endTime: Date.now()
      }
    }
  }

  /**
   * 处理触摸移动事件
   */
  private handleTouchMove(event: TouchEvent): void {
    if (!this.touchData || event.touches.length !== 1) return

    const touch = event.touches[0]
    this.touchData.endX = touch.clientX
    this.touchData.endY = touch.clientY
    this.touchData.endTime = Date.now()

    // 如果图片已缩放，允许拖拽
    if (this.zoomState.scale > 1) {
      event.preventDefault()
      const deltaX = touch.clientX - this.touchData.startX
      const deltaY = touch.clientY - this.touchData.startY
      
      this.zoomState.translateX = deltaX
      this.zoomState.translateY = deltaY
      this.updateImageTransform()
    }
  }

  /**
   * 处理触摸结束事件
   */
  private handleTouchEnd(_event: TouchEvent): void {
    if (!this.touchData) return

    const deltaX = this.touchData.endX - this.touchData.startX
    const deltaY = this.touchData.endY - this.touchData.startY
    const deltaTime = this.touchData.endTime - this.touchData.startTime
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

    // 检测滑动手势
    if (distance > 50 && deltaTime < 300 && Math.abs(deltaY) < Math.abs(deltaX)) {
      if (deltaX > 0) {
        this.prev()
      } else {
        this.next()
      }
    }

    this.touchData = null
  }

  /**
   * 显示加载状态
   */
  private showLoading(): void {
    if (!this.overlayElement) return

    const container = this.overlayElement.querySelector('.pic-preview-container')
    if (!container) return

    const loading = document.createElement('div')
    loading.className = 'pic-preview-loading'
    loading.innerHTML = '加载中...'
    loading.style.cssText = `
      color: white;
      font-size: 18px;
      text-align: center;
    `

    container.appendChild(loading)
  }

  /**
   * 隐藏加载状态
   */
  private hideLoading(): void {
    if (!this.overlayElement) return

    const loading = this.overlayElement.querySelector('.pic-preview-loading')
    if (loading) {
      loading.remove()
    }
  }

  /**
   * 移除遮罩层
   */
  private removeOverlay(): void {
    if (!this.overlayElement) return
    
    this.overlayElement.style.opacity = '0'
    
    setTimeout(() => {
      if (this.overlayElement && this.overlayElement.remove) {
        this.overlayElement.remove()
        this.overlayElement = null
        this.imageElement = null
      }
    }, this.options.animationDuration)
  }

  /**
   * 销毁画廊
   */
  public destroy(): void {
    this.close()
    document.removeEventListener('keydown', this.handleKeydown.bind(this))
    
    // 移除图片点击事件
    this.images.forEach(item => {
      const newElement = item.element.cloneNode(true) as HTMLImageElement
      item.element.parentNode?.replaceChild(newElement, item.element)
    })
    
    this.images = []
  }
}