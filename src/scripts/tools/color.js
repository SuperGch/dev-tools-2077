/**
 * DevTools 2077 - 颜色转换工具
 *
 * 功能：HEX ↔ RGB ↔ HSL 互转
 * 支持：颜色选择器、实时预览
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const ColorTool = {
    // ==================== 工具元数据 ====================
    id: 'color',
    title: '颜色转换',
    icon: 'swatch',
    category: 'convert',
    description: 'HEX/RGB/HSL互转',

    // 自定义渲染标记
    customRender: true,

    // ==================== 工具状态 ====================
    currentColor: {
        hex: '#00D4FF',
        rgb: { r: 0, g: 212, b: 255 },
        hsl: { h: 190, s: 100, l: 50 }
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
                        <span class="workspace__icon">${renderIcon('swatch', 24)}</span>
                        颜色转换
                    </h2>
                </div>

                <div class="tool-color">
                    <!-- 颜色预览区 -->
                    <div class="color-preview-section">
                        <div class="color-preview" id="color-preview" style="background: #00D4FF;">
                            <input type="color" id="color-picker" value="#00D4FF"
                                   onchange="ColorTool.onColorPickerChange(this.value)">
                        </div>
                        <div class="color-preview__label">点击选择颜色</div>
                    </div>

                    <!-- 颜色值输入区 -->
                    <div class="color-inputs">
                        <!-- HEX -->
                        <div class="color-input-group">
                            <div class="color-input-group__header">
                                <span class="color-input-group__label">HEX</span>
                                <button class="btn-icon btn-icon--small" onclick="ColorTool.copy('hex')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                            <input type="text" id="color-hex" class="color-input" value="#00D4FF"
                                   oninput="ColorTool.onHexInput(this.value)" placeholder="#RRGGBB">
                        </div>

                        <!-- RGB -->
                        <div class="color-input-group">
                            <div class="color-input-group__header">
                                <span class="color-input-group__label">RGB</span>
                                <button class="btn-icon btn-icon--small" onclick="ColorTool.copy('rgb')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                            <div class="color-rgb-inputs">
                                <div class="color-rgb-field">
                                    <label>R</label>
                                    <input type="number" id="color-r" value="0" min="0" max="255"
                                           oninput="ColorTool.onRgbInput()">
                                </div>
                                <div class="color-rgb-field">
                                    <label>G</label>
                                    <input type="number" id="color-g" value="212" min="0" max="255"
                                           oninput="ColorTool.onRgbInput()">
                                </div>
                                <div class="color-rgb-field">
                                    <label>B</label>
                                    <input type="number" id="color-b" value="255" min="0" max="255"
                                           oninput="ColorTool.onRgbInput()">
                                </div>
                            </div>
                        </div>

                        <!-- HSL -->
                        <div class="color-input-group">
                            <div class="color-input-group__header">
                                <span class="color-input-group__label">HSL</span>
                                <button class="btn-icon btn-icon--small" onclick="ColorTool.copy('hsl')" title="复制">
                                    ${renderIcon('clipboard', 14)}
                                </button>
                            </div>
                            <div class="color-hsl-inputs">
                                <div class="color-hsl-field">
                                    <label>H</label>
                                    <input type="number" id="color-h" value="190" min="0" max="360"
                                           oninput="ColorTool.onHslInput()">
                                    <span>°</span>
                                </div>
                                <div class="color-hsl-field">
                                    <label>S</label>
                                    <input type="number" id="color-s" value="100" min="0" max="100"
                                           oninput="ColorTool.onHslInput()">
                                    <span>%</span>
                                </div>
                                <div class="color-hsl-field">
                                    <label>L</label>
                                    <input type="number" id="color-l" value="50" min="0" max="100"
                                           oninput="ColorTool.onHslInput()">
                                    <span>%</span>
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
        console.log('[Color] 初始化');
        this.currentColor = {
            hex: '#00D4FF',
            rgb: { r: 0, g: 212, b: 255 },
            hsl: { h: 190, s: 100, l: 50 }
        };
    },

    /**
     * 销毁
     */
    destroy() {
        console.log('[Color] 销毁');
    },

    // ==================== 输入处理 ====================

    /**
     * 颜色选择器变化
     */
    onColorPickerChange(hex) {
        this.setColorFromHex(hex);
    },

    /**
     * HEX 输入
     */
    onHexInput(value) {
        let hex = value.trim();
        if (!hex.startsWith('#')) hex = '#' + hex;

        // 验证 HEX 格式
        if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex)) {
            // 扩展 3 位到 6 位
            if (hex.length === 4) {
                hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
            }
            this.setColorFromHex(hex, false);
        }
    },

    /**
     * RGB 输入
     */
    onRgbInput() {
        const r = this.clamp(parseInt(document.getElementById('color-r').value) || 0, 0, 255);
        const g = this.clamp(parseInt(document.getElementById('color-g').value) || 0, 0, 255);
        const b = this.clamp(parseInt(document.getElementById('color-b').value) || 0, 0, 255);
        this.setColorFromRgb({ r, g, b }, false);
    },

    /**
     * HSL 输入
     */
    onHslInput() {
        const h = this.clamp(parseInt(document.getElementById('color-h').value) || 0, 0, 360);
        const s = this.clamp(parseInt(document.getElementById('color-s').value) || 0, 0, 100);
        const l = this.clamp(parseInt(document.getElementById('color-l').value) || 0, 0, 100);
        this.setColorFromHsl({ h, s, l }, false);
    },

    // ==================== 颜色设置 ====================

    setColorFromHex(hex, updateHexInput = true) {
        this.currentColor.hex = hex.toUpperCase();
        this.currentColor.rgb = this.hexToRgb(hex);
        this.currentColor.hsl = this.rgbToHsl(this.currentColor.rgb);
        this.updateUI(updateHexInput);
    },

    setColorFromRgb(rgb, updateRgbInput = true) {
        this.currentColor.rgb = rgb;
        this.currentColor.hex = this.rgbToHex(rgb);
        this.currentColor.hsl = this.rgbToHsl(rgb);
        this.updateUI(true, updateRgbInput);
    },

    setColorFromHsl(hsl, updateHslInput = true) {
        this.currentColor.hsl = hsl;
        this.currentColor.rgb = this.hslToRgb(hsl);
        this.currentColor.hex = this.rgbToHex(this.currentColor.rgb);
        this.updateUI(true, true, updateHslInput);
    },

    // ==================== UI 更新 ====================

    updateUI(updateHex = true, updateRgb = true, updateHsl = true) {
        const { hex, rgb, hsl } = this.currentColor;

        // 更新预览
        const preview = document.getElementById('color-preview');
        const picker = document.getElementById('color-picker');
        if (preview) preview.style.background = hex;
        if (picker) picker.value = hex;

        // 更新输入框
        if (updateHex) {
            const hexInput = document.getElementById('color-hex');
            if (hexInput) hexInput.value = hex;
        }

        if (updateRgb) {
            const rInput = document.getElementById('color-r');
            const gInput = document.getElementById('color-g');
            const bInput = document.getElementById('color-b');
            if (rInput) rInput.value = rgb.r;
            if (gInput) gInput.value = rgb.g;
            if (bInput) bInput.value = rgb.b;
        }

        if (updateHsl) {
            const hInput = document.getElementById('color-h');
            const sInput = document.getElementById('color-s');
            const lInput = document.getElementById('color-l');
            if (hInput) hInput.value = Math.round(hsl.h);
            if (sInput) sInput.value = Math.round(hsl.s);
            if (lInput) lInput.value = Math.round(hsl.l);
        }
    },

    // ==================== 颜色转换算法 ====================

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    },

    rgbToHex({ r, g, b }) {
        return '#' + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('').toUpperCase();
    },

    rgbToHsl({ r, g, b }) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }
        return { h: h * 360, s: s * 100, l: l * 100 };
    },

    hslToRgb({ h, s, l }) {
        h /= 360; s /= 100; l /= 100;
        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    },

    // ==================== 工具方法 ====================

    clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    },

    /**
     * 复制颜色值
     */
    async copy(format) {
        const { hex, rgb, hsl } = this.currentColor;
        let text = '';

        switch (format) {
            case 'hex': text = hex; break;
            case 'rgb': text = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`; break;
            case 'hsl': text = `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`; break;
        }

        const success = await copyToClipboard(text);
        if (success) {
            Toast.success(`已复制: ${text}`);
            AppState.addHistory({
                tool: 'color',
                input: hex,
                output: text
            });
        } else {
            Toast.error('复制失败');
        }
    }
};

// 暴露到全局
window.ColorTool = ColorTool;

export default ColorTool;