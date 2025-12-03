/**
 * DevTools 2077 - 时间戳 工具
 *
 * 实时时钟 + 双向转换
 * 自动识别秒级/毫秒级时间戳
 */

import { renderIcon, copyToClipboard, formatDateTime } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const TimestampTool = {
    id: 'timestamp',
    title: '时间戳转换',
    icon: 'clock',
    category: 'time',
    description: '实时时钟 + 双向转换',

    // 自定义渲染标记
    customRender: true,

    // 时钟定时器
    _clockTimer: null,

    /**
     * 自定义渲染
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('clock', 24)}</span>
                        时间戳转换
                    </h2>
                </div>

                <div class="tool-timestamp">
                    <!-- 当前时间戳卡片 -->
                    <div class="ts-card ts-card--current">
                        <div class="ts-card__header">
                            <span class="ts-card__title">${renderIcon('clock', 16)} 当前时间戳</span>
                            <button class="btn-icon btn-icon--small" onclick="TimestampTool.refreshClock()" title="刷新">
                                ${renderIcon('arrowPath', 16)}
                            </button>
                        </div>
                        <div class="ts-card__body">
                            <div class="ts-current">
                                <span class="ts-current__value" id="ts-current-value">${Date.now()}</span>
                            </div>
                            <div class="ts-current__date" id="ts-current-date">
                                ${formatDateTime(new Date())}
                            </div>
                            <div class="ts-current__actions">
                                <button class="btn btn--small btn--secondary" onclick="TimestampTool.copyCurrentMs()">
                                    ${renderIcon('clipboard', 14)} 复制毫秒
                                </button>
                                <button class="btn btn--small btn--secondary" onclick="TimestampTool.copyCurrentSec()">
                                    ${renderIcon('clipboard', 14)} 复制秒
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 双向转换区 -->
                    <div class="ts-converters">
                        <!-- 时间戳 → 日期 -->
                        <div class="ts-card">
                            <div class="ts-card__header">
                                <span class="ts-card__title">时间戳 → 日期</span>
                            </div>
                            <div class="ts-card__body">
                                <div class="ts-row">
                                    <input type="text" class="ui-input" id="ts-input"
                                           placeholder="输入时间戳（秒或毫秒）"
                                           spellcheck="false" autocorrect="off" autocapitalize="off"
                                           oninput="TimestampTool.convertToDate()">
                                </div>
                                <div class="ts-row ts-row--result">
                                    <input type="text" class="ui-input" id="ts-date-result" readonly placeholder="转换结果">
                                    <button class="btn-icon" onclick="TimestampTool.copyDateResult()" title="复制">
                                        ${renderIcon('clipboard', 16)}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- 日期 → 时间戳 -->
                        <div class="ts-card">
                            <div class="ts-card__header">
                                <span class="ts-card__title">日期 → 时间戳</span>
                            </div>
                            <div class="ts-card__body">
                                <div class="ts-row">
                                    <input type="text" class="ui-input" id="ts-date-input"
                                           placeholder="输入日期 (2024-01-01 12:00:00)"
                                           spellcheck="false" autocorrect="off" autocapitalize="off"
                                           oninput="TimestampTool.convertToTimestamp()">
                                </div>
                                <div class="ts-results">
                                    <div class="ts-result-item">
                                        <span class="ts-result-item__label">秒:</span>
                                        <input type="text" class="ui-input ui-input--small" id="ts-sec-result" readonly>
                                        <button class="btn-icon btn-icon--small" onclick="TimestampTool.copyResult('sec')" title="复制">
                                            ${renderIcon('clipboard', 14)}
                                        </button>
                                    </div>
                                    <div class="ts-result-item">
                                        <span class="ts-result-item__label">毫秒:</span>
                                        <input type="text" class="ui-input ui-input--small" id="ts-ms-result" readonly>
                                        <button class="btn-icon btn-icon--small" onclick="TimestampTool.copyResult('ms')" title="复制">
                                            ${renderIcon('clipboard', 14)}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        // 启动实时时钟
        this.startClock();
    },

    /**
     * 销毁（切换工具时调用）
     */
    destroy() {
        this.stopClock();
    },

    /**
     * 启动实时时钟
     */
    startClock() {
        this.stopClock(); // 先停止已有的

        this._clockTimer = setInterval(() => {
            const now = Date.now();
            const valueEl = document.getElementById('ts-current-value');
            const dateEl = document.getElementById('ts-current-date');

            if (valueEl) valueEl.textContent = now;
            if (dateEl) dateEl.textContent = `${formatDateTime(new Date(now))} (北京时间)`;
        }, 1000);
    },

    /**
     * 停止时钟
     */
    stopClock() {
        if (this._clockTimer) {
            clearInterval(this._clockTimer);
            this._clockTimer = null;
        }
    },

    /**
     * 刷新时钟（手动触发）
     */
    refreshClock() {
        const now = Date.now();
        const valueEl = document.getElementById('ts-current-value');
        const dateEl = document.getElementById('ts-current-date');

        if (valueEl) valueEl.textContent = now;
        if (dateEl) dateEl.textContent = `${formatDateTime(new Date(now))} (北京时间)`;

        Toast.success('时间已刷新');
    },

    /**
     * 时间戳转日期
     */
    convertToDate() {
        const input = document.getElementById('ts-input')?.value?.trim() || '';
        const resultEl = document.getElementById('ts-date-result');

        if (!input) {
            if (resultEl) resultEl.value = '';
            return;
        }

        // 验证是否为数字
        if (!/^\d+$/.test(input)) {
            if (resultEl) resultEl.value = '请输入有效的时间戳（纯数字）';
            return;
        }

        try {
            let ms;
            const num = parseInt(input);

            // 自动识别秒级或毫秒级
            if (input.length <= 10) {
                ms = num * 1000;
            } else {
                ms = num;
            }

            const date = new Date(ms);

            if (isNaN(date.getTime())) {
                if (resultEl) resultEl.value = '无效的时间戳';
                return;
            }

            const result = formatDateTime(date);
            if (resultEl) {
                resultEl.value = result;
            }

            // 记录历史（使用防抖）
            this._scheduleHistory('toDate', input, result);

        } catch (e) {
            if (resultEl) resultEl.value = `转换失败: ${e.message}`;
        }
    },

    /**
     * 日期转时间戳
     */
    convertToTimestamp() {
        const input = document.getElementById('ts-date-input')?.value?.trim() || '';
        const secEl = document.getElementById('ts-sec-result');
        const msEl = document.getElementById('ts-ms-result');

        if (!input) {
            if (secEl) secEl.value = '';
            if (msEl) msEl.value = '';
            return;
        }

        try {
            const date = new Date(input);

            if (isNaN(date.getTime())) {
                if (secEl) secEl.value = '无法解析日期格式';
                if (msEl) msEl.value = '';
                return;
            }

            const ms = date.getTime();
            const sec = Math.floor(ms / 1000);

            if (secEl) secEl.value = sec;
            if (msEl) msEl.value = ms;

            // 记录历史（使用防抖）
            this._scheduleHistory('toTimestamp', input, `秒:${sec} 毫秒:${ms}`);

        } catch (e) {
            if (secEl) secEl.value = `转换失败: ${e.message}`;
            if (msEl) msEl.value = '';
        }
    },

    /**
     * 复制日期结果
     */
    async copyDateResult() {
        const el = document.getElementById('ts-date-result');
        if (!el || !el.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(el.value);
        if (success) {
            Toast.success('已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 复制当前毫秒时间戳
     */
    async copyCurrentMs() {
        const success = await copyToClipboard(String(Date.now()));
        if (success) {
            Toast.success('毫秒时间戳已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 复制当前秒时间戳
     */
    async copyCurrentSec() {
        const success = await copyToClipboard(String(Math.floor(Date.now() / 1000)));
        if (success) {
            Toast.success('秒时间戳已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 复制结果
     */
    async copyResult(type) {
        const el = document.getElementById(type === 'sec' ? 'ts-sec-result' : 'ts-ms-result');
        if (!el || !el.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(el.value);
        if (success) {
            Toast.success('已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 延迟记录历史
     */
    _scheduleHistory(action, input, output) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'timestamp',
                input: `[${action}] ${input}`,
                output: output
            });
        }, 2000);
    }
};

// 暴露到全局
window.TimestampTool = TimestampTool;

export default TimestampTool;
