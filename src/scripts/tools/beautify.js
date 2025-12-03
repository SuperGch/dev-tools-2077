/**
 * DevTools 2077 - 代码美化工具
 *
 * 多语言支持：JSON/HTML/CSS/JavaScript
 * Tab切换：统一界面，一键切换语言
 * 即时美化：输入即格式化
 * 缩进选项：2/4空格可选
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const BeautifyTool = {
    id: 'beautify',
    title: '代码美化',
    icon: 'sparkles',
    category: 'format',
    description: '多语言代码格式化',

    // 自定义渲染标记
    customRender: true,

    // 当前语言和缩进
    currentLang: 'json',
    indentSize: 2,

    /**
     * 自定义渲染
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('sparkles', 24)}</span>
                        代码美化
                    </h2>
                </div>

                <div class="tool-beautify">
                <!-- 语言切换栏 -->
                <div class="tool-beautify__toolbar">
                    <div class="btn-group">
                        <button class="btn-tab active" data-lang="json" onclick="BeautifyTool.setLang('json')">JSON</button>
                        <button class="btn-tab" data-lang="html" onclick="BeautifyTool.setLang('html')">HTML</button>
                        <button class="btn-tab" data-lang="css" onclick="BeautifyTool.setLang('css')">CSS</button>
                        <button class="btn-tab" data-lang="js" onclick="BeautifyTool.setLang('js')">JavaScript</button>
                    </div>

                    <div class="toolbar__options">
                        <span>缩进：</span>
                        <button class="btn-option active" data-indent="2" onclick="BeautifyTool.setIndent(2)">2</button>
                        <button class="btn-option" data-indent="4" onclick="BeautifyTool.setIndent(4)">4</button>
                    </div>
                </div>

                <!-- 代码编辑区 -->
                <div class="code-editor">
                    <div class="code-editor__lines" id="beautify-lines">1</div>
                    <textarea id="beautify-input" class="code-editor__textarea"
                              placeholder="粘贴代码..."
                              spellcheck="false"
                              autocorrect="off"
                              autocapitalize="off"
                              oninput="BeautifyTool.onInput()"
                              onscroll="BeautifyTool.syncLineScroll()"></textarea>
                </div>

                <!-- 状态栏 -->
                <div class="tool-beautify__status" id="beautify-status">
                    等待输入...
                </div>

                <!-- 操作按钮 -->
                <div class="tool-beautify__actions">
                    <button class="btn btn--primary" onclick="BeautifyTool.beautify()">
                        ${renderIcon('sparkles', 16)} 美化
                    </button>
                    <button class="btn btn--secondary" onclick="BeautifyTool.compress()">
                        ${renderIcon('arrowsPointingIn', 16)} 压缩
                    </button>
                    <button class="btn btn--secondary" onclick="BeautifyTool.clear()">
                        ${renderIcon('trash', 16)} 清空
                    </button>
                    <button class="btn btn--secondary" onclick="BeautifyTool.copy()">
                        ${renderIcon('clipboard', 16)} 复制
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
        // 只验证不美化，让用户自由编辑
        this._debouncedValidate = debounce(() => this.validate(), 300);
        this.currentLang = 'json';
        this.indentSize = 2;
    },

    /**
     * 设置语言
     */
    setLang(lang) {
        this.currentLang = lang;

        // 更新Tab激活状态
        document.querySelectorAll('.tool-beautify__toolbar .btn-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });

        // 重新美化
        this.beautify();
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

        // 重新美化
        this.beautify();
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
     * 更新行号（限制最大行数避免DOM过多卡死）
     */
    updateLineNumbers() {
        const input = document.getElementById('beautify-input');
        const lines = document.getElementById('beautify-lines');
        if (!input || !lines) return;

        const lineCount = (input.value.match(/\n/g) || []).length + 1;
        // 限制最大显示1000行，超过的用省略号
        const maxLines = 1000;
        if (lineCount > maxLines) {
            const nums = Array.from({ length: maxLines }, (_, i) => i + 1);
            nums.push('...');
            lines.innerHTML = nums.join('<br>');
        } else {
            lines.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
        }
    },

    /**
     * 同步行号滚动
     */
    syncLineScroll() {
        const input = document.getElementById('beautify-input');
        const lines = document.getElementById('beautify-lines');
        if (!input || !lines) return;

        lines.scrollTop = input.scrollTop;
    },

    /**
     * 验证代码 - 只更新状态，不修改内容
     */
    validate() {
        const inputEl = document.getElementById('beautify-input');
        const statusEl = document.getElementById('beautify-status');

        if (!inputEl || !statusEl) return;

        const input = inputEl.value.trim();

        if (!input) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-beautify__status';
            return;
        }

        try {
            // 只验证JSON语法（其他语言只做基本检查）
            if (this.currentLang === 'json') {
                JSON.parse(input);
            }

            const bytes = new Blob([input]).size;
            const lineCount = (input.match(/\n/g) || []).length + 1;
            statusEl.innerHTML = `✅ ${lineCount} 行 · ${bytes} 字节`;
            statusEl.className = 'tool-beautify__status status--success';
        } catch (e) {
            statusEl.innerHTML = `❌ ${e.message}`;
            statusEl.className = 'tool-beautify__status status--error';
        }
    },

    /**
     * 执行美化 - 只在点击Tab按钮时调用
     */
    beautify() {
        const inputEl = document.getElementById('beautify-input');
        const statusEl = document.getElementById('beautify-status');

        if (!inputEl || !statusEl) return;

        const input = inputEl.value.trim();

        if (!input) {
            statusEl.textContent = '请先输入代码';
            statusEl.className = 'tool-beautify__status';
            return;
        }

        try {
            let result;
            const indent = ' '.repeat(this.indentSize);

            switch (this.currentLang) {
                case 'json':
                    result = this.beautifyJSON(input, indent);
                    break;
                case 'html':
                    result = this.beautifyHTML(input, indent);
                    break;
                case 'css':
                    result = this.beautifyCSS(input, indent);
                    break;
                case 'js':
                    result = this.beautifyJS(input, indent);
                    break;
                default:
                    result = input;
            }

            inputEl.value = result;
            inputEl.scrollTop = 0; // 重置滚动位置到顶部
            this.updateLineNumbers();

            const bytes = new Blob([result]).size;
            const lineCount = (result.match(/\n/g) || []).length + 1;
            statusEl.innerHTML = `✅ 已美化 · ${lineCount} 行 · ${bytes} 字节`;
            statusEl.className = 'tool-beautify__status status--success';

            // 记录历史
            AppState.addHistory({
                tool: 'beautify',
                input: `[${this.currentLang}] ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`,
                output: `${lineCount}行 · ${bytes}字节`
            });

        } catch (e) {
            statusEl.innerHTML = `❌ ${e.message}`;
            statusEl.className = 'tool-beautify__status status--error';
        }
    },

    /**
     * JSON美化
     */
    beautifyJSON(input, indent) {
        const parsed = JSON.parse(input);
        return JSON.stringify(parsed, null, this.indentSize);
    },

    /**
     * HTML美化
     */
    beautifyHTML(input, indent) {
        // 大文件保护
        if (input.length > 100000) {
            throw new Error('文件过大，建议使用专业IDE');
        }

        // 先清理输入
        let html = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // 在标签之间添加换行
        html = html.replace(/>\s*</g, '>\n<');

        // 处理缩进
        const lines = html.split('\n');
        let indentLevel = 0;
        const selfClosingTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
        const voidTags = new Set(['!doctype', '!--']);

        const result = lines.map(line => {
            const trimmed = line.trim();
            if (!trimmed) return '';

            // 检查是否是闭合标签
            const isClosingTag = /^<\//.test(trimmed);
            // 检查是否是自闭合或void标签
            const tagMatch = trimmed.match(/^<\/?([a-zA-Z0-9!-]+)/);
            const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
            const isSelfClosing = selfClosingTags.has(tagName) || voidTags.has(tagName) || trimmed.endsWith('/>');
            const isOpeningTag = /^<[^/!]/.test(trimmed) && !isSelfClosing;

            // 闭合标签减少缩进
            if (isClosingTag) {
                indentLevel = Math.max(0, indentLevel - 1);
            }

            const indented = indent.repeat(indentLevel) + trimmed;

            // 开放标签增加缩进
            if (isOpeningTag && !trimmed.includes('</')) {
                indentLevel++;
            }

            return indented;
        }).filter(line => line.length > 0);

        return result.join('\n');
    },

    /**
     * CSS美化
     */
    beautifyCSS(input, indent) {
        // 大文件保护
        if (input.length > 100000) {
            throw new Error('文件过大，建议使用专业IDE');
        }

        let css = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // 清理多余空白
        css = css.replace(/\s+/g, ' ');

        // 在 { 后添加换行
        css = css.replace(/\{/g, ' {\n');

        // 在 } 前后添加换行
        css = css.replace(/\}/g, '\n}\n\n');

        // 在 ; 后添加换行
        css = css.replace(/;/g, ';\n');

        // 处理缩进
        const lines = css.split('\n');
        let indentLevel = 0;

        const result = lines.map(line => {
            const trimmed = line.trim();
            if (!trimmed) return '';

            // } 减少缩进
            if (trimmed === '}') {
                indentLevel = Math.max(0, indentLevel - 1);
            }

            const indented = indent.repeat(indentLevel) + trimmed;

            // { 增加缩进
            if (trimmed.endsWith('{')) {
                indentLevel++;
            }

            return indented;
        }).filter(line => line.length > 0);

        // 清理多余空行
        return result.join('\n').replace(/\n{3,}/g, '\n\n');
    },

    /**
     * JavaScript美化（简单版）
     */
    beautifyJS(input, indent) {
        // 大文件保护：超过50KB直接返回，避免卡死
        if (input.length > 50000) {
            throw new Error('文件过大，建议使用专业IDE');
        }

        let js = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // 简单的格式化，避免复杂正则导致灾难性回溯
        // 在 { 后添加换行
        js = js.replace(/\{/g, '{\n');

        // 在 } 前后添加换行
        js = js.replace(/\}/g, '\n}\n');

        // 在 ; 后添加换行（简单版本）
        js = js.replace(/;/g, ';\n');

        // 处理缩进
        const lines = js.split('\n');
        let indentLevel = 0;

        const result = lines.map(line => {
            const trimmed = line.trim();
            if (!trimmed) return '';

            // } 减少缩进
            if (trimmed.startsWith('}')) {
                indentLevel = Math.max(0, indentLevel - 1);
            }

            const indented = indent.repeat(indentLevel) + trimmed;

            // { 增加缩进
            if (trimmed.endsWith('{')) {
                indentLevel++;
            }

            return indented;
        }).filter(line => line.length > 0);

        return result.join('\n');
    },

    /**
     * 压缩代码
     */
    compress() {
        const inputEl = document.getElementById('beautify-input');
        const statusEl = document.getElementById('beautify-status');

        if (!inputEl || !inputEl.value.trim()) {
            Toast.warning('没有可压缩的内容');
            return;
        }

        try {
            let result;
            const input = inputEl.value;

            switch (this.currentLang) {
                case 'json':
                    result = JSON.stringify(JSON.parse(input));
                    break;
                case 'html':
                    result = input.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
                    break;
                case 'css':
                    result = input.replace(/\s+/g, ' ').replace(/\s*{\s*/g, '{').replace(/\s*}\s*/g, '}').replace(/\s*;\s*/g, ';').replace(/\s*:\s*/g, ':').trim();
                    break;
                case 'js':
                    // 简单压缩，不处理字符串内的空白
                    result = input.replace(/\s+/g, ' ').replace(/\s*([{}();,:])\s*/g, '$1').trim();
                    break;
                default:
                    result = input;
            }

            inputEl.value = result;
            inputEl.scrollTop = 0; // 重置滚动位置到顶部
            this.updateLineNumbers();

            const bytes = new Blob([result]).size;
            statusEl.innerHTML = `✅ 已压缩 · ${bytes} 字节`;
            statusEl.className = 'tool-beautify__status status--success';

            Toast.success('代码已压缩');

        } catch (e) {
            statusEl.innerHTML = `❌ 压缩失败: ${e.message}`;
            statusEl.className = 'tool-beautify__status status--error';
        }
    },

    /**
     * 清空
     */
    clear() {
        const inputEl = document.getElementById('beautify-input');
        const statusEl = document.getElementById('beautify-status');
        if (inputEl) {
            inputEl.value = '';
            this.updateLineNumbers();
        }
        if (statusEl) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-beautify__status';
        }
    },

    /**
     * 复制
     */
    async copy() {
        const inputEl = document.getElementById('beautify-input');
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
    }
};

// 暴露到全局
window.BeautifyTool = BeautifyTool;

export default BeautifyTool;
