/**
 * DevTools 2077 - Base64 工具
 *
 * 翻译器风格双栏布局：左边输入，右边输出
 * 智能检测：自动判断是编码还是解码
 * 即时转换：输入即转换，无需点击按钮
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const Base64Tool = {
    id: 'base64',
    title: 'Base64 编码/解码',
    icon: 'arrowsRightLeft',
    category: 'encode',
    description: '智能检测输入，自动编码或解码',

    // 自定义渲染标记 - 告诉Workspace不要用默认布局
    customRender: true,

    /**
     * 检测输入类型
     * @param {string} input - 输入内容
     * @returns {'base64'|'text'} 输入类型
     */
    detectInputType(input) {
        if (!input || input.trim().length === 0) return 'text';

        const trimmed = input.trim();

        // Base64特征检测：只包含Base64字符集
        const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;

        // 长度必须是4的倍数（Base64编码特性）
        if (trimmed.length >= 4 && trimmed.length % 4 === 0 && base64Regex.test(trimmed)) {
            try {
                // 尝试用正确的UTF-8解码方式
                const binary = atob(trimmed);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    bytes[i] = binary.charCodeAt(i);
                }

                // 尝试UTF-8解码
                const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);

                // 解码成功且不全是控制字符，就认为是有效Base64
                const hasVisibleContent = decoded.split('').some(c => {
                    const code = c.charCodeAt(0);
                    return code >= 32; // 至少有一些可见字符
                });

                if (hasVisibleContent && decoded.length > 0) {
                    return 'base64';
                }
            } catch (e) {
                // UTF-8解码失败，可能是纯ASCII的Base64
                try {
                    const decoded = atob(trimmed);
                    // 检查是否大部分是可打印ASCII
                    const printableCount = decoded.split('').filter(c => {
                        const code = c.charCodeAt(0);
                        return code >= 32 && code <= 126;
                    }).length;

                    if (printableCount / decoded.length > 0.8) {
                        return 'base64';
                    }
                } catch (e2) {
                    // 完全解码失败
                }
            }
        }

        return 'text';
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
                        <span class="workspace__icon">${renderIcon('arrowsRightLeft', 24)}</span>
                        Base64 编码/解码
                    </h2>
                </div>

                <div class="tool-dual-panel">
                    <div class="tool-dual-panel__panels">
                        <div class="panel panel--left">
                            <div class="panel__header">
                                <span class="panel__label" id="base64-left-label">原文</span>
                                <button class="btn-icon" onclick="Base64Tool.copyLeft()" title="复制">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <textarea id="base64-left" class="panel__textarea"
                                      placeholder="输入文本或Base64编码..."
                                      spellcheck="false"
                                      autocorrect="off"
                                      autocapitalize="off"
                                      oninput="Base64Tool.onInput()"></textarea>
                        </div>

                        <div class="panel__switch">
                            <button class="btn-switch" onclick="Base64Tool.swap()" title="交换内容">
                                ${renderIcon('arrowsRightLeft', 24)}
                            </button>
                        </div>

                        <div class="panel panel--right">
                            <div class="panel__header">
                                <span class="panel__label" id="base64-right-label">Base64</span>
                                <button class="btn-icon" onclick="Base64Tool.copyRight()" title="复制">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <textarea id="base64-right" class="panel__textarea"
                                      placeholder="转换结果..."
                                      readonly></textarea>
                        </div>
                    </div>

                    <div class="tool__hint">
                        ${renderIcon('informationCircle', 16)} 智能检测：自动识别输入类型并转换
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化（渲染后调用）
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
        const leftEl = document.getElementById('base64-left');
        const rightEl = document.getElementById('base64-right');
        const leftLabel = document.getElementById('base64-left-label');
        const rightLabel = document.getElementById('base64-right-label');

        if (!leftEl || !rightEl) return;

        const input = leftEl.value;

        if (!input.trim()) {
            rightEl.value = '';
            leftLabel.textContent = '原文';
            rightLabel.textContent = 'Base64';
            return;
        }

        const type = this.detectInputType(input);

        try {
            let output;
            if (type === 'base64') {
                leftLabel.textContent = 'Base64';
                rightLabel.textContent = '解码结果';
                output = this.decode(input.trim());
                rightEl.value = output;
            } else {
                leftLabel.textContent = '原文';
                rightLabel.textContent = 'Base64';
                output = this.encode(input);
                rightEl.value = output;
            }

            // 记录历史（使用防抖，避免每次输入都记录）
            this._scheduleHistory(input, output, type === 'base64' ? 'decode' : 'encode');
        } catch (e) {
            rightEl.value = `转换失败: ${e.message}`;
        }
    },

    /**
     * 延迟记录历史（防止频繁记录）
     */
    _scheduleHistory(input, output, action) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'base64',
                input: `[${action}] ${input.substring(0, 100)}${input.length > 100 ? '...' : ''}`,
                output: output.substring(0, 100) + (output.length > 100 ? '...' : '')
            });
        }, 2000); // 用户停止输入2秒后记录
    },

    /**
     * Base64编码（支持Unicode）
     */
    encode(str) {
        const bytes = new TextEncoder().encode(str);
        let binary = '';
        bytes.forEach(b => binary += String.fromCharCode(b));
        return btoa(binary);
    },

    /**
     * Base64解码（支持Unicode）
     */
    decode(str) {
        const binary = atob(str);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    },

    /**
     * 交换左右内容（同时交换标签，不重新计算）
     */
    swap() {
        const leftEl = document.getElementById('base64-left');
        const rightEl = document.getElementById('base64-right');
        const leftLabel = document.getElementById('base64-left-label');
        const rightLabel = document.getElementById('base64-right-label');

        if (!leftEl || !rightEl) return;

        // 如果两边都是空的，不操作
        if (!leftEl.value && !rightEl.value) {
            Toast.warning('没有可交换的内容');
            return;
        }

        // 交换内容
        const tempValue = leftEl.value;
        leftEl.value = rightEl.value;
        rightEl.value = tempValue;

        // 交换标签
        const tempLabel = leftLabel.textContent;
        leftLabel.textContent = rightLabel.textContent;
        rightLabel.textContent = tempLabel;

        Toast.success('已交换');
    },

    /**
     * 复制左边内容
     */
    async copyLeft() {
        const leftEl = document.getElementById('base64-left');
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
        const rightEl = document.getElementById('base64-right');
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
window.Base64Tool = Base64Tool;

export default Base64Tool;
