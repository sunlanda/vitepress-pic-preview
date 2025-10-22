import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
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
} from '@/utils'
import { DEFAULT_OPTIONS } from '@/types'

describe('Utils', () => {
  describe('mergeOptions', () => {
    it('应该正确合并配置选项', () => {
      const userOptions = { navigation: false, download: true }
      const result = mergeOptions(userOptions, DEFAULT_OPTIONS)
      
      expect(result.navigation).toBe(false)
      expect(result.download).toBe(true)
      expect(result.escClose).toBe(DEFAULT_OPTIONS.escClose)
    })

    it('应该处理嵌套对象合并', () => {
      const result = mergeOptions({
        zoom: { min: 0.5 }
      }, DEFAULT_OPTIONS)
      
      expect(result.zoom.min).toBe(0.5)
      expect(result.zoom.max).toBe(DEFAULT_OPTIONS.zoom.max)
    })
  })

  describe('getImageItems', () => {
    beforeEach(() => {
      document.body.innerHTML = ''
    })

    it('应该获取容器内的图片元素', () => {
      const container = document.createElement('div')
      const img1 = document.createElement('img')
      const img2 = document.createElement('img')
      
      img1.src = 'test1.jpg'
      img1.alt = 'Test 1'
      img2.src = 'test2.jpg'
      img2.alt = 'Test 2'
      
      container.appendChild(img1)
      container.appendChild(img2)
      document.body.appendChild(container)

      const items = getImageItems('img', container)
      
      expect(items).toHaveLength(2)
      expect(items[0].src).toBe('test1.jpg')
      expect(items[0].alt).toBe('Test 1')
      expect(items[1].src).toBe('test2.jpg')
      expect(items[1].alt).toBe('Test 2')
    })

    it('应该过滤掉无效的图片', () => {
      const container = document.createElement('div')
      const img1 = document.createElement('img')
      const img2 = document.createElement('img')
      
      img1.src = 'test1.jpg'
      // img2 没有 src
      
      container.appendChild(img1)
      container.appendChild(img2)
      document.body.appendChild(container)

      const items = getImageItems('img', container)
      
      expect(items).toHaveLength(1)
      expect(items[0].src).toContain('test1.jpg')
    })
  })

  describe('preloadImage', () => {
    it('应该成功预加载图片', async () => {
      const mockImage = {
        addEventListener: vi.fn((event, callback) => {
          if (event === 'load') {
            setTimeout(callback, 10)
          }
        }),
        removeEventListener: vi.fn(),
        src: ''
      }

      // Mock Image constructor
      global.Image = vi.fn(() => mockImage) as any

      const promise = preloadImage('test.jpg')
      expect(mockImage.src).toBe('test.jpg')
      
      await expect(promise).resolves.toBeUndefined()
    })

    it('应该处理图片加载失败', async () => {
      const mockImage = {
        addEventListener: vi.fn((event, callback) => {
          if (event === 'error') {
            setTimeout(callback, 10)
          }
        }),
        removeEventListener: vi.fn(),
        src: ''
      }

      global.Image = vi.fn(() => mockImage) as any

      await expect(preloadImage('invalid.jpg')).rejects.toThrow()
    })
  })

  describe('downloadImage', () => {
    beforeEach(() => {
      // Mock createElement and appendChild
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

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('应该创建下载链接并触发下载', () => {
      downloadImage('test.jpg', 'test-image')
      
      expect(document.createElement).toHaveBeenCalledWith('a')
      expect(document.body.appendChild).toHaveBeenCalled()
      expect(document.body.removeChild).toHaveBeenCalled()
    })
  })

  describe('getFilenameFromUrl', () => {
    it('应该从URL中提取文件名', () => {
      expect(getFilenameFromUrl('https://example.com/path/image.jpg')).toBe('image.jpg')
      expect(getFilenameFromUrl('https://example.com/path/image.png?v=1')).toBe('image.png')
      expect(getFilenameFromUrl('image.gif')).toBe('image.gif')
    })

    it('应该处理没有文件名的URL', () => {
      expect(getFilenameFromUrl('https://example.com/')).toBe('image')
      expect(getFilenameFromUrl('')).toBe('image')
    })
  })

  describe('debounce', () => {
    it('应该延迟执行函数', async () => {
      const fn = vi.fn()
      const debouncedFn = debounce(fn, 100)
      
      debouncedFn()
      debouncedFn()
      debouncedFn()
      
      expect(fn).not.toHaveBeenCalled()
      
      await new Promise(resolve => setTimeout(resolve, 150))
      expect(fn).toHaveBeenCalledTimes(1)
    })
  })

  describe('throttle', () => {
    it('应该限制函数执行频率', async () => {
      const fn = vi.fn()
      const throttledFn = throttle(fn, 100)
      
      throttledFn()
      throttledFn()
      throttledFn()
      
      expect(fn).toHaveBeenCalledTimes(1)
      
      await new Promise(resolve => setTimeout(resolve, 150))
      throttledFn()
      expect(fn).toHaveBeenCalledTimes(2)
    })
  })

  describe('getBoundingRect', () => {
    it('应该获取元素的位置信息', () => {
      const element = document.createElement('div')
      const mockRect = {
        top: 10,
        left: 20,
        width: 100,
        height: 50,
        right: 120,
        bottom: 60
      }
      
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(mockRect as DOMRect)
      
      const rect = getBoundingRect(element)
      expect(rect).toEqual(mockRect)
    })
  })

  describe('isMobile', () => {
    it('应该检测移动设备', () => {
      // Mock user agent
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
        configurable: true
      })
      
      expect(isMobile()).toBe(true)
    })

    it('应该检测桌面设备', () => {
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        configurable: true
      })
      
      expect(isMobile()).toBe(false)
    })
  })

  describe('getTouchCoordinates', () => {
    it('应该获取触摸坐标', () => {
      const mockTouch = { clientX: 100, clientY: 200 }
      const mockEvent = {
        touches: [mockTouch]
      } as unknown as TouchEvent
      
      const coords = getTouchCoordinates(mockEvent)
      expect(coords).toEqual({ x: 100, y: 200 })
    })

    it('应该处理没有触摸点的情况', () => {
      const mockEvent = { touches: [], changedTouches: [] } as unknown as TouchEvent
      
      const coords = getTouchCoordinates(mockEvent)
      expect(coords).toEqual({ x: 0, y: 0 })
    })
  })

  describe('getDistance', () => {
    it('应该计算两点间距离', () => {
      const point1 = { x: 0, y: 0 }
      const point2 = { x: 3, y: 4 }
      
      const distance = getDistance(point1.x, point1.y, point2.x, point2.y)
      expect(distance).toBe(5) // 3-4-5 直角三角形
    })
  })

  describe('clamp', () => {
    it('应该限制数值范围', () => {
      expect(clamp(5, 0, 10)).toBe(5)
      expect(clamp(-5, 0, 10)).toBe(0)
      expect(clamp(15, 0, 10)).toBe(10)
    })
  })

  describe('generateId', () => {
    it('应该生成唯一ID', () => {
      const id1 = generateId()
      const id2 = generateId()
      
      expect(id1).toMatch(/^pic-preview-\d+-[a-z0-9]+$/)
      expect(id2).toMatch(/^pic-preview-\d+-[a-z0-9]+$/)
      expect(id1).not.toBe(id2)
    })
  })
})