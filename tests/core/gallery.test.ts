import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Gallery } from '@/core/gallery'
import { DEFAULT_OPTIONS } from '@/types'
import type { PicPreviewEvents } from '@/types'

// Mock DOM environment
Object.defineProperty(window, 'getComputedStyle', {
  value: () => ({
    getPropertyValue: () => ''
  })
})

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16))
global.cancelAnimationFrame = vi.fn()

describe('Gallery', () => {
  let container: HTMLElement
  let gallery: Gallery
  let mockEvents: PicPreviewEvents

  beforeEach(() => {
    // 设置DOM环境
    document.body.innerHTML = ''
    container = document.createElement('div')
    container.style.width = '800px'
    container.style.height = '600px'
    document.body.appendChild(container)

    // 创建测试图片
    const img1 = document.createElement('img')
    img1.src = 'test1.jpg'
    img1.alt = 'Test Image 1'
    img1.width = 400
    img1.height = 300
    
    const img2 = document.createElement('img')
    img2.src = 'test2.jpg'
    img2.alt = 'Test Image 2'
    img2.width = 500
    img2.height = 400
    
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
    global.Image = vi.fn(() => {
      const img = {
        addEventListener: vi.fn((event, callback) => {
          if (event === 'load') {
            setTimeout(() => {
              img.width = 800
              img.height = 600
              callback()
            }, 10)
          }
        }),
        removeEventListener: vi.fn(),
        src: '',
        width: 0,
        height: 0,
        complete: true,
        naturalWidth: 800,
        naturalHeight: 600
      }
      return img
    }) as any

    // Mock URL.createObjectURL
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
    global.URL.revokeObjectURL = vi.fn()

    gallery = new Gallery(container, DEFAULT_OPTIONS, mockEvents)
  })

  afterEach(() => {
    if (gallery) {
      gallery.destroy()
    }
    vi.restoreAllMocks()
    document.body.innerHTML = ''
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
      const initialImageCount = gallery.images.length
      expect(initialImageCount).toBeGreaterThan(0)
      
      gallery.destroy()
      
      expect(gallery.images).toHaveLength(0)
      expect(gallery.isOpen).toBe(false)
    })
  })

  describe('边界情况', () => {
    it('应该处理空容器', () => {
      const emptyContainer = document.createElement('div')
      document.body.appendChild(emptyContainer)
      
      const emptyGallery = new Gallery(emptyContainer, DEFAULT_OPTIONS, {})
      
      expect(emptyGallery.images).toHaveLength(0)
      expect(emptyGallery.currentIndex).toBe(0)
      expect(emptyGallery.isOpen).toBe(false)
      
      emptyGallery.destroy()
    })

    it('应该处理无效的索引', async () => {
       // goTo 方法对无效索引会静默返回，不会抛出错误
       await gallery.goTo(-1)
       expect(gallery.currentIndex).toBe(0) // 应该保持原来的索引
       
       await gallery.goTo(999)
       expect(gallery.currentIndex).toBe(0) // 应该保持原来的索引
     })

    it('应该处理重复打开', async () => {
      await gallery.open(0)
      expect(gallery.isOpen).toBe(true)
      
      // 重复打开应该不会出错
      await gallery.open(0)
      expect(gallery.isOpen).toBe(true)
      
      gallery.close()
    })

    it('应该处理重复关闭', () => {
      gallery.close()
      expect(gallery.isOpen).toBe(false)
      
      // 重复关闭应该不会出错
      gallery.close()
      expect(gallery.isOpen).toBe(false)
    })
  })
})