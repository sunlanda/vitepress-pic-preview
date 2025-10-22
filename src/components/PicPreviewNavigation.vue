<template>
  <div class="pic-preview-navigation">
    <!-- 上一张按钮 -->
    <button
      v-if="hasPrev"
      class="pic-preview-nav pic-preview-nav-prev"
      title="上一张 (←)"
      @click="handlePrev"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15,18 9,12 15,6"/>
      </svg>
    </button>

    <!-- 下一张按钮 -->
    <button
      v-if="hasNext"
      class="pic-preview-nav pic-preview-nav-next"
      title="下一张 (→)"
      @click="handleNext"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="9,18 15,12 9,6"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * 导航组件属性
 */
interface Props {
  /** 是否有上一张 */
  hasPrev: boolean
  /** 是否有下一张 */
  hasNext: boolean
}

/**
 * 导航组件事件
 */
interface Emits {
  (e: 'prev'): void
  (e: 'next'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

/**
 * 处理上一张事件
 */
function handlePrev(): void {
  emit('prev')
}

/**
 * 处理下一张事件
 */
function handleNext(): void {
  emit('next')
}
</script>

<style scoped>
.pic-preview-navigation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10000;
}

.pic-preview-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: rgba(0, 0, 0, 0.3);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  pointer-events: auto;
  backdrop-filter: blur(10px);
  opacity: 0.7;
}

.pic-preview-nav:hover {
  background: rgba(0, 0, 0, 0.6);
  opacity: 1;
  transform: translateY(-50%) scale(1.1);
}

.pic-preview-nav:active {
  transform: translateY(-50%) scale(0.95);
}

.pic-preview-nav-prev {
  left: 20px;
}

.pic-preview-nav-next {
  right: 20px;
}

.pic-preview-nav svg {
  width: 24px;
  height: 24px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .pic-preview-nav {
    width: 50px;
    height: 50px;
    opacity: 0.8;
  }

  .pic-preview-nav-prev {
    left: 10px;
  }

  .pic-preview-nav-next {
    right: 10px;
  }

  .pic-preview-nav svg {
    width: 20px;
    height: 20px;
  }
}

/* 触摸设备隐藏导航按钮（通过手势导航） */
@media (hover: none) and (pointer: coarse) {
  .pic-preview-nav {
    opacity: 0.5;
  }

  .pic-preview-nav:hover {
    opacity: 0.8;
  }
}
</style>