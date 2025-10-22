<template>
  <div class="pic-preview-image-wrapper">
    <!-- 加载状态 -->
    <div v-if="loading" class="pic-preview-loading">
      <div class="loading-spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>

    <!-- 图片元素 -->
    <img
      v-else
      ref="imageRef"
      class="pic-preview-image"
      :src="image.src"
      :alt="image.alt"
      :style="imageStyles"
      @load="handleImageLoad"
      @error="handleImageError"
      @mousedown="handleMouseDown"
      @wheel="handleWheel"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    />

    <!-- 缩放控制 -->
    <div v-if="!loading && showZoomControls" class="pic-preview-zoom-controls">
      <button
        class="zoom-btn zoom-out"
        :disabled="zoomState.scale <= zoomOptions.min"
        @click="zoomOut"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
      </button>
      
      <span class="zoom-level">{{ Math.round(zoomState.scale * 100) }}%</span>
      
      <button
        class="zoom-btn zoom-in"
        :disabled="zoomState.scale >= zoomOptions.max"
        @click="zoomIn"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
          <line x1="11" y1="8" x2="11" y2="14"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
      </button>
      
      <button
        class="zoom-btn zoom-reset"
        :disabled="zoomState.scale === 1"
        @click="resetZoom"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 7v6h6"/>
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch, nextTick } from 'vue'
import type { ImageItem, ZoomState } from '@/types'
import { clamp, throttle, getTouchCoordinates, getDistance } from '@/utils'

/**
 * 图片组件属性
 */
interface Props {
  /** 图片信息 */
  image: ImageItem
  /** 缩放配置 */
  zoomOptions: {
    min: number
    max: number
    step: number
  }
  /** 是否加载中 */
  loading: boolean
  /** 是否显示缩放控制 */
  showZoomControls?: boolean
}

/**
 * 图片组件事件
 */
interface Emits {
  (e: 'zoom', scale: number): void
  (e: 'load'): void
  (e: 'error'): void
}

const props = withDefaults(defineProps<Props>(), {
  showZoomControls: true
})

const emit = defineEmits<Emits>()

// 响应式引用
const imageRef = ref<HTMLImageElement>()

// 缩放状态
const zoomState = reactive<ZoomState>({
  scale: 1,
  translateX: 0,
  translateY: 0,
  isDragging: false
})

// 触摸状态
const touchState = reactive({
  initialDistance: 0,
  initialScale: 1,
  lastTouchTime: 0,
  touchCount: 0
})

// 计算属性
const imageStyles = computed(() => ({
  transform: `translate(${zoomState.translateX}px, ${zoomState.translateY}px) scale(${zoomState.scale})`,
  cursor: zoomState.scale > 1 ? (zoomState.isDragging ? 'grabbing' : 'grab') : 'zoom-in',
  transition: zoomState.isDragging ? 'none' : 'transform 0.3s ease'
}))

/**
 * 监听图片变化，重置缩放状态
 */
watch(
  () => props.image.src,
  () => {
    resetZoom()
  }
)

/**
 * 处理图片加载完成
 */
function handleImageLoad(): void {
  emit('load')
}

/**
 * 处理图片加载错误
 */
function handleImageError(): void {
  emit('error')
}

/**
 * 放大图片
 */
function zoomIn(): void {
  const newScale = clamp(
    zoomState.scale + props.zoomOptions.step,
    props.zoomOptions.min,
    props.zoomOptions.max
  )
  setZoom(newScale)
}

/**
 * 缩小图片
 */
function zoomOut(): void {
  const newScale = clamp(
    zoomState.scale - props.zoomOptions.step,
    props.zoomOptions.min,
    props.zoomOptions.max
  )
  setZoom(newScale)
}

/**
 * 重置缩放
 */
function resetZoom(): void {
  zoomState.scale = 1
  zoomState.translateX = 0
  zoomState.translateY = 0
  zoomState.isDragging = false
  emit('zoom', 1)
}

/**
 * 设置缩放比例
 */
function setZoom(scale: number, centerX?: number, centerY?: number): void {
  const oldScale = zoomState.scale
  zoomState.scale = scale

  // 如果提供了中心点，调整平移以保持中心点位置
  if (centerX !== undefined && centerY !== undefined && imageRef.value) {
    const rect = imageRef.value.getBoundingClientRect()
    const imageX = centerX - rect.left - rect.width / 2
    const imageY = centerY - rect.top - rect.height / 2
    
    const scaleDiff = scale - oldScale
    zoomState.translateX -= imageX * scaleDiff
    zoomState.translateY -= imageY * scaleDiff
  }

  // 如果缩放比例为1，重置平移
  if (scale === 1) {
    zoomState.translateX = 0
    zoomState.translateY = 0
  }

  emit('zoom', scale)
}

