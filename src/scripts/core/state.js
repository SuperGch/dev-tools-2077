/**
 * DevTools 2077 - 全局状态管理
 *
 * 简单但够用的状态管理系统
 * 集中管理应用级状态 + 事件订阅机制
 */

const AppState = {
    // 当前激活的工具ID
    currentTool: 'base64_encode',

    // 侧边栏折叠状态（key: groupId, value: boolean）
    sidebarCollapsed: {
        encode_group: false,  // 编码工具组默认展开
    },

    // 输入/输出缓存（避免切换工具时丢失内容）
    toolCache: new Map(),

    // 历史记录（最近50条）
    history: [],

    // 用户偏好设置
    preferences: {
        autoFormat: true,        // 自动格式化
        saveHistory: true,       // 保存历史记录
        showNotifications: true, // 显示通知
    },

    // 订阅者（状态变化时通知）
    subscribers: new Map(),

    /**
     * 初始化状态（从LocalStorage恢复）
     */
    init() {
        try {
            // 恢复历史记录
            const savedHistory = localStorage.getItem('devtools_history');
            if (savedHistory) {
                this.history = JSON.parse(savedHistory);
            }

            // 恢复用户偏好
            const savedPreferences = localStorage.getItem('devtools_preferences');
            if (savedPreferences) {
                this.preferences = { ...this.preferences, ...JSON.parse(savedPreferences) };
            }

            // 恢复侧边栏状态
            const savedSidebarState = localStorage.getItem('devtools_sidebar_state');
            if (savedSidebarState) {
                this.sidebarCollapsed = JSON.parse(savedSidebarState);
            }

            // 恢复上次使用的工具
            const savedTool = localStorage.getItem('devtools_current_tool');
            if (savedTool) {
                this.currentTool = savedTool;
            }
        } catch (e) {
            console.error('[State] 状态恢复失败:', e);
        }
    },

    /**
     * 设置当前工具
     * @param {string} toolId - 工具ID
     */
    setCurrentTool(toolId) {
        const oldTool = this.currentTool;
        this.currentTool = toolId;

        // 持久化
        localStorage.setItem('devtools_current_tool', toolId);

        // 通知订阅者
        this.notify('currentTool', { old: oldTool, new: toolId });
    },

    /**
     * 切换侧边栏分组折叠状态
     * @param {string} groupId - 分组ID
     */
    toggleSidebarGroup(groupId) {
        this.sidebarCollapsed[groupId] = !this.sidebarCollapsed[groupId];

        // 持久化
        localStorage.setItem('devtools_sidebar_state', JSON.stringify(this.sidebarCollapsed));

        // 通知订阅者
        this.notify('sidebarCollapsed', { groupId, collapsed: this.sidebarCollapsed[groupId] });
    },

    /**
     * 缓存工具的输入/输出内容
     * @param {string} toolId - 工具ID
     * @param {Object} data - { input: string, output: string }
     */
    cacheToolData(toolId, data) {
        this.toolCache.set(toolId, {
            input: data.input || '',
            output: data.output || '',
            timestamp: Date.now()
        });
    },

    /**
     * 获取工具缓存数据
     * @param {string} toolId - 工具ID
     * @returns {Object|null}
     */
    getToolCache(toolId) {
        return this.toolCache.get(toolId) || null;
    },

    /**
     * 添加历史记录
     * @param {Object} entry - { tool, input, output, timestamp }
     */
    addHistory(entry) {
        if (!this.preferences.saveHistory) return;

        this.history.unshift({
            id: Date.now(),
            tool: entry.tool,
            input: entry.input,
            output: entry.output,
            timestamp: entry.timestamp || new Date().toISOString()
        });

        // 只保留最近50条
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }

        // 持久化
        localStorage.setItem('devtools_history', JSON.stringify(this.history));

        // 通知订阅者
        this.notify('history', { action: 'add', entry });
    },

    /**
     * 清空历史记录
     */
    clearHistory() {
        this.history = [];
        localStorage.removeItem('devtools_history');
        this.notify('history', { action: 'clear' });
    },

    /**
     * 更新用户偏好
     * @param {Object} updates - 要更新的偏好项
     */
    updatePreferences(updates) {
        this.preferences = { ...this.preferences, ...updates };
        localStorage.setItem('devtools_preferences', JSON.stringify(this.preferences));
        this.notify('preferences', updates);
    },

    /**
     * 订阅状态变化
     * @param {string} key - 状态键名
     * @param {Function} callback - 回调函数
     * @returns {Function} 取消订阅函数
     */
    subscribe(key, callback) {
        if (!this.subscribers.has(key)) {
            this.subscribers.set(key, new Set());
        }
        this.subscribers.get(key).add(callback);

        // 返回取消订阅函数
        return () => {
            this.subscribers.get(key)?.delete(callback);
        };
    },

    /**
     * 通知订阅者
     * @param {string} key - 状态键名
     * @param {*} data - 变化数据
     */
    notify(key, data) {
        const callbacks = this.subscribers.get(key);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (e) {
                    console.error(`[State] 订阅回调执行失败 (${key}):`, e);
                }
            });
        }
    }
};

export default AppState;
