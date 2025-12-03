/**
 * DevTools 2077 - 剪贴板智能识别
 *
 * 读取剪贴板内容并智能识别类型，自动填充和建议工具
 */

import AutoDetect from './autodetect.js';
import AppState from '../core/state.js';

const ClipboardManager = {
    /**
     * 初始化剪贴板管理器
     */
    init() {
        console.log('[ClipboardManager] 剪贴板智能识别已初始化');
    },

    /**
     * 读取剪贴板并智能识别
     * @returns {Promise<Object>} { success: boolean, content?: string, detected?: Object, error?: string }
     */
    async smartRead() {
        try {
            // 尝试使用Tauri API读取剪贴板
            let text;

            if (window.__TAURI__?.clipboardManager) {
                text = await window.__TAURI__.clipboardManager.readText();
            } else {
                // Fallback到浏览器API
                text = await navigator.clipboard.readText();
            }

            if (!text || text.trim() === '') {
                return {
                    success: false,
                    error: '剪贴板为空'
                };
            }

            // 智能检测内容类型
            const detected = AutoDetect.detect(text);

            return {
                success: true,
                content: text,
                detected: detected
            };
        } catch (e) {
            console.error('[ClipboardManager] 读取剪贴板失败:', e);
            return {
                success: false,
                error: `读取剪贴板失败: ${e.message}`
            };
        }
    },

    /**
     * 智能粘贴：读取剪贴板 + 自动填充 + 可选自动执行
     * @param {Object} options - 选项
     * @param {boolean} options.autoFill - 是否自动填充到输入框（默认true）
     * @param {boolean} options.autoSwitch - 是否自动切换工具（默认false）
     * @param {boolean} options.autoExecute - 是否自动执行（默认false）
     * @returns {Promise<Object>}
     */
    async smartPaste(options = {}) {
        const {
            autoFill = true,
            autoSwitch = false,
            autoExecute = false
        } = options;

        const result = await this.smartRead();

        if (!result.success) {
            this.showNotification(result.error, 'error');
            return result;
        }

        const { content, detected } = result;

        // 自动切换工具
        if (autoSwitch && detected.suggest && window.Sidebar) {
            window.Sidebar.switchTool(detected.suggest);
            this.showNotification(
                `${detected.description}，已切换到工具：${detected.suggest}`,
                'success'
            );
        } else {
            this.showNotification(detected.description, 'info');
        }

        // 自动填充到输入框
        if (autoFill) {
            const inputEl = document.getElementById('tool-input');
            if (inputEl) {
                inputEl.value = content;

                // 缓存到状态
                AppState.cacheToolData(AppState.currentTool, {
                    input: content,
                    output: ''
                });
            }
        }

        // 自动执行
        if (autoExecute && detected.suggest && window.Workspace) {
            setTimeout(() => {
                window.Workspace.execute(AppState.currentTool);
            }, 500);
        }

        return result;
    },

    /**
     * 写入剪贴板
     * @param {string} text - 要写入的文本
     * @returns {Promise<boolean>}
     */
    async write(text) {
        try {
            if (window.__TAURI__?.clipboardManager) {
                await window.__TAURI__.clipboardManager.writeText(text);
            } else {
                await navigator.clipboard.writeText(text);
            }

            this.showNotification('已复制到剪贴板', 'success');
            return true;
        } catch (e) {
            console.error('[ClipboardManager] 写入剪贴板失败:', e);
            this.showNotification(`复制失败: ${e.message}`, 'error');
            return false;
        }
    },

    /**
     * 显示通知
     * @param {string} message - 消息
     * @param {string} type - 类型: info, success, warning, error
     */
    showNotification(message, type = 'info') {
        if (window.Workspace) {
            window.Workspace.showStatus(message, type);
        } else {
            console.log(`[ClipboardManager] ${type.toUpperCase()}: ${message}`);
        }
    },

    /**
     * 检查剪贴板权限
     * @returns {Promise<boolean>}
     */
    async checkPermission() {
        try {
            if (window.__TAURI__) {
                // Tauri环境不需要权限检查
                return true;
            }

            // 浏览器环境检查权限
            const result = await navigator.permissions.query({ name: 'clipboard-read' });
            return result.state === 'granted';
        } catch (e) {
            console.warn('[ClipboardManager] 无法检查剪贴板权限:', e);
            return false;
        }
    }
};

// 暴露到全局（供HTML onclick调用）
window.ClipboardManager = ClipboardManager;

export default ClipboardManager;
