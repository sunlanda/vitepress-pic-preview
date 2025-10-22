<template>
  <div class="pic-preview-info">
    <div class="info-content">
      <!-- 图片标题 -->
      <div v-if="title" class="info-title">
        {{ title }}
      </div>
      
      <!-- 图片计数 -->
      <div class="info-counter">
        {{ current }} / {{ total }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 信息组件属性
 */
interface Props {
  /** 当前图片序号 */
  current: number
  /** 图片总数 */
  total: number
  /** 图片标题 */
  title?: string
}

defineProps<Props>()
</script>

<style scoped>
.pic-preview-info {
  position: absolute;
  bottom: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: center;
  z-index: 10001;
}

.info-content {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  padding: 12px 20px;
  backdrop-filter: blur(10px);
  text-align: center;
  max-width: 80%;
}

.info-title {
  color: white;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
  word-break: break-word;
  line-height: 1.4;
}

.info-counter {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 400;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .pic-preview-info {
    bottom: 10px;
    left: 10px;
    right: 10px;
  }

  .info-content {
    padding: 8px 16px;
    max-width: 90%;
  }

  .info-title {
    font-size: 14px;
  }

  .info-counter {
    font-size: 12px;
  }
}
</style>