/**
 * DevTools 2077 - JSON 工具
 *
 * 编辑器风格：带功能Tab切换（格式化/压缩/验证/转义）
 * 实时验证状态显示
 * 缩进选项（2/4空格）
 */

import { renderIcon, copyToClipboard, debounce, downloadFile } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const JSONTool = {
    id: 'json',
    title: 'JSON工具',
    icon: 'codeBracket',
    category: 'format',
    description: '格式化/压缩/验证/转义',

    // 自定义渲染标记
    customRender: true,

    // 当前模式
    currentMode: 'format', // format | compress | validate | escape
    indentSize: 2,

    /**
     * 自定义渲染
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('codeBracket', 24)}</span>
                        JSON工具
                    </h2>
                </div>

                <div class="tool-json">
                <!-- 功能切换栏 -->
                <div class="tool-json__toolbar">
                    <div class="btn-group">
                        <button class="btn-tab active" data-mode="format" onclick="JSONTool.setMode('format')">格式化</button>
                        <button class="btn-tab" data-mode="compress" onclick="JSONTool.setMode('compress')">压缩</button>
                        <button class="btn-tab" data-mode="validate" onclick="JSONTool.setMode('validate')">验证</button>
                        <button class="btn-tab" data-mode="escape" onclick="JSONTool.setMode('escape')">转义</button>
                    </div>

                    <div class="toolbar__options">
                        <span>缩进：</span>
                        <button class="btn-option active" data-indent="2" onclick="JSONTool.setIndent(2)">2</button>
                        <button class="btn-option" data-indent="4" onclick="JSONTool.setIndent(4)">4</button>
                    </div>
                </div>

                <!-- 代码编辑区 -->
                <div class="code-editor">
                    <div class="code-editor__lines" id="json-lines">1</div>
                    <textarea id="json-input" class="code-editor__textarea"
                              placeholder="粘贴JSON..."
                              spellcheck="false"
                              autocorrect="off"
                              autocapitalize="off"
                              oninput="JSONTool.onInput()"></textarea>
                </div>

                <!-- 状态栏 -->
                <div class="tool-json__status" id="json-status">
                    等待输入...
                </div>

                <!-- 操作按钮 -->
                <div class="tool-json__actions">
                    <button class="btn btn--primary" onclick="JSONTool.process()">
                        ${renderIcon('sparkles', 16)} 执行
                    </button>
                    <button class="btn btn--secondary" onclick="JSONTool.clear()">
                        ${renderIcon('trash', 16)} 清空
                    </button>
                    <button class="btn btn--secondary" onclick="JSONTool.copy()">
                        ${renderIcon('clipboard', 16)} 复制
                    </button>
                    <button class="btn btn--secondary" onclick="JSONTool.download()">
                        ${renderIcon('arrowDownTray', 16)} 下载
                    </button>
                </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        // 只验证不处理，让用户自由编辑
        this._debouncedValidate = debounce(() => this.validate(), 200);
        this.currentMode = 'format';
        this.indentSize = 2;
    },

    /**
     * 设置模式
     */
    setMode(mode) {
        this.currentMode = mode;

        // 更新Tab激活状态
        document.querySelectorAll('.tool-json__toolbar .btn-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // 重新处理
        this.process();
    },

    /**
     * 设置缩进
     */
    setIndent(size) {
        this.indentSize = size;

        // 更新按钮状态
        document.querySelectorAll('.toolbar__options .btn-option').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.indent) === size);
        });

        // 如果是格式化模式，重新处理
        if (this.currentMode === 'format') {
            this.process();
        }
    },

    /**
     * 输入处理 - 只验证，不修改内容，让用户自由编辑
     */
    onInput() {
        this.updateLineNumbers();
        if (this._debouncedValidate) {
            this._debouncedValidate();
        } else {
            this.validate();
        }
    },

    /**
     * 更新行号
     */
    updateLineNumbers() {
        const input = document.getElementById('json-input');
        const lines = document.getElementById('json-lines');
        if (!input || !lines) return;

        const lineCount = (input.value.match(/\n/g) || []).length + 1;
        lines.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
    },

    /**
     * 验证JSON - 只更新状态，不修改内容
     */
    validate() {
        const inputEl = document.getElementById('json-input');
        const statusEl = document.getElementById('json-status');

        if (!inputEl || !statusEl) return;

        const input = inputEl.value.trim();

        if (!input) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-json__status';
            return;
        }

        try {
            const parsed = JSON.parse(input);
            const stats = this.getStats(parsed, input);
            statusEl.innerHTML = `✅ JSON格式正确 · ${stats}`;
            statusEl.className = 'tool-json__status status--success';
        } catch (e) {
            statusEl.innerHTML = `❌ ${this.formatError(e.message)}`;
            statusEl.className = 'tool-json__status status--error';
        }
    },

    /**
     * 处理JSON - 只在点击Tab按钮时调用
     */
    process() {
        const inputEl = document.getElementById('json-input');
        const statusEl = document.getElementById('json-status');

        if (!inputEl || !statusEl) return;

        const input = inputEl.value.trim();

        if (!input) {
            statusEl.textContent = '请先输入JSON内容';
            statusEl.className = 'tool-json__status';
            return;
        }

        try {
            const parsed = JSON.parse(input);
            const stats = this.getStats(parsed, input);
            let output = '';

            // 根据模式处理
            switch (this.currentMode) {
                case 'format':
                    output = JSON.stringify(parsed, null, this.indentSize);
                    inputEl.value = output;
                    statusEl.innerHTML = `✅ 已格式化 · ${stats}`;
                    break;
                case 'compress':
                    output = JSON.stringify(parsed);
                    inputEl.value = output;
                    statusEl.innerHTML = `✅ 已压缩 · ${stats}`;
                    break;
                case 'validate':
                    // 验证模式不修改内容
                    output = input;
                    statusEl.innerHTML = `✅ JSON格式正确！ · ${stats}`;
                    break;
                case 'escape':
                    output = JSON.stringify(JSON.stringify(parsed));
                    inputEl.value = output;
                    statusEl.innerHTML = `✅ 已转义 · ${stats}`;
                    break;
            }

            statusEl.className = 'tool-json__status status--success';
            this.updateLineNumbers();

            // 记录历史
            AppState.addHistory({
                tool: 'json',
                input: `[${this.currentMode}] ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`,
                output: output.substring(0, 80) + (output.length > 80 ? '...' : '')
            });

        } catch (e) {
            statusEl.innerHTML = `❌ ${this.formatError(e.message)}`;
            statusEl.className = 'tool-json__status status--error';
        }
    },

    /**
     * 获取统计信息
     */
    getStats(parsed, raw) {
        const type = Array.isArray(parsed) ? '数组' : '对象';
        const count = Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length;
        const bytes = new Blob([raw]).size;
        return `${type} · ${count}项 · ${bytes}字节`;
    },

    /**
     * 格式化错误信息
     */
    formatError(message) {
        // 提取位置信息
        const posMatch = message.match(/position (\d+)/);
        if (posMatch) {
            return `JSON解析错误，位置: ${posMatch[1]}`;
        }
        return message;
    },

    /**
     * 清空
     */
    clear() {
        const inputEl = document.getElementById('json-input');
        const statusEl = document.getElementById('json-status');
        if (inputEl) {
            inputEl.value = '';
            this.updateLineNumbers();
        }
        if (statusEl) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-json__status';
        }
    },

    /**
     * 复制
     */
    async copy() {
        const inputEl = document.getElementById('json-input');
        if (!inputEl || !inputEl.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(inputEl.value);
        if (success) {
            Toast.success('已复制到剪贴板');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 下载
     */
    download() {
        const inputEl = document.getElementById('json-input');
        if (!inputEl || !inputEl.value) {
            Toast.warning('没有可下载的内容');
            return;
        }

        try {
            // 验证是有效的JSON
            JSON.parse(inputEl.value);
            downloadFile(inputEl.value, 'data.json', 'application/json');
            Toast.success('下载成功');
        } catch (e) {
            Toast.error('JSON格式无效，无法下载');
        }
    }
};

// 暴露到全局
window.JSONTool = JSONTool;

export default JSONTool;
