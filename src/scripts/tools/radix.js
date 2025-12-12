/**
 * DevTools 2077 - 进制转换工具
 *
 * 功能：二进制/八进制/十进制/十六进制互转
 * 支持：大数字（BigInt）、实时转换
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';

const RadixTool = {
    // ==================== 工具元数据 ====================
    id: 'radix',
    title: '进制转换',
    icon: 'calculator',
    category: 'convert',
    description: '二/八/十/十六进制',

    customRender: true,

    // ==================== 生命周期方法 ====================

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('calculator', 24)}</span>
                        进制转换
                    </h2>
                </div>

                <div class="tool-radix">
                    <div class="radix-inputs">
                        <!-- 二进制 -->
                        <div class="radix-row">
                            <div class="radix-row__label">
                                <span class="radix-badge radix-badge--bin">BIN</span>
                                <span>二进制</span>
                            </div>
                            <div class="radix-row__input">
                                <input type="text" id="radix-bin" placeholder="0 或 1"
                                       oninput="RadixTool.convert('bin', this.value)">
                                <button class="btn-icon btn-icon--small" onclick="RadixTool.copy('bin')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                        </div>

                        <!-- 八进制 -->
                        <div class="radix-row">
                            <div class="radix-row__label">
                                <span class="radix-badge radix-badge--oct">OCT</span>
                                <span>八进制</span>
                            </div>
                            <div class="radix-row__input">
                                <input type="text" id="radix-oct" placeholder="0-7"
                                       oninput="RadixTool.convert('oct', this.value)">
                                <button class="btn-icon btn-icon--small" onclick="RadixTool.copy('oct')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                        </div>

                        <!-- 十进制 -->
                        <div class="radix-row">
                            <div class="radix-row__label">
                                <span class="radix-badge radix-badge--dec">DEC</span>
                                <span>十进制</span>
                            </div>
                            <div class="radix-row__input">
                                <input type="text" id="radix-dec" placeholder="0-9"
                                       oninput="RadixTool.convert('dec', this.value)">
                                <button class="btn-icon btn-icon--small" onclick="RadixTool.copy('dec')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                        </div>

                        <!-- 十六进制 -->
                        <div class="radix-row">
                            <div class="radix-row__label">
                                <span class="radix-badge radix-badge--hex">HEX</span>
                                <span>十六进制</span>
                            </div>
                            <div class="radix-row__input">
                                <input type="text" id="radix-hex" placeholder="0-9, A-F"
                                       oninput="RadixTool.convert('hex', this.value)">
                                <button class="btn-icon btn-icon--small" onclick="RadixTool.copy('hex')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="radix-status" id="radix-status">输入任意进制数值，自动转换其他格式</div>
                </div>
            </div>
        `;
    },

    init() {
        console.log('[Radix] 初始化');
    },

    destroy() {
        console.log('[Radix] 销毁');
    },

    // ==================== 核心转换 ====================

    convert(source, value) {
        const statusEl = document.getElementById('radix-status');
        value = value.trim().toUpperCase();

        if (!value) {
            this.clearAll();
            if (statusEl) statusEl.textContent = '输入任意进制数值，自动转换其他格式';
            return;
        }

        try {
            // 验证并解析输入
            const radixMap = { bin: 2, oct: 8, dec: 10, hex: 16 };
            const radix = radixMap[source];

            // 验证输入格式
            const patterns = {
                bin: /^[01]+$/,
                oct: /^[0-7]+$/,
                dec: /^[0-9]+$/,
                hex: /^[0-9A-F]+$/
            };

            if (!patterns[source].test(value)) {
                throw new Error(`无效的${source.toUpperCase()}格式`);
            }

            // 使用 BigInt 支持大数字
            const decimal = BigInt(parseInt(value, radix).toString());

            // 更新所有输入框（除了源）
            if (source !== 'bin') document.getElementById('radix-bin').value = decimal.toString(2);
            if (source !== 'oct') document.getElementById('radix-oct').value = decimal.toString(8);
            if (source !== 'dec') document.getElementById('radix-dec').value = decimal.toString(10);
            if (source !== 'hex') document.getElementById('radix-hex').value = decimal.toString(16).toUpperCase();

            if (statusEl) {
                statusEl.textContent = `✅ 十进制值: ${decimal.toString(10)}`;
                statusEl.className = 'radix-status radix-status--success';
            }

        } catch (e) {
            if (statusEl) {
                statusEl.textContent = `❌ ${e.message}`;
                statusEl.className = 'radix-status radix-status--error';
            }
        }
    },

    clearAll() {
        ['bin', 'oct', 'dec', 'hex'].forEach(id => {
            const el = document.getElementById(`radix-${id}`);
            if (el) el.value = '';
        });
    },

    async copy(type) {
        const el = document.getElementById(`radix-${type}`);
        if (!el || !el.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(el.value);
        if (success) {
            Toast.success(`已复制 ${type.toUpperCase()}: ${el.value}`);
        } else {
            Toast.error('复制失败');
        }
    }
};

window.RadixTool = RadixTool;

export default RadixTool;
