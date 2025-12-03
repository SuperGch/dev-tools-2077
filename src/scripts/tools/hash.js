/**
 * DevTools 2077 - 哈希计算 工具
 *
 * 多结果同时展示：SHA-1, SHA-256, SHA-512（MD5可选）
 * 即时计算：输入即计算
 * 大写/小写切换
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const HashTool = {
    id: 'hash',
    title: '哈希计算',
    icon: 'fingerprint',
    category: 'encode',
    description: '多种算法同时计算',

    // 自定义渲染标记
    customRender: true,

    // 选项
    uppercase: false,

    /**
     * 自定义渲染
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('fingerprint', 24)}</span>
                        哈希计算
                    </h2>
                </div>

                <div class="tool-hash">
                <div class="tool-hash__input">
                    <textarea id="hash-input" placeholder="输入要计算哈希的文本..."
                              spellcheck="false"
                              autocorrect="off"
                              autocapitalize="off"
                              oninput="HashTool.calculate()"></textarea>
                </div>

                <div class="tool-hash__divider"></div>

                <div class="tool-hash__results">
                    <div class="hash-row">
                        <span class="hash-row__label">SHA-1</span>
                        <input id="hash-sha1" class="hash-row__value" readonly placeholder="等待输入...">
                        <button class="btn-icon" onclick="HashTool.copy('sha1')" title="复制">
                            ${renderIcon('clipboard', 16)}
                        </button>
                    </div>

                    <div class="hash-row">
                        <span class="hash-row__label">SHA-256</span>
                        <input id="hash-sha256" class="hash-row__value" readonly placeholder="等待输入...">
                        <button class="btn-icon" onclick="HashTool.copy('sha256')" title="复制">
                            ${renderIcon('clipboard', 16)}
                        </button>
                    </div>

                    <div class="hash-row">
                        <span class="hash-row__label">SHA-384</span>
                        <input id="hash-sha384" class="hash-row__value" readonly placeholder="等待输入...">
                        <button class="btn-icon" onclick="HashTool.copy('sha384')" title="复制">
                            ${renderIcon('clipboard', 16)}
                        </button>
                    </div>

                    <div class="hash-row">
                        <span class="hash-row__label">SHA-512</span>
                        <input id="hash-sha512" class="hash-row__value" readonly placeholder="等待输入...">
                        <button class="btn-icon" onclick="HashTool.copy('sha512')" title="复制">
                            ${renderIcon('clipboard', 16)}
                        </button>
                    </div>
                </div>

                <div class="tool-hash__options">
                    <label class="checkbox-label">
                        <input type="checkbox" id="hash-uppercase" onchange="HashTool.toggleUppercase()">
                        <span>大写输出</span>
                    </label>
                </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        this._debouncedCalc = debounce(() => this._calculate(), 200);
        this.uppercase = false;
    },

    /**
     * 计算哈希
     */
    calculate() {
        if (this._debouncedCalc) {
            this._debouncedCalc();
        } else {
            this._calculate();
        }
    },

    /**
     * 实际计算
     */
    async _calculate() {
        const input = document.getElementById('hash-input')?.value || '';

        if (!input) {
            this.clearResults();
            return;
        }

        try {
            // 并行计算所有哈希
            const [sha1, sha256, sha384, sha512] = await Promise.all([
                this.computeHash(input, 'SHA-1'),
                this.computeHash(input, 'SHA-256'),
                this.computeHash(input, 'SHA-384'),
                this.computeHash(input, 'SHA-512')
            ]);

            this.setResult('sha1', sha1);
            this.setResult('sha256', sha256);
            this.setResult('sha384', sha384);
            this.setResult('sha512', sha512);

            // 记录历史（使用防抖）
            this._scheduleHistory(input, sha256);

        } catch (e) {
            console.error('[HashTool] 计算失败:', e);
            Toast.error('哈希计算失败');
        }
    },

    /**
     * 延迟记录历史
     */
    _scheduleHistory(input, output) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'hash',
                input: input.substring(0, 100) + (input.length > 100 ? '...' : ''),
                output: `SHA-256: ${output.substring(0, 32)}...`
            });
        }, 2000);
    },

    /**
     * 使用Web Crypto API计算哈希
     */
    async computeHash(message, algorithm) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest(algorithm, msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    },

    /**
     * 设置结果
     */
    setResult(type, hash) {
        const el = document.getElementById(`hash-${type}`);
        if (el) {
            el.value = this.uppercase ? hash.toUpperCase() : hash;
        }
    },

    /**
     * 清空结果
     */
    clearResults() {
        ['sha1', 'sha256', 'sha384', 'sha512'].forEach(type => {
            const el = document.getElementById(`hash-${type}`);
            if (el) el.value = '';
        });
    },

    /**
     * 切换大小写
     */
    toggleUppercase() {
        const checkbox = document.getElementById('hash-uppercase');
        this.uppercase = checkbox?.checked || false;

        // 重新格式化现有结果
        ['sha1', 'sha256', 'sha384', 'sha512'].forEach(type => {
            const el = document.getElementById(`hash-${type}`);
            if (el && el.value) {
                el.value = this.uppercase ? el.value.toUpperCase() : el.value.toLowerCase();
            }
        });
    },

    /**
     * 复制指定算法的结果
     */
    async copy(type) {
        const el = document.getElementById(`hash-${type}`);
        if (!el || !el.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(el.value);
        if (success) {
            Toast.success(`${type.toUpperCase()} 已复制`);
        } else {
            Toast.error('复制失败');
        }
    }
};

// 暴露到全局
window.HashTool = HashTool;

export default HashTool;