/**
 * 处理鼠标按下事件
 */
function handleMouseDown(event: MouseEvent): void {
  // 左键单击放大，右键或中键拖拽
  if (event.button === 0) {
    if (zoomState.scale === 1) {
      // 单击放大
      const rect = imageRef.value!.getBoundingClientRect()
      const centerX = event.clientX
      const centerY = event.clientY
      setZoom(2, centerX, centerY)
      return
    }
  }

  // 拖拽逻辑
  if (zoomState.scale <= 1) return

  event.preventDefault()
  zoomState.isDragging = true

  const startX = event.clientX - zoomState.translateX
  const startY = event.clientY - zoomState.translateY

  const handleMouseMove = throttle((e: MouseEvent) => {
    if (!zoomState.isDragging) return
    
    zoomState.translateX = e.clientX - startX
    zoomState.translateY = e.clientY - startY
  }, 16)

  const handleMouseUp = () => {
    zoomState.isDragging = false
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

/**
 * 处理滚轮事件
 */
function handleWheel(event: WheelEvent): void {
  event.preventDefault()
  
  const delta = event.deltaY > 0 ? -props.zoomOptions.step : props.zoomOptions.step
  const newScale = clamp(
    zoomState.scale + delta,
    props.zoomOptions.min,
    props.zoomOptions.max
  )
  
  setZoom(newScale, event.clientX, event.clientY)
}

/**
 * 处理触摸开始事件
 */
function handleTouchStart(event: TouchEvent): void {
  touchState.touchCount = event.touches.length

  if (event.touches.length === 1) {
    // 单指触摸 - 检测双击
    const now = Date.now()
    if (now - touchState.lastTouchTime < 300) {
      // 双击放大/缩小
      if (zoomState.scale === 1) {
        const touch = event.touches[0]
        setZoom(2, touch.clientX, touch.clientY)
      } else {
        resetZoom()
      }
    }
    touchState.lastTouchTime = now
  } else if (event.touches.length === 2) {
    // 双指触摸 - 准备缩放
    const touch1 = event.touches[0]
    const touch2 = event.touches[1]
    touchState.initialDistance = getDistance(
      { x: touch1.clientX, y: touch1.clientY },
      { x: touch2.clientX, y: touch2.clientY }
    )
    touchState.initialScale = zoomState.scale
  }
}

/**
 * 处理触摸移动事件
 */
function handleTouchMove(event: TouchEvent): void {
  event.preventDefault()

  if (event.touches.length === 1 && zoomState.scale > 1) {
    // 单指拖拽
    const touch = event.touches[0]
    // 这里需要实现拖拽逻辑，类似鼠标拖拽
  } else if (event.touches.length === 2) {
    // 双指缩放
    const touch1 = event.touches[0]
    const touch2 = event.touches[1]
    const currentDistance = getDistance(
      { x: touch1.clientX, y: touch1.clientY },
      { x: touch2.clientX, y: touch2.clientY }
    )
    
    if (touchState.initialDistance > 0) {
      const scaleChange = currentDistance / touchState.initialDistance
      const newScale = clamp(
        touchState.initialScale * scaleChange,
        props.zoomOptions.min,
        props.zoomOptions.max
      )
      
      // 计算缩放中心点
      const centerX = (touch1.clientX + touch2.clientX) / 2
      const centerY = (touch1.clientY + touch2.clientY) / 2
      
      setZoom(newScale, centerX, centerY)
    }
  }
}

/**
 * 处理触摸结束事件
 */
function handleTouchEnd(event: TouchEvent): void {
  touchState.touchCount = event.touches.length
  
  if (event.touches.length === 0) {
    touchState.initialDistance = 0
    touchState.initialScale = 1
  }
}
</script>

<style scoped>
.pic-preview-image-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.pic-preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

.pic-preview-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  gap: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  font-size: 16px;
  opacity: 0.8;
}

.pic-preview-zoom-controls {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 24px;
  padding: 8px 16px;
  backdrop-filter: blur(10px);
}

.zoom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.zoom-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.zoom-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.zoom-level {
  color: white;
  font-size: 14px;
  font-weight: 500;
  min-width: 50px;
  text-align: center;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .pic-preview-zoom-controls {
    bottom: 10px;
    padding: 6px 12px;
  }

  .zoom-btn {
    width: 28px;
    height: 28px;
  }

  .zoom-level {
    font-size: 12px;
    min-width: 40px;
  }
}
</style>