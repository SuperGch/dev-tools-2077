/**
 * DevTools 2077 - UUID 生成器
 *
 * 功能：批量生成 UUID v4
 * 支持选项：生成数量、大小写、是否带连字符
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const UUIDTool = {
    // ==================== 工具元数据 ====================
    id: 'uuid',
    title: 'UUID生成',
    icon: 'key',
    category: 'generate',
    description: '批量生成UUID v4',

    // 自定义渲染标记
    customRender: true,

    // ==================== 工具状态 ====================
    options: {
        count: 5,           // 生成数量
        uppercase: false,   // 大写
        hyphen: true,       // 连字符
        braces: false       // 花括号包裹
    },

    // ==================== 生命周期方法 ====================

    /**
     * 渲染工具UI
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('key', 24)}</span>
                        UUID 生成器
                    </h2>
                </div>

                <div class="tool-uuid">
                    <!-- 配置区 -->
                    <div class="tool-uuid__config">
                        <div class="uuid-config__row">
                            <div class="uuid-config__field">
                                <label>生成数量</label>
                                <input type="number" id="uuid-count" value="5" min="1" max="100"
                                       onchange="UUIDTool.updateOption('count', this.value)">
                            </div>
                            <div class="uuid-config__options">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="uuid-uppercase"
                                           onchange="UUIDTool.updateOption('uppercase', this.checked)">
                                    <span>大写</span>
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" id="uuid-hyphen" checked
                                           onchange="UUIDTool.updateOption('hyphen', this.checked)">
                                    <span>连字符</span>
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" id="uuid-braces"
                                           onchange="UUIDTool.updateOption('braces', this.checked)">
                                    <span>花括号</span>
                                </label>
                            </div>
                            <button class="btn btn--primary" onclick="UUIDTool.generate()">
                                ${renderIcon('bolt', 16)} 生成
                            </button>
                        </div>
                    </div>

                    <!-- 结果区 -->
                    <div class="tool-uuid__result">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">生成结果</span>
                                <div class="panel__actions">
                                    <button class="btn-icon" onclick="UUIDTool.copyAll()" title="复制全部">
                                        ${renderIcon('clipboard', 16)}
                                    </button>
                                </div>
                            </div>
                            <div class="uuid-list" id="uuid-list">
                                <div class="uuid-empty">点击"生成"按钮创建 UUID</div>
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
        console.log('[UUID] 初始化');
        this.options = { count: 5, uppercase: false, hyphen: true, braces: false };
    },

    /**
     * 销毁
     */
    destroy() {
        console.log('[UUID] 销毁');
    },

    // ==================== 交互逻辑 ====================

    /**
     * 更新选项
     */
    updateOption(key, value) {
        if (key === 'count') {
            this.options.count = Math.min(100, Math.max(1, parseInt(value) || 5));
        } else {
            this.options[key] = value;
        }
    },

    /**
     * 生成 UUID
     */
    generate() {
        const { count, uppercase, hyphen, braces } = this.options;
        const uuids = [];

        for (let i = 0; i < count; i++) {
            let uuid = this.generateUUIDv4();

            if (!hyphen) {
                uuid = uuid.replace(/-/g, '');
            }
            if (uppercase) {
                uuid = uuid.toUpperCase();
            }
            if (braces) {
                uuid = `{${uuid}}`;
            }

            uuids.push(uuid);
        }

        this.renderResults(uuids);
        Toast.success(`已生成 ${count} 个 UUID`);

        // 记录历史
        AppState.addHistory({
            tool: 'uuid',
            input: `生成 ${count} 个 UUID`,
            output: uuids[0] + (count > 1 ? ` ... (共${count}个)` : '')
        });
    },

    /**
     * 生成 UUID v4 (RFC 4122)
     */
    generateUUIDv4() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },

    /**
     * 渲染结果列表
     */
    renderResults(uuids) {
        const listEl = document.getElementById('uuid-list');
        if (!listEl) return;

        const html = uuids.map((uuid, index) => `
            <div class="uuid-item">
                <span class="uuid-item__index">${index + 1}</span>
                <code class="uuid-item__value">${uuid}</code>
                <button class="btn-icon btn-icon--small" onclick="UUIDTool.copySingle('${uuid}')" title="复制">
                    ${renderIcon('clipboard', 14)}
                </button>
            </div>
        `).join('');

        listEl.innerHTML = html;
    },

    /**
     * 复制单个
     */
    async copySingle(uuid) {
        const success = await copyToClipboard(uuid);
        if (success) {
            Toast.success('已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 复制全部
     */
    async copyAll() {
        const listEl = document.getElementById('uuid-list');
        if (!listEl) return;

        const uuids = Array.from(listEl.querySelectorAll('.uuid-item__value'))
            .map(el => el.textContent);

        if (uuids.length === 0) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const text = uuids.join('\n');
        const success = await copyToClipboard(text);
        if (success) {
            Toast.success(`已复制 ${uuids.length} 个 UUID`);
        } else {
            Toast.error('复制失败');
        }
    }
};

// 暴露到全局
window.UUIDTool = UUIDTool;

export default UUIDTool;
