/**
 * DevTools 2077 - 工作区
 *
 * V2.0: 支持自定义渲染工具的生命周期管理
 * - customRender: 使用工具自己的render()方法
 * - init(): 工具渲染后调用
 * - destroy(): 切换工具前调用（清理定时器等）
 */

import AppState from './state.js';
import ToolRegistry from './registry.js';
import { renderIcon } from '../utils/helpers.js';

const Workspace = {
    // 当前激活的工具（用于销毁）
    _currentTool: null,

    /**
     * 初始化工作区
     */
    init() {
        // 渲染当前工具
        this.render(AppState.currentTool);

        // 订阅状态变化
        AppState.subscribe('currentTool', ({ new: newTool }) => {
            this.render(newTool);
        });
    },

    /**
     * 渲染工具UI
     * @param {string} toolId - 工具ID
     */
    render(toolId) {
        const container = document.getElementById('workspace');
        if (!container) {
            console.error('[Workspace] 容器元素不存在: #workspace');
            return;
        }

        // 销毁上一个工具（如果有destroy方法）
        if (this._currentTool && this._currentTool.destroy) {
            try {
                this._currentTool.destroy();
                console.log(`[Workspace] 已销毁工具: ${this._currentTool.id}`);
            } catch (e) {
                console.error('[Workspace] 销毁工具失败:', e);
            }
        }

        // 特殊页面处理（如历史记录）
        if (toolId === 'history') {
            this._currentTool = null;
            this.renderHistoryPage(container);
            return;
        }

        // 从Registry获取工具配置
        const tool = ToolRegistry.get(toolId);
        if (!tool) {
            this._currentTool = null;
            this.renderNotFound(container, toolId);
            return;
        }

        // 保存当前工具引用
        this._currentTool = tool;

        // V2.0: 优先使用自定义渲染（customRender标记）
        if (tool.customRender && tool.render) {
            const html = tool.render();
            container.innerHTML = html;

            // 调用工具的初始化方法
            if (tool.init) {
                try {
                    tool.init();
                    console.log(`[Workspace] 已初始化工具: ${tool.id}`);
                } catch (e) {
                    console.error('[Workspace] 初始化工具失败:', e);
                }
            }
            return;
        }

        // 兼容旧版render方法（传入tool参数）
        if (tool.render) {
            const html = tool.render(tool);
            container.innerHTML = html;
            return;
        }

        // 默认渲染（标准输入/输出布局）
        this.renderDefaultLayout(container, tool);
    },

    /**
     * 渲染默认布局（输入框 + 操作按钮 + 输出框）
     * @param {HTMLElement} container - 容器元素
     * @param {Object} tool - 工具配置
     */
    renderDefaultLayout(container, tool) {
        // 尝试从缓存恢复数据
        const cached = AppState.getToolCache(tool.id);
        const cachedInput = cached ? cached.input : '';
        const cachedOutput = cached ? cached.output : '';

        // 获取图标（支持新版Heroicons或旧版emoji）
        const iconHtml = tool.icon && tool.icon.length > 2
            ? renderIcon(tool.icon, 24)
            : `<span class="workspace__icon">${tool.icon || '🔧'}</span>`;

        const html = `
            <div class="workspace">
                <!-- 工具标题 -->
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${iconHtml}</span>
                        ${tool.title}
                    </h2>
                    ${tool.description ? `<p class="workspace__desc">${tool.description}</p>` : ''}
                </div>

                <!-- 输入区 -->
                <div class="workspace__section">
                    <div class="workspace__section-header">
                        <h3>输入</h3>
                        <div class="workspace__section-actions">
                            <button class="btn-icon" onclick="Workspace.pasteFromClipboard()" title="从剪贴板粘贴">
                                ${renderIcon('clipboard', 16)}
                            </button>
                            <button class="btn-icon" onclick="Workspace.clearInput()" title="清空输入">
                                ${renderIcon('trash', 16)}
                            </button>
                        </div>
                    </div>
                    <textarea
                        id="tool-input"
                        class="workspace__input"
                        placeholder="请输入要处理的内容..."
                        rows="10"
                    >${cachedInput}</textarea>
                </div>

                <!-- 操作按钮 -->
                <div class="workspace__actions">
                    <button class="btn btn--primary" onclick="Workspace.execute('${tool.id}')">
                        ${renderIcon('bolt', 16)} 执行
                    </button>
                    <button class="btn btn--secondary" onclick="Workspace.copyOutput()">
                        ${renderIcon('clipboard', 16)} 复制结果
                    </button>
                    <button class="btn btn--secondary" onclick="Workspace.clear()">
                        ${renderIcon('trash', 16)} 清空
                    </button>
                </div>

                <!-- 输出区 -->
                <div class="workspace__section">
                    <div class="workspace__section-header">
                        <h3>输出</h3>
                        <div class="workspace__section-actions">
                            <button class="btn-icon" onclick="Workspace.copyOutput()" title="复制输出">
                                ${renderIcon('clipboard', 16)}
                            </button>
                        </div>
                    </div>
                    <textarea
                        id="tool-output"
                        class="workspace__output"
                        placeholder="处理结果会显示在这里..."
                        rows="10"
                        readonly
                    >${cachedOutput}</textarea>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // 绑定输入框变化事件（自动缓存）
        this.attachInputListeners(tool.id);
    },

    /**
     * 执行工具
     * @param {string} toolId - 工具ID
     */
    execute(toolId) {
        const inputEl = document.getElementById('tool-input');
        const outputEl = document.getElementById('tool-output');

        if (!inputEl || !outputEl) {
            console.error('[Workspace] 输入/输出元素不存在');
            return;
        }

        const input = inputEl.value;

        // 输入为空检查
        if (!input.trim()) {
            if (window.Toast) {
                window.Toast.warning('请输入内容！');
            }
            return;
        }

        // 执行工具
        const startTime = performance.now();

        try {
            const result = ToolRegistry.execute(toolId, input);
            const endTime = performance.now();
            const duration = (endTime - startTime).toFixed(2);

            if (result.success) {
                outputEl.value = result.output || '';

                if (window.Toast) {
                    window.Toast.success(`处理完成 (${duration}ms)`);
                }

                // 保存到历史记录
                AppState.addHistory({
                    tool: toolId,
                    input: input,
                    output: result.output || '',
                    timestamp: new Date().toISOString()
                });

                // 缓存结果
                AppState.cacheToolData(toolId, {
                    input: input,
                    output: result.output || ''
                });
            } else {
                outputEl.value = '';
                if (window.Toast) {
                    window.Toast.error(`错误: ${result.error}`);
                }
            }
        } catch (e) {
            console.error('[Workspace] 执行失败:', e);
            if (window.Toast) {
                window.Toast.error(`执行失败: ${e.message}`);
            }
        }
    },

    /**
     * 从剪贴板粘贴
     */
    async pasteFromClipboard() {
        try {
            let text;
            // 尝试Tauri API
            if (window.__TAURI__?.clipboard) {
                text = await window.__TAURI__.clipboard.readText();
            } else {
                // 回退到浏览器API
                text = await navigator.clipboard.readText();
            }

            if (text) {
                document.getElementById('tool-input').value = text;
                if (window.Toast) {
                    window.Toast.success('已从剪贴板粘贴');
                }
            }
        } catch (e) {
            console.error('[Workspace] 剪贴板读取失败:', e);
            if (window.Toast) {
                window.Toast.error('剪贴板读取失败');
            }
        }
    },

    /**
     * 复制输出到剪贴板
     */
    async copyOutput() {
        const outputEl = document.getElementById('tool-output');
        if (!outputEl || !outputEl.value) {
            if (window.Toast) {
                window.Toast.warning('没有可复制的内容！');
            }
            return;
        }

        try {
            // 尝试Tauri API
            if (window.__TAURI__?.clipboard) {
                await window.__TAURI__.clipboard.writeText(outputEl.value);
            } else {
                // 回退到浏览器API
                await navigator.clipboard.writeText(outputEl.value);
            }

            if (window.Toast) {
                window.Toast.success('已复制到剪贴板！');
            }
        } catch (e) {
            console.error('[Workspace] 复制失败:', e);
            if (window.Toast) {
                window.Toast.error('复制失败');
            }
        }
    },

    /**
     * 清空输入
     */
    clearInput() {
        const inputEl = document.getElementById('tool-input');
        if (inputEl) {
            inputEl.value = '';
            if (window.Toast) {
                window.Toast.success('输入已清空');
            }
        }
    },

    /**
     * 清空输入和输出
     */
    clear() {
        const inputEl = document.getElementById('tool-input');
        const outputEl = document.getElementById('tool-output');

        if (inputEl) inputEl.value = '';
        if (outputEl) outputEl.value = '';

        if (window.Toast) {
            window.Toast.success('已清空');
        }
    },

    /**
     * 绑定输入框监听（自动缓存）
     * @param {string} toolId - 工具ID
     */
    attachInputListeners(toolId) {
        const inputEl = document.getElementById('tool-input');
        const outputEl = document.getElementById('tool-output');

        if (inputEl) {
            inputEl.addEventListener('input', () => {
                AppState.cacheToolData(toolId, {
                    input: inputEl.value,
                    output: outputEl?.value || ''
                });
            });
        }
    },

    /**
     * 渲染历史记录页面
     * @param {HTMLElement} container - 容器元素
     */
    renderHistoryPage(container) {
        const history = AppState.history;

        const html = `
            <div class="workspace">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('clockRewind', 24)}</span>
                        历史记录
                    </h2>
                    <p class="workspace__desc">最近 ${history.length} 条操作记录</p>
                </div>

                <div class="workspace__actions">
                    <button class="btn btn--secondary" onclick="Workspace.clearHistory()">
                        ${renderIcon('trash', 16)} 清空历史
                    </button>
                </div>

                <div class="history-list">
                    ${history.length === 0 ? '<p class="history-empty">暂无历史记录</p>' : history.map(entry => `
                        <div class="history-item">
                            <div class="history-item__header">
                                <span class="history-item__tool">${this.getToolName(entry.tool)}</span>
                                <span class="history-item__time">${this.formatTime(entry.timestamp)}</span>
                            </div>
                            <div class="history-item__content">
                                <div class="history-item__input">
                                    <strong>输入:</strong>
                                    <pre>${this.truncate(entry.input, 100)}</pre>
                                </div>
                                <div class="history-item__output">
                                    <strong>输出:</strong>
                                    <pre>${this.truncate(entry.output, 100)}</pre>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        container.innerHTML = html;
    },

    /**
     * 清空历史记录
     */
    clearHistory() {
        // 直接清空，不用confirm（Tauri环境下confirm可能有兼容性问题）
        AppState.clearHistory();
        this.render('history');
        if (window.Toast) {
            window.Toast.success('历史记录已清空');
        }
    },

    /**
     * 渲染404页面
     * @param {HTMLElement} container - 容器元素
     * @param {string} toolId - 工具ID
     */
    renderNotFound(container, toolId) {
        const html = `
            <div class="workspace">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        ${renderIcon('exclamationTriangle', 24)} 工具不存在
                    </h2>
                    <p class="workspace__desc">未找到工具: ${toolId}</p>
                </div>
            </div>
        `;
        container.innerHTML = html;
    },

    /**
     * 获取工具名称
     * @param {string} toolId - 工具ID
     * @returns {string}
     */
    getToolName(toolId) {
        const tool = ToolRegistry.get(toolId);
        return tool ? tool.title : toolId;
    },

    /**
     * 格式化时间
     * @param {string} timestamp - ISO时间戳
     * @returns {string}
     */
    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString('zh-CN');
    },

    /**
     * 截断文本
     * @param {string} text - 文本
     * @param {number} maxLength - 最大长度
     * @returns {string}
     */
    truncate(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
};

// 暴露到全局（供HTML onclick调用）
window.Workspace = Workspace;

export default Workspace;
