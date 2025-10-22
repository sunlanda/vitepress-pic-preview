<template>
  <Teleport to="body">
    <Transition
      name="pic-preview-fade"
      @enter="onEnter"
      @leave="onLeave"
    >
      <div
        v-if="isVisible"
        ref="overlayRef"
        class="pic-preview-overlay"
        :style="overlayStyles"
        @click="handleOverlayClick"
      >
        <!-- 工具栏 -->
        <PicPreviewToolbar
          v-if="showToolbar"
          :download="options.download"
          @close="handleClose"
          @download="handleDownload"
        />

        <!-- 导航按钮 -->
        <PicPreviewNavigation
          v-if="showNavigation"
          :has-prev="hasPrev"
          :has-next="hasNext"
          @prev="handlePrev"
          @next="handleNext"
        />

        <!-- 图片容器 -->
        <div
          ref="containerRef"
          class="pic-preview-container"
          :style="containerStyles"
        >
          <PicPreviewImage
            v-if="currentImage"
            :image="currentImage"
            :zoom-options="options.zoom"
            :loading="isLoading"
            @zoom="handleZoom"
          />
        </div>

        <!-- 图片信息 -->
        <PicPreviewInfo
          v-if="showInfo"
          :current="currentIndex + 1"
          :total="images.length"
          :title="currentImage?.alt"
        />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import type { ImageItem, PicPreviewOptions, PicPreviewEvents } from '@/types'
import PicPreviewToolbar from './PicPreviewToolbar.vue'
import PicPreviewNavigation from './PicPreviewNavigation.vue'
import PicPreviewImage from './PicPreviewImage.vue'
import PicPreviewInfo from './PicPreviewInfo.vue'

/**
 * 组件属性定义
 */
interface Props {
  /** 是否显示 */
  visible: boolean
  /** 图片列表 */
  images: ImageItem[]
  /** 当前图片索引 */
  currentIndex: number
  /** 配置选项 */
  options: Required<PicPreviewOptions>
  /** 是否加载中 */
  loading?: boolean
}

/**
 * 组件事件定义
 */
interface Emits {
  (e: 'update:visible', visible: boolean): void
  (e: 'update:currentIndex', index: number): void
  (e: 'close'): void
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'download', image: ImageItem): void
  (e: 'zoom', scale: number): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<Emits>()

// 响应式引用
const overlayRef = ref<HTMLElement>()
const containerRef = ref<HTMLElement>()
const isVisible = ref(false)
const isLoading = ref(false)

// 计算属性
const currentImage = computed(() => props.images[props.currentIndex])

const hasPrev = computed(() => props.images.length > 1)
const hasNext = computed(() => props.images.length > 1)

const showToolbar = computed(() => props.options.download || true) // 总是显示关闭按钮
const showNavigation = computed(() => props.options.navigation && props.images.length > 1)
const showInfo = computed(() => props.options.showInfo && props.images.length > 0)

const overlayStyles = computed(() => ({
  background: props.options.background,
  zIndex: props.options.zIndex
}))

const containerStyles = computed(() => ({
  maxWidth: '90%',
  maxHeight: '90%'
}))

/**
 * 监听visible属性变化
 */
watch(
  () => props.visible,
  (newVisible) => {
    if (newVisible) {
      openPreview()
    } else {
      closePreview()
    }
  },
  { immediate: true }
)

/**
 * 监听当前索引变化
 */
watch(
  () => props.currentIndex,
  () => {
    isLoading.value = props.loading
  }
)

/**
 * 打开预览
 */
async function openPreview(): Promise<void> {
  isVisible.value = true
  isLoading.value = props.loading
  
  await nextTick()
  
  // 禁用页面滚动
  document.body.style.overflow = 'hidden'
  
  // 绑定键盘事件
  if (props.options.keyboard) {
    document.addEventListener('keydown', handleKeydown)
  }
}

/**
 * 关闭预览
 */
function closePreview(): void {
  isVisible.value = false
  
  // 恢复页面滚动
  document.body.style.overflow = ''
  
  // 移除键盘事件
  document.removeEventListener('keydown', handleKeydown)
}

/**
 * 处理遮罩层点击
 */
function handleOverlayClick(event: MouseEvent): void {
  if (event.target === overlayRef.value) {
    handleClose()
  }
}

/**
 * 处理关闭
 */
function handleClose(): void {
  emit('update:visible', false)
  emit('close')
}

/**
 * 处理上一张
 */
function handlePrev(): void {
  emit('prev')
}

/**
 * 处理下一张
 */
function handleNext(): void {
  emit('next')
}

/**
 * 处理下载
 */
function handleDownload(): void {
  if (currentImage.value) {
    emit('download', currentImage.value)
  }
}

/**
 * 处理缩放
 */
function handleZoom(scale: number): void {
  emit('zoom', scale)
}

/**
 * 处理键盘事件
 */
function handleKeydown(event: KeyboardEvent): void {
  if (!isVisible.value) return

  switch (event.key) {
    case 'Escape':
      if (props.options.escClose) {
        event.preventDefault()
        handleClose()
      }
      break
    case 'ArrowLeft':
      event.preventDefault()
      handlePrev()
      break
    case 'ArrowRight':
      event.preventDefault()
      handleNext()
      break
  }
}

/**
 * 进入动画
 */
function onEnter(el: Element): void {
  const element = el as HTMLElement
  element.style.opacity = '0'
  
  requestAnimationFrame(() => {
    element.style.transition = `opacity ${props.options.animationDuration}ms ease`
    element.style.opacity = '1'
  })
}

/**
 * 离开动画
 */
function onLeave(el: Element): void {
  const element = el as HTMLElement
  element.style.transition = `opacity ${props.options.animationDuration}ms ease`
  element.style.opacity = '0'
}

/**
 * 组件卸载时清理
 */
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.pic-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.pic-preview-container {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pic-preview-fade-enter-active,
.pic-preview-fade-leave-active {
  transition: opacity 0.3s ease;
}

.pic-preview-fade-enter-from,
.pic-preview-fade-leave-to {
  opacity: 0;
}
</style>