import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Gallery } from '@/core/gallery'
import { DEFAULT_OPTIONS } from '@/types'
import type { PicPreviewEvents } from '@/types'

describe('Gallery', () => {
  let container: HTMLElement
  let gallery: Gallery
  let mockEvents: PicPreviewEvents

  beforeEach(() => {
    // 设置DOM环境
    document.body.innerHTML = ''
    container = document.createElement('div')
    document.body.appendChild(container)

    // 创建测试图片
    const img1 = document.createElement('img')
    img1.src = 'test1.jpg'
    img1.alt = 'Test Image 1'
    
    const img2 = document.createElement('img')
    img2.src = 'test2.jpg'
    img2.alt = 'Test Image 2'
    
    container.appendChild(img1)
    container.appendChild(img2)

    // Mock事件
    mockEvents = {
      onOpen: vi.fn(),
      onClose: vi.fn(),
      onChange: vi.fn(),
      onDownload: vi.fn(),
      onZoom: vi.fn()
    }

    // Mock Image constructor for preloading
    global.Image = vi.fn(() => ({
      addEventListener: vi.fn((event, callback) => {
        if (event === 'load') {
          setTimeout(callback, 10)
        }
      }),
      removeEventListener: vi.fn(),
      src: ''
    })) as any

    gallery = new Gallery(container, DEFAULT_OPTIONS, mockEvents)
  })

  afterEach(() => {
    gallery.destroy()
    vi.restoreAllMocks()
  })

  describe('初始化', () => {
    it('应该正确初始化画廊', () => {
      expect(gallery.images).toHaveLength(2)
      expect(gallery.currentIndex).toBe(0)
      expect(gallery.isOpen).toBe(false)
    })

    it('应该正确获取图片信息', () => {
      expect(gallery.images[0].src).toBe('test1.jpg')
      expect(gallery.images[0].alt).toBe('Test Image 1')
      expect(gallery.images[1].src).toBe('test2.jpg')
      expect(gallery.images[1].alt).toBe('Test Image 2')
    })
  })

  describe('打开和关闭', () => {
    it('应该能够打开指定索引的图片', async () => {
      await gallery.open(1)
      
      expect(gallery.isOpen).toBe(true)
      expect(gallery.currentIndex).toBe(1)
      expect(mockEvents.onOpen).toHaveBeenCalledWith(gallery.images[1], 1)
    })

    it('应该能够关闭画廊', async () => {
      await gallery.open(0)
      gallery.close()
      
      expect(gallery.isOpen).toBe(false)
      expect(mockEvents.onClose).toHaveBeenCalled()
    })

    it('应该忽略无效的索引', async () => {
      await gallery.open(-1)
      expect(gallery.isOpen).toBe(false)
      
      await gallery.open(10)
      expect(gallery.isOpen).toBe(false)
    })
  })

  describe('导航功能', () => {
    beforeEach(async () => {
      await gallery.open(0)
    })

    it('应该能够切换到下一张图片', async () => {
      gallery.next()
      
      expect(gallery.currentIndex).toBe(1)
      expect(mockEvents.onChange).toHaveBeenCalledWith(gallery.images[1], 1)
    })

    it('应该能够切换到上一张图片', async () => {
      gallery.next() // 先到第二张
      gallery.prev() // 再回到第一张
      
      expect(gallery.currentIndex).toBe(0)
    })

    it('应该支持循环导航', async () => {
      gallery.next() // 到第二张
      gallery.next() // 应该循环到第一张
      
      expect(gallery.currentIndex).toBe(0)
    })

    it('应该能够跳转到指定图片', async () => {
      await gallery.goTo(1)
      
      expect(gallery.currentIndex).toBe(1)
      expect(mockEvents.onChange).toHaveBeenCalledWith(gallery.images[1], 1)
    })
  })

  describe('缩放功能', () => {
    beforeEach(async () => {
      await gallery.open(0)
    })

    it('应该能够放大图片', () => {
      gallery.zoomIn()
      expect(mockEvents.onZoom).toHaveBeenCalled()
    })

    it('应该能够缩小图片', () => {
      gallery.zoomIn() // 先放大
      gallery.zoomOut() // 再缩小
      expect(mockEvents.onZoom).toHaveBeenCalledTimes(2)
    })

    it('应该能够重置缩放', () => {
      gallery.zoomIn()
      gallery.resetZoom()
      expect(mockEvents.onZoom).toHaveBeenCalledWith(1)
    })
  })

  describe('下载功能', () => {
    beforeEach(async () => {
      await gallery.open(0)
      
      // Mock download functionality
      const mockLink = {
        href: '',
        download: '',
        click: vi.fn(),
        style: { display: '' }
      }
      
      vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any)
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockLink as any)
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockLink as any)
    })

    it('应该能够下载当前图片', () => {
      gallery.download()
      
      expect(mockEvents.onDownload).toHaveBeenCalledWith(gallery.images[0])
      expect(document.createElement).toHaveBeenCalledWith('a')
    })
  })

  describe('键盘事件', () => {
    beforeEach(async () => {
      await gallery.open(0)
    })

    it('应该响应ESC键关闭画廊', () => {
      const escEvent = new KeyboardEvent('keydown', { key: 'Escape' })
      document.dispatchEvent(escEvent)
      
      expect(gallery.isOpen).toBe(false)
    })

    it('应该响应左右箭头键导航', () => {
      const rightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight' })
      document.dispatchEvent(rightEvent)
      
      expect(gallery.currentIndex).toBe(1)
      
      const leftEvent = new KeyboardEvent('keydown', { key: 'ArrowLeft' })
      document.dispatchEvent(leftEvent)
      
      expect(gallery.currentIndex).toBe(0)
    })

    it('应该响应缩放快捷键', () => {
      const plusEvent = new KeyboardEvent('keydown', { key: '+' })
      document.dispatchEvent(plusEvent)
      
      expect(mockEvents.onZoom).toHaveBeenCalled()
      
      const minusEvent = new KeyboardEvent('keydown', { key: '-' })
      document.dispatchEvent(minusEvent)
      
      expect(mockEvents.onZoom).toHaveBeenCalledTimes(2)
      
      const resetEvent = new KeyboardEvent('keydown', { key: '0' })
      document.dispatchEvent(resetEvent)
      
      expect(mockEvents.onZoom).toHaveBeenCalledWith(1)
    })
  })

  describe('刷新图片', () => {
    it('应该能够刷新图片列表', () => {
      // 添加新图片
      const img3 = document.createElement('img')
      img3.src = 'test3.jpg'
      img3.alt = 'Test Image 3'
      container.appendChild(img3)
      
      gallery.refreshImages()
      
      expect(gallery.images).toHaveLength(3)
      expect(gallery.images[2].src).toBe('test3.jpg')
    })
  })

  describe('销毁', () => {
    it('应该能够正确销毁画廊', () => {
      // const _initialImageCount = gallery.images.length
      
      gallery.destroy()
      
      expect(gallery.images).toHaveLength(0)
      expect(gallery.isOpen).toBe(false)
    })
  })

  describe('边界情况', () => {
    it('应该处理空容器', () => {
      const emptyContainer = document.createElement('div')
      const emptyGallery = new Gallery(emptyContainer, DEFAULT_OPTIONS)
      
      expect(emptyGallery.images).toHaveLength(0)
      
      emptyGallery.destroy()
    })

    it('应该处理单张图片的情况', () => {
      const singleContainer = document.createElement('div')
      const img = document.createElement('img')
      img.src = 'single.jpg'
      singleContainer.appendChild(img)
      
      const singleGallery = new Gallery(singleContainer, DEFAULT_OPTIONS)
      
      expect(singleGallery.images).toHaveLength(1)
      
      singleGallery.destroy()
    })

    it('应该在画廊关闭时忽略键盘事件', () => {
      const escEvent = new KeyboardEvent('keydown', { key: 'Escape' })
      document.dispatchEvent(escEvent)
      
      // 画廊未打开，应该不会触发关闭事件
      expect(mockEvents.onClose).not.toHaveBeenCalled()
    })
  })
})