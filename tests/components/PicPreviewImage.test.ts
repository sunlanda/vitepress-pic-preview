import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import PicPreviewImage from '@/components/PicPreviewImage.vue'
import type { ImageItem } from '@/types'

describe('PicPreviewImage Component', () => {
  const mockImage: ImageItem = {
    src: 'test.jpg',
    alt: 'Test Image',
    element: document.createElement('img')
  }

  const defaultProps = {
    image: mockImage,
    loading: false,
    showZoomControls: true,
    zoomOptions: {
      min: 0.1,
      max: 5,
      step: 0.2
    }
  }

  beforeEach(() => {
    // Mock Image constructor
    global.Image = vi.fn(() => ({
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      src: '',
      onload: null,
      onerror: null
    })) as any

    // Mock getBoundingClientRect
    Element.prototype.getBoundingClientRect = vi.fn(() => ({
      x: 0,
      y: 0,
      width: 800,
      height: 600,
      top: 0,
      right: 800,
      bottom: 600,
      left: 0,
      toJSON: vi.fn()
    }))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('渲染', () => {
    it('应该渲染图片容器', () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      expect(wrapper.find('.pic-preview-image-container').exists()).toBe(true)
    })

    it('应该在加载时显示加载状态', () => {
      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          loading: true
        }
      })

      expect(wrapper.find('.pic-preview-loading').exists()).toBe(true)
    })

    it('应该渲染图片元素', () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      expect(img.exists()).toBe(true)
      expect(img.attributes('src')).toBe(mockImage.src)
      expect(img.attributes('alt')).toBe(mockImage.alt)
    })

    it('应该在启用时显示缩放控件', () => {
      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          showZoomControls: true
        }
      })

      expect(wrapper.find('.pic-preview-zoom-controls').exists()).toBe(true)
      expect(wrapper.find('[data-testid="zoom-in"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="zoom-out"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="zoom-reset"]').exists()).toBe(true)
    })

    it('应该在禁用时隐藏缩放控件', () => {
      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          showZoomControls: false
        }
      })

      expect(wrapper.find('.pic-preview-zoom-controls').exists()).toBe(false)
    })
  })

  describe('缩放功能', () => {
    it('应该处理缩放按钮点击', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      // 放大
      await wrapper.find('[data-testid="zoom-in"]').trigger('click')
      expect(wrapper.emitted('zoom')).toBeTruthy()
      expect(wrapper.emitted('zoom')![0][0]).toBeGreaterThan(1)

      // 缩小
      await wrapper.find('[data-testid="zoom-out"]').trigger('click')
      expect(wrapper.emitted('zoom')!.length).toBe(2)

      // 重置
      await wrapper.find('[data-testid="zoom-reset"]').trigger('click')
      expect(wrapper.emitted('zoom')!.length).toBe(3)
      expect(wrapper.emitted('zoom')![2][0]).toBe(1)
    })

    it('应该限制缩放范围', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          zoomOptions: {
            min: 0.5,
            max: 2,
            step: 0.2
          }
        }
      })

      const vm = wrapper.vm as any

      // 测试最小缩放限制
      vm.zoomState.scale = 0.5
      await wrapper.find('[data-testid="zoom-out"]').trigger('click')
      expect(wrapper.emitted('zoom')![0][0]).toBe(0.5) // 不应小于最小值

      // 测试最大缩放限制
      vm.zoomState.scale = 2
      await wrapper.find('[data-testid="zoom-in"]').trigger('click')
      expect(wrapper.emitted('zoom')![1][0]).toBe(2) // 不应大于最大值
    })

    it('应该处理双击缩放', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      await img.trigger('dblclick')

      expect(wrapper.emitted('zoom')).toBeTruthy()
    })

    it('应该处理滚轮缩放', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const container = wrapper.find('.pic-preview-image-container')
      
      // 向上滚动（放大）
      await container.trigger('wheel', {
        deltaY: -100,
        clientX: 400,
        clientY: 300
      })

      expect(wrapper.emitted('zoom')).toBeTruthy()
      expect(wrapper.emitted('zoom')![0][0]).toBeGreaterThan(1)
    })
  })

  describe('拖拽功能', () => {
    it('应该处理鼠标拖拽', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      
      // 开始拖拽
      await img.trigger('mousedown', {
        clientX: 100,
        clientY: 100
      })

      // 移动
      await img.trigger('mousemove', {
        clientX: 150,
        clientY: 150
      })

      // 结束拖拽
      await img.trigger('mouseup')

      const vm = wrapper.vm as any
      expect(vm.dragState.isDragging).toBe(false)
    })

    it('应该处理触摸拖拽', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      
      // 开始触摸
      await img.trigger('touchstart', {
        touches: [{ clientX: 100, clientY: 100 }]
      })

      // 移动
      await img.trigger('touchmove', {
        touches: [{ clientX: 150, clientY: 150 }]
      })

      // 结束触摸
      await img.trigger('touchend')

      const vm = wrapper.vm as any
      expect(vm.dragState.isDragging).toBe(false)
    })
  })

  describe('触摸手势', () => {
    it('应该处理双指缩放', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      
      // 开始双指触摸
      await img.trigger('touchstart', {
        touches: [
          { clientX: 100, clientY: 100 },
          { clientX: 200, clientY: 200 }
        ]
      })

      // 双指移动（缩放）
      await img.trigger('touchmove', {
        touches: [
          { clientX: 80, clientY: 80 },
          { clientX: 220, clientY: 220 }
        ]
      })

      expect(wrapper.emitted('zoom')).toBeTruthy()
    })

    it('应该处理单指滑动', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      
      // 单指触摸并快速滑动
      await img.trigger('touchstart', {
        touches: [{ clientX: 100, clientY: 100 }]
      })

      await img.trigger('touchmove', {
        touches: [{ clientX: 300, clientY: 100 }]
      })

      await img.trigger('touchend')

      const vm = wrapper.vm as any
      expect(vm.touchState.startDistance).toBe(0)
    })
  })

  describe('图片加载', () => {
    it('应该在图片加载完成时触发事件', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      await img.trigger('load')

      expect(wrapper.emitted('load')).toBeTruthy()
    })

    it('应该在图片加载失败时触发事件', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      await img.trigger('error')

      expect(wrapper.emitted('error')).toBeTruthy()
    })

    it('应该在图片变化时重置状态', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const vm = wrapper.vm as any
      
      // 修改状态
      vm.zoomState.scale = 2
      vm.zoomState.translateX = 100
      vm.zoomState.translateY = 100

      // 更换图片
      const newImage: ImageItem = {
        src: 'new-test.jpg',
        alt: 'New Test Image',
        element: document.createElement('img')
      }

      await wrapper.setProps({ image: newImage })

      // 状态应该重置
      expect(vm.zoomState.scale).toBe(1)
      expect(vm.zoomState.translateX).toBe(0)
      expect(vm.zoomState.translateY).toBe(0)
    })
  })

  describe('样式计算', () => {
    it('应该计算正确的图片变换样式', () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const vm = wrapper.vm as any
      
      // 设置变换状态
      vm.zoomState.scale = 1.5
      vm.zoomState.translateX = 50
      vm.zoomState.translateY = 30

      const style = vm.imageStyle
      expect(style.transform).toContain('scale(1.5)')
      expect(style.transform).toContain('translate(50px, 30px)')
    })

    it('应该根据缩放状态设置光标样式', () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const vm = wrapper.vm as any
      
      // 默认缩放时应该是放大光标
      vm.zoomState.scale = 1
      expect(vm.imageStyle.cursor).toBe('zoom-in')

      // 放大后应该是抓取光标
      vm.zoomState.scale = 1.5
      expect(vm.imageStyle.cursor).toBe('grab')

      // 拖拽时应该是抓取中光标
      vm.dragState.isDragging = true
      expect(vm.imageStyle.cursor).toBe('grabbing')
    })
  })

  describe('事件清理', () => {
    it('应该在组件卸载时清理事件监听器', () => {
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')
      
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      wrapper.unmount()

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function))
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function))
    })
  })

  describe('边界情况', () => {
    it('应该处理无效的图片数据', () => {
      const invalidImage = {
        src: '',
        alt: '',
        element: null as any
      }

      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          image: invalidImage
        }
      })

      expect(wrapper.find('img').exists()).toBe(true)
      expect(wrapper.find('img').attributes('src')).toBe('')
    })

    it('应该处理极端缩放值', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: {
          ...defaultProps,
          zoomOptions: {
            min: 0.01,
            max: 100,
            step: 0.2
          }
        }
      })

      const vm = wrapper.vm as any

      // 测试极小缩放
      vm.handleZoom(0.001, 0, 0)
      expect(vm.zoomState.scale).toBeGreaterThanOrEqual(0.01)

      // 测试极大缩放
      vm.handleZoom(1000, 0, 0)
      expect(vm.zoomState.scale).toBeLessThanOrEqual(100)
    })

    it('应该处理快速连续的事件', async () => {
      const wrapper = mount(PicPreviewImage, {
        props: defaultProps
      })

      const img = wrapper.find('img')
      
      // 快速连续点击缩放按钮
      for (let i = 0; i < 10; i++) {
        await img.trigger('dblclick')
      }

      // 应该正确处理所有事件
      expect(wrapper.emitted('zoom')).toBeTruthy()
      expect(wrapper.emitted('zoom')!.length).toBe(10)
    })
  })
})