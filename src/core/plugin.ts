import type { App } from 'vue'
import type { 
  PicPreviewOptions, 
  PicPreviewInstance, 
  PicPreviewPlugin,
  PicPreviewEvents 
} from '@/types'
import { Gallery } from './gallery'
import { mergeOptions, generateId } from '@/utils'
import { DEFAULT_OPTIONS } from '@/types'

/**
 * 插件实例管理器
 */
class PicPreviewManager {
  private instances: Map<string, Gallery> = new Map()
  private globalOptions: Required<PicPreviewOptions> = DEFAULT_OPTIONS

  /**
   * 设置全局配置
   */
  public setGlobalOptions(options: Partial<PicPreviewOptions>): void {
    this.globalOptions = mergeOptions(options, this.globalOptions)
  }

  /**
   * 创建画廊实例
   */
  public create(
    container: HTMLElement | string,
    options: Partial<PicPreviewOptions> = {},
    events: PicPreviewEvents = {}
  ): PicPreviewInstance {
    const containerElement = typeof container === 'string' 
      ? document.querySelector(container) as HTMLElement
      : container

    if (!containerElement) {
      throw new Error('Container element not found')
    }

    const mergedOptions = mergeOptions(options, this.globalOptions)
    const instanceId = generateId()
    
    const gallery = new Gallery(containerElement, mergedOptions, events)
    this.instances.set(instanceId, gallery)

    return {
      id: instanceId,
      open: gallery.open.bind(gallery),
      close: gallery.close.bind(gallery),
      next: gallery.next.bind(gallery),
      prev: gallery.prev.bind(gallery),
      goTo: gallery.goTo.bind(gallery),
      download: gallery.download.bind(gallery),
      destroy: () => {
        gallery.destroy()
        this.instances.delete(instanceId)
      },
      updateOptions: (_options: Partial<PicPreviewOptions>) => {
        // 暂时不支持动态更新配置
        console.warn('updateOptions is not implemented yet')
      },
      refresh: () => {
        gallery.refreshImages()
      }
    }
  }

  /**
   * 获取实例
   */
  public getInstance(id: string): Gallery | undefined {
    return this.instances.get(id)
  }

  /**
   * 销毁所有实例
   */
  public destroyAll(): void {
    this.instances.forEach(instance => instance.destroy())
    this.instances.clear()
  }

  /**
   * 获取所有实例
   */
  public getAllInstances(): Gallery[] {
    return Array.from(this.instances.values())
  }
}

// 全局管理器实例
const manager = new PicPreviewManager()

/**
 * VitePress 插件主函数
 */
export function createPicPreview(options: Partial<PicPreviewOptions> = {}): PicPreviewPlugin {
  const plugin = (app: App, pluginOptions?: PicPreviewOptions & PicPreviewEvents) => {
    console.log("🚀 ~ createPicPreview ~ app:", app)
    // 合并配置
    const finalOptions = { ...options, ...pluginOptions }
    
    // 设置全局配置
    manager.setGlobalOptions(finalOptions)

    // 注册全局属性
    app.config.globalProperties.$picPreview = {
      create: manager.create.bind(manager),
      setGlobalOptions: manager.setGlobalOptions.bind(manager),
      destroyAll: manager.destroyAll.bind(manager)
    }

    // 提供依赖注入
    app.provide('picPreview', {
      create: manager.create.bind(manager),
      setGlobalOptions: manager.setGlobalOptions.bind(manager),
      destroyAll: manager.destroyAll.bind(manager)
    })
  }

  plugin.install = plugin
  return plugin
}

/**
 * 创建画廊实例的便捷函数
 */
export function createGallery(
  container: HTMLElement | string,
  options: Partial<PicPreviewOptions> = {},
  events: PicPreviewEvents = {}
): PicPreviewInstance {
  return manager.create(container, options, events)
}

/**
 * 设置全局配置的便捷函数
 */
export function setGlobalOptions(options: Partial<PicPreviewOptions>): void {
  manager.setGlobalOptions(options)
}

/**
 * 销毁所有实例的便捷函数
 */
export function destroyAll(): void {
  manager.destroyAll()
}

/**
 * 获取管理器实例（用于高级用法）
 */
export function getManager(): PicPreviewManager {
  return manager
}

// 默认导出
export default createPicPreview