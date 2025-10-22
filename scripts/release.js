#!/usr/bin/env node

import { execSync } from 'child_process'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

/**
 * 发布脚本
 * 用于自动化版本发布流程
 */
class ReleaseManager {
  constructor() {
    this.packagePath = resolve(__dirname, '../package.json')
    this.pkg = JSON.parse(readFileSync(this.packagePath, 'utf-8'))
  }

  /**
   * 执行命令
   */
  exec(command) {
    console.log(`🔧 执行: ${command}`)
    try {
      return execSync(command, { stdio: 'inherit' })
    } catch (error) {
      console.error(`❌ 命令执行失败: ${command}`)
      throw error
    }
  }

  /**
   * 检查工作目录状态
   */
  checkWorkingDirectory() {
    console.log('📋 检查工作目录状态...')
    
    try {
      const status = execSync('git status --porcelain', { encoding: 'utf-8' })
      if (status.trim()) {
        console.error('❌ 工作目录不干净，请先提交所有更改')
        process.exit(1)
      }
      console.log('✅ 工作目录干净')
    } catch (error) {
      console.error('❌ 无法检查 Git 状态')
      throw error
    }
  }

  /**
   * 运行测试
   */
  runTests() {
    console.log('🧪 运行测试...')
    this.exec('pnpm run test')
    console.log('✅ 测试通过')
  }

  /**
   * 运行代码检查
   */
  runLint() {
    console.log('🔍 运行代码检查...')
    this.exec('pnpm run lint')
    console.log('✅ 代码检查通过')
  }

  /**
   * 构建项目
   */
  build() {
    console.log('🏗️ 构建项目...')
    this.exec('pnpm run build')
    console.log('✅ 构建完成')
  }

  /**
   * 更新版本号
   */
  updateVersion(type = 'patch') {
    console.log(`📈 更新版本号 (${type})...`)
    
    const currentVersion = this.pkg.version
    console.log(`当前版本: ${currentVersion}`)
    
    this.exec(`npm version ${type} --no-git-tag-version`)
    
    // 重新读取更新后的版本
    this.pkg = JSON.parse(readFileSync(this.packagePath, 'utf-8'))
    const newVersion = this.pkg.version
    
    console.log(`新版本: ${newVersion}`)
    return newVersion
  }

  /**
   * 生成变更日志
   */
  generateChangelog() {
    console.log('📝 生成变更日志...')
    
    try {
      const lastTag = execSync('git describe --tags --abbrev=0', { encoding: 'utf-8' }).trim()
      const changelog = execSync(`git log ${lastTag}..HEAD --pretty=format:"- %s"`, { encoding: 'utf-8' })
      
      if (changelog.trim()) {
        writeFileSync('CHANGELOG.md', changelog)
        console.log('✅ 变更日志已生成')
      } else {
        console.log('ℹ️ 没有新的变更')
      }
    } catch (error) {
      console.log('ℹ️ 无法生成变更日志（可能是首次发布）')
    }
  }

  /**
   * 提交更改
   */
  commitChanges(version) {
    console.log('📤 提交更改...')
    
    this.exec('git add .')
    this.exec(`git commit -m "chore: release v${version}"`)
    this.exec(`git tag v${version}`)
    
    console.log('✅ 更改已提交并打标签')
  }

  /**
   * 推送到远程仓库
   */
  pushToRemote() {
    console.log('🚀 推送到远程仓库...')
    
    this.exec('git push')
    this.exec('git push --tags')
    
    console.log('✅ 已推送到远程仓库')
  }

  /**
   * 发布到 NPM
   */
  publishToNpm() {
    console.log('📦 发布到 NPM...')
    
    this.exec('pnpm publish --no-git-checks')
    
    console.log('✅ 已发布到 NPM')
  }

  /**
   * 执行完整的发布流程
   */
  async release(versionType = 'patch') {
    console.log('🎉 开始发布流程...')
    console.log(`📋 发布类型: ${versionType}`)
    
    try {
      // 1. 检查工作目录
      this.checkWorkingDirectory()
      
      // 2. 运行测试
      this.runTests()
      
      // 3. 运行代码检查
      this.runLint()
      
      // 4. 构建项目
      this.build()
      
      // 5. 更新版本号
      const newVersion = this.updateVersion(versionType)
      
      // 6. 生成变更日志
      this.generateChangelog()
      
      // 7. 提交更改
      this.commitChanges(newVersion)
      
      // 8. 推送到远程仓库
      this.pushToRemote()
      
      // 9. 发布到 NPM
      this.publishToNpm()
      
      console.log('🎊 发布完成!')
      console.log(`📦 版本 v${newVersion} 已成功发布`)
      console.log(`🔗 NPM: https://www.npmjs.com/package/${this.pkg.name}`)
      console.log(`🔗 GitHub: ${this.pkg.repository?.url || 'N/A'}`)
      
    } catch (error) {
      console.error('❌ 发布失败:', error.message)
      process.exit(1)
    }
  }
}

// 解析命令行参数
const args = process.argv.slice(2)
const versionType = args[0] || 'patch'

// 验证版本类型
const validTypes = ['patch', 'minor', 'major', 'prerelease']
if (!validTypes.includes(versionType)) {
  console.error(`❌ 无效的版本类型: ${versionType}`)
  console.error(`✅ 有效类型: ${validTypes.join(', ')}`)
  process.exit(1)
}

// 执行发布
const releaseManager = new ReleaseManager()
releaseManager.release(versionType)