/**
 * DevTools 2077 - URL编码 工具
 *
 * 翻译器风格双栏布局：左边输入，右边输出
 * 智能检测：自动判断是编码还是解码
 * 即时转换：输入即转换，无需点击按钮
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const URLTool = {
    id: 'url',
    title: 'URL 编码/解码',
    icon: 'link',
    category: 'encode',
    description: '智能检测输入，自动编码或解码',

    // 自定义渲染标记
    customRender: true,

    /**
     * 检测输入类型
     * @param {string} input - 输入内容
     * @returns {'encoded'|'text'} 输入类型
     */
    detectInputType(input) {
        if (!input || input.trim().length === 0) return 'text';

        // 检测是否包含URL编码特征（%xx格式）
        const urlEncodedPattern = /%[0-9A-Fa-f]{2}/;
        return urlEncodedPattern.test(input) ? 'encoded' : 'text';
    },

    /**
     * 自定义渲染
     * @returns {string} HTML字符串
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('link', 24)}</span>
                        URL 编码/解码
                    </h2>
                </div>

                <div class="tool-dual-panel">
                    <div class="tool-dual-panel__panels">
                        <div class="panel panel--left">
                            <div class="panel__header">
                                <span class="panel__label" id="url-left-label">原文</span>
                                <button class="btn-icon" onclick="URLTool.copyLeft()" title="复制">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <textarea id="url-left" class="panel__textarea"
                                      placeholder="输入文本或URL编码..."
                                      spellcheck="false"
                                      autocorrect="off"
                                      autocapitalize="off"
                                      oninput="URLTool.onInput()"></textarea>
                        </div>

                        <div class="panel__switch">
                            <button class="btn-switch" onclick="URLTool.swap()" title="交换内容">
                                ${renderIcon('arrowsRightLeft', 24)}
                            </button>
                        </div>

                        <div class="panel panel--right">
                            <div class="panel__header">
                                <span class="panel__label" id="url-right-label">URL编码</span>
                                <button class="btn-icon" onclick="URLTool.copyRight()" title="复制">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <textarea id="url-right" class="panel__textarea"
                                      placeholder="转换结果..."
                                      readonly></textarea>
                        </div>
                    </div>

                    <div class="tool__hint">
                        ${renderIcon('informationCircle', 16)} 智能检测：包含%xx格式自动解码，否则自动编码
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        this._debouncedInput = debounce(() => this.processInput(), 150);
    },

    /**
     * 输入处理
     */
    onInput() {
        if (this._debouncedInput) {
            this._debouncedInput();
        } else {
            this.processInput();
        }
    },

    /**
     * 处理输入并转换
     */
    processInput() {
        const leftEl = document.getElementById('url-left');
        const rightEl = document.getElementById('url-right');
        const leftLabel = document.getElementById('url-left-label');
        const rightLabel = document.getElementById('url-right-label');

        if (!leftEl || !rightEl) return;

        const input = leftEl.value;

        if (!input.trim()) {
            rightEl.value = '';
            leftLabel.textContent = '原文';
            rightLabel.textContent = 'URL编码';
            return;
        }

        const type = this.detectInputType(input);

        try {
            let output;
            if (type === 'encoded') {
                leftLabel.textContent = 'URL编码';
                rightLabel.textContent = '解码结果';
                output = decodeURIComponent(input);
                rightEl.value = output;
            } else {
                leftLabel.textContent = '原文';
                rightLabel.textContent = 'URL编码';
                output = encodeURIComponent(input);
                rightEl.value = output;
            }

            // 记录历史（使用防抖）
            this._scheduleHistory(input, output, type === 'encoded' ? 'decode' : 'encode');
        } catch (e) {
            rightEl.value = `转换失败: ${e.message}`;
        }
    },

    /**
     * 延迟记录历史
     */
    _scheduleHistory(input, output, action) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'url',
                input: `[${action}] ${input.substring(0, 100)}${input.length > 100 ? '...' : ''}`,
                output: output.substring(0, 100) + (output.length > 100 ? '...' : '')
            });
        }, 2000);
    },

    /**
     * 交换左右内容
     */
    swap() {
        const leftEl = document.getElementById('url-left');
        const rightEl = document.getElementById('url-right');

        if (!leftEl || !rightEl) return;

        const temp = leftEl.value;
        leftEl.value = rightEl.value;
        rightEl.value = temp;

        this.processInput();
    },

    /**
     * 复制左边内容
     */
    async copyLeft() {
        const leftEl = document.getElementById('url-left');
        if (!leftEl || !leftEl.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(leftEl.value);
        if (success) {
            Toast.success('已复制到剪贴板');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 复制右边内容
     */
    async copyRight() {
        const rightEl = document.getElementById('url-right');
        if (!rightEl || !rightEl.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(rightEl.value);
        if (success) {
            Toast.success('已复制到剪贴板');
        } else {
            Toast.error('复制失败');
        }
    }
};

// 暴露到全局
window.URLTool = URLTool;

export default URLTool;
