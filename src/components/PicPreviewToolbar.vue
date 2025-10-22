<template>
  <div class="pic-preview-toolbar">
    <!-- 下载按钮 -->
    <button
      v-if="download"
      class="pic-preview-btn pic-preview-btn-download"
      title="下载图片"
      @click="handleDownload"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7,10 12,15 17,10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
    </button>

    <!-- 关闭按钮 -->
    <button
      class="pic-preview-btn pic-preview-btn-close"
      title="关闭"
      @click="handleClose"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * 工具栏组件属性
 */
interface Props {
  /** 是否显示下载按钮 */
  download: boolean
}

/**
 * 工具栏组件事件
 */
interface Emits {
  (e: 'close'): void
  (e: 'download'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * 处理关闭事件
 */
function handleClose(): void {
  emit('close')
}

/**
 * 处理下载事件
 */
function handleDownload(): void {
  emit('download')
}
</script>

<style scoped>
.pic-preview-toolbar {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  z-index: 10001;
}

.pic-preview-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.pic-preview-btn:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}

.pic-preview-btn:active {
  transform: scale(0.95);
}

.pic-preview-btn svg {
  width: 20px;
  height: 20px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .pic-preview-toolbar {
    top: 10px;
    right: 10px;
    gap: 8px;
  }

  .pic-preview-btn {
    width: 40px;
    height: 40px;
  }

  .pic-preview-btn svg {
    width: 18px;
    height: 18px;
  }
}
</style>