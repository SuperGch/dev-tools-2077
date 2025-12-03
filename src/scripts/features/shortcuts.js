/**
 * DevTools 2077 - 快捷键系统
 *
 * 全局快捷键绑定和管理
 * 支持Cmd/Ctrl组合键
 */

import AppState from '../core/state.js';

const Shortcuts = {
    // 快捷键绑定映射
    bindings: new Map(),

    // 是否已初始化
    initialized: false,

    /**
     * 初始化快捷键系统
     */
    init() {
        if (this.initialized) return;

        // 注册默认快捷键
        this.registerDefaults();

        // 绑定全局键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        this.initialized = true;
        console.log('[Shortcuts] 快捷键系统已初始化');
    },

    /**
     * 注册默认快捷键
     */
    registerDefaults() {
        // Cmd/Ctrl + Enter: 执行当前工具
        this.register('mod+enter', () => {
            const workspace = window.Workspace;
            const currentTool = AppState.currentTool;

            if (workspace && currentTool !== 'history' && currentTool !== 'regex') {
                workspace.execute(currentTool);
            }
        }, '执行当前工具');

        // Cmd/Ctrl + C: 复制输出（需要阻止默认行为）
        this.register('mod+c', (e) => {
            const outputEl = document.getElementById('tool-output');
            if (outputEl && document.activeElement !== outputEl) {
                // 只有在焦点不在输出框时才触发自定义复制
                e.preventDefault();
                window.Workspace?.copyOutput();
            }
        }, '复制输出');

        // Cmd/Ctrl + L: 清空
        this.register('mod+l', () => {
            window.Workspace?.clear();
        }, '清空输入和输出');

        // Cmd/Ctrl + K: 清空输入（单独）
        this.register('mod+k', () => {
            window.Workspace?.clearInput();
        }, '清空输入');

        // Cmd/Ctrl + Shift + V: 从剪贴板粘贴
        this.register('mod+shift+v', () => {
            window.Workspace?.pasteFromClipboard();
        }, '从剪贴板粘贴');

        // Escape: 清空选中（未来可扩展）
        this.register('escape', () => {
            // 可以用于关闭模态框、清空选中等
            console.log('[Shortcuts] Escape pressed');
        }, '取消/清空选中');
    },

    /**
     * 注册快捷键
     * @param {string} key - 快捷键字符串（如：'mod+enter', 'ctrl+shift+a'）
     * @param {Function} callback - 回调函数
     * @param {string} description - 快捷键描述
     */
    register(key, callback, description = '') {
        const normalized = this.normalizeKey(key);
        this.bindings.set(normalized, {
            key: normalized,
            callback,
            description
        });
        console.log(`[Shortcuts] 已注册快捷键: ${key} - ${description}`);
    },

    /**
     * 取消注册快捷键
     * @param {string} key - 快捷键字符串
     */
    unregister(key) {
        const normalized = this.normalizeKey(key);
        this.bindings.delete(normalized);
        console.log(`[Shortcuts] 已取消快捷键: ${key}`);
    },

    /**
     * 处理键盘事件
     * @param {KeyboardEvent} e - 键盘事件
     */
    handleKeyDown(e) {
        const key = this.eventToKey(e);

        if (this.bindings.has(key)) {
            const binding = this.bindings.get(key);

            // 执行回调
            binding.callback(e);

            // 某些快捷键需要阻止默认行为
            if (this.shouldPreventDefault(key)) {
                e.preventDefault();
            }
        }
    },

    /**
     * 将键盘事件转换为快捷键字符串
     * @param {KeyboardEvent} e - 键盘事件
     * @returns {string}
     */
    eventToKey(e) {
        const parts = [];

        // 修饰键
        if (e.ctrlKey || e.metaKey) parts.push('mod');
        if (e.shiftKey) parts.push('shift');
        if (e.altKey) parts.push('alt');

        // 主键
        const key = e.key.toLowerCase();
        parts.push(key);

        return parts.join('+');
    },

    /**
     * 规范化快捷键字符串
     * @param {string} key - 快捷键字符串
     * @returns {string}
     */
    normalizeKey(key) {
        return key.toLowerCase().replace(/\s/g, '');
    },

    /**
     * 判断是否需要阻止默认行为
     * @param {string} key - 快捷键字符串
     * @returns {boolean}
     */
    shouldPreventDefault(key) {
        // 以下快捷键需要阻止默认行为
        const preventList = [
            'mod+enter',
            'mod+l',
            'mod+k',
            'mod+shift+v'
        ];

        return preventList.includes(key);
    },

    /**
     * 获取所有快捷键列表
     * @returns {Array}
     */
    getAllBindings() {
        return Array.from(this.bindings.values());
    },

    /**
     * 显示快捷键帮助（可选功能）
     */
    showHelp() {
        const bindings = this.getAllBindings();
        const lines = ['⌨️ 快捷键帮助', ''];

        bindings.forEach(binding => {
            if (binding.description) {
                const keyDisplay = binding.key.replace('mod', isMac() ? '⌘' : 'Ctrl');
                lines.push(`${keyDisplay} - ${binding.description}`);
            }
        });

        alert(lines.join('\n'));
    }
};

/**
 * 检测是否为Mac系统
 */
function isMac() {
    return navigator.platform.toUpperCase().indexOf('MAC') >= 0;
}

export default Shortcuts;
