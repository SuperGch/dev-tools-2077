/**
 * DevTools 2077 - 二维码生成器
 *
 * 功能：文本/URL 生成二维码
 * 使用 qrcode-generator 库（kazuhikoarase）
 */

import { renderIcon } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import qrcode from '../lib/qrcode-generator.js';

const QRCodeTool = {
    // ==================== 工具元数据 ====================
    id: 'qrcode',
    title: '二维码生成',
    icon: 'qrCode',
    category: 'generate',
    description: '文本/URL生成二维码',

    customRender: true,

    // 配置
    config: {
        size: 256,
        darkColor: '#00D4FF',
        lightColor: '#0a0a0a',
        errorCorrectionLevel: 'M'
    },

    // 当前是否已生成
    hasGenerated: false,

    // ==================== 生命周期方法 ====================

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('qrCode', 24)}</span>
                        二维码生成器
                    </h2>
                </div>

                <div class="tool-qrcode">
                    <div class="qrcode-input-section">
                        <textarea id="qr-input" placeholder="输入文本或 URL..."
                                  oninput="QRCodeTool.onInputChange()"></textarea>
                    </div>

                    <div class="qrcode-config">
                        <div class="qrcode-config__field">
                            <label>尺寸</label>
                            <select id="qr-size" onchange="QRCodeTool.onConfigChange()">
                                <option value="128">128 x 128</option>
                                <option value="256" selected>256 x 256</option>
                                <option value="512">512 x 512</option>
                            </select>
                        </div>
                        <div class="qrcode-config__field">
                            <label>纠错级别</label>
                            <select id="qr-ecc" onchange="QRCodeTool.onConfigChange()">
                                <option value="L">L (7%)</option>
                                <option value="M" selected>M (15%)</option>
                                <option value="Q">Q (25%)</option>
                                <option value="H">H (30%)</option>
                            </select>
                        </div>
                        <div class="qrcode-config__field">
                            <label>前景色</label>
                            <input type="color" id="qr-dark" value="#00D4FF" onchange="QRCodeTool.onConfigChange()">
                        </div>
                        <div class="qrcode-config__field">
                            <label>背景色</label>
                            <input type="color" id="qr-light" value="#0a0a0a" onchange="QRCodeTool.onConfigChange()">
                        </div>
                    </div>

                    <div class="qrcode-preview">
                        <canvas id="qr-canvas" width="256" height="256"></canvas>
                        <div class="qrcode-empty" id="qr-empty">输入内容后点击生成</div>
                    </div>

                    <div class="qrcode-actions">
                        <button class="btn btn--primary" onclick="QRCodeTool.generate()">
                            ${renderIcon('bolt', 16)} 生成二维码
                        </button>
                        <button class="btn btn--secondary" onclick="QRCodeTool.download()">
                            ${renderIcon('arrowDownTray', 16)} 下载 PNG
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        console.log('[QRCode] 初始化');
        this.hasGenerated = false;
    },

    destroy() {
        console.log('[QRCode] 销毁');
        this.hasGenerated = false;
    },

    // ==================== 事件处理 ====================

    onInputChange() {
        if (this.hasGenerated) {
            this.clearPreview();
            this.hasGenerated = false;
        }
    },

    onConfigChange() {
        this.config.size = parseInt(document.getElementById('qr-size').value);
        this.config.errorCorrectionLevel = document.getElementById('qr-ecc').value;
        this.config.darkColor = document.getElementById('qr-dark').value;
        this.config.lightColor = document.getElementById('qr-light').value;

        const canvas = document.getElementById('qr-canvas');
        canvas.width = this.config.size;
        canvas.height = this.config.size;

        if (this.hasGenerated) {
            this.clearPreview();
            this.hasGenerated = false;
        }
    },

    clearPreview() {
        const canvas = document.getElementById('qr-canvas');
        const emptyEl = document.getElementById('qr-empty');
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        emptyEl.style.display = 'flex';
        emptyEl.textContent = '配置已更改，请重新生成';
    },

    // ==================== 二维码生成 ====================

    generate() {
        const input = document.getElementById('qr-input').value.trim();
        const canvas = document.getElementById('qr-canvas');
        const emptyEl = document.getElementById('qr-empty');

        if (!input) {
            Toast.warning('请输入内容');
            return;
        }

        try {
            // 使用 qrcode-generator 库
            // typeNumber 0 = 自动选择最小版本
            const qr = qrcode(0, this.config.errorCorrectionLevel);
            qr.addData(input);
            qr.make();

            // 绘制到 Canvas
            this.drawQR(canvas, qr);

            emptyEl.style.display = 'none';
            this.hasGenerated = true;
            Toast.success('二维码已生成');

        } catch (e) {
            console.error('[QRCode] 生成失败:', e);
            Toast.error('生成失败: ' + e.message);
        }
    },

    /**
     * 绘制 QR Code 到 Canvas
     */
    drawQR(canvas, qr) {
        const ctx = canvas.getContext('2d');
        const { size, darkColor, lightColor } = this.config;
        const moduleCount = qr.getModuleCount();
        const cellSize = size / moduleCount;

        // 清空并填充背景
        ctx.fillStyle = lightColor;
        ctx.fillRect(0, 0, size, size);

        // 绘制模块
        ctx.fillStyle = darkColor;
        for (let row = 0; row < moduleCount; row++) {
            for (let col = 0; col < moduleCount; col++) {
                if (qr.isDark(row, col)) {
                    ctx.fillRect(
                        col * cellSize,
                        row * cellSize,
                        cellSize,
                        cellSize
                    );
                }
            }
        }
    },

    /**
     * 下载二维码
     */
    download() {
        const canvas = document.getElementById('qr-canvas');
        const input = document.getElementById('qr-input').value.trim();

        if (!input || !this.hasGenerated) {
            Toast.warning('请先生成二维码');
            return;
        }

        const link = document.createElement('a');
        link.download = `qrcode_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        Toast.success('二维码已下载');
    }
};

window.QRCodeTool = QRCodeTool;

export default QRCodeTool;
