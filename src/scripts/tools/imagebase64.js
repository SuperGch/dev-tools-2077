/**
 * DevTools 2077 - 图片 Base64 转换工具
 *
 * 功能：图片 ↔ Base64 双向转换
 * 支持：拖拽上传、预览、下载
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';

const ImageBase64Tool = {
    // ==================== 工具元数据 ====================
    id: 'imagebase64',
    title: '图片Base64',
    icon: 'photo',
    category: 'convert',
    description: '图片与Base64互转',

    customRender: true,

    // ==================== 生命周期方法 ====================

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('photo', 24)}</span>
                        图片 Base64 转换
                    </h2>
                </div>

                <div class="tool-imgbase64">
                    <!-- Tab 切换 -->
                    <div class="imgbase64-tabs">
                        <button class="imgbase64-tab active" data-tab="toBase64" onclick="ImageBase64Tool.switchTab('toBase64')">
                            图片 → Base64
                        </button>
                        <button class="imgbase64-tab" data-tab="toImage" onclick="ImageBase64Tool.switchTab('toImage')">
                            Base64 → 图片
                        </button>
                    </div>

                    <!-- 图片转Base64 -->
                    <div class="imgbase64-panel" id="panel-toBase64">
                        <div class="imgbase64-dropzone" id="dropzone"
                             ondrop="ImageBase64Tool.handleDrop(event)"
                             ondragover="ImageBase64Tool.handleDragOver(event)"
                             ondragleave="ImageBase64Tool.handleDragLeave(event)">
                            <input type="file" id="file-input" accept="image/*" hidden
                                   onchange="ImageBase64Tool.handleFileSelect(event)">
                            <div class="dropzone-content">
                                <div class="dropzone-icon">${renderIcon('photo', 48)}</div>
                                <p>拖拽图片到这里，或 <a href="#" onclick="document.getElementById('file-input').click(); return false;">点击选择</a></p>
                                <span class="dropzone-hint">支持 PNG, JPG, GIF, WebP</span>
                            </div>
                        </div>

                        <div class="imgbase64-preview" id="img-preview" style="display: none;">
                            <img id="preview-img" src="" alt="预览">
                            <div class="preview-info" id="preview-info"></div>
                        </div>

                        <div class="imgbase64-result" id="base64-result" style="display: none;">
                            <div class="result-header">
                                <span>Base64 结果</span>
                                <div class="result-actions">
                                    <button class="btn btn--small btn--secondary" onclick="ImageBase64Tool.copyBase64()">
                                        ${renderIcon('clipboard', 14)} 复制
                                    </button>
                                </div>
                            </div>
                            <textarea id="base64-output" readonly></textarea>
                        </div>
                    </div>

                    <!-- Base64转图片 -->
                    <div class="imgbase64-panel" id="panel-toImage" style="display: none;">
                        <div class="imgbase64-input-section">
                            <textarea id="base64-input" placeholder="粘贴 Base64 字符串（可带或不带 data:image 前缀）"
                                      oninput="ImageBase64Tool.decodeBase64()"></textarea>
                        </div>

                        <div class="imgbase64-decoded" id="decoded-preview" style="display: none;">
                            <img id="decoded-img" src="" alt="解码图片">
                            <div class="decoded-actions">
                                <button class="btn btn--primary" onclick="ImageBase64Tool.downloadImage()">
                                    ${renderIcon('arrowDownTray', 16)} 下载图片
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        console.log('[ImageBase64] 初始化');
    },

    destroy() {
        console.log('[ImageBase64] 销毁');
    },

    // ==================== Tab 切换 ====================

    switchTab(tab) {
        document.querySelectorAll('.imgbase64-tab').forEach(el => {
            el.classList.toggle('active', el.dataset.tab === tab);
        });
        document.getElementById('panel-toBase64').style.display = tab === 'toBase64' ? 'flex' : 'none';
        document.getElementById('panel-toImage').style.display = tab === 'toImage' ? 'flex' : 'none';
    },

    // ==================== 图片转 Base64 ====================

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    },

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    },

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            this.processImage(file);
        } else {
            Toast.error('请拖入图片文件');
        }
    },

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) this.processImage(file);
    },

    processImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target.result;

            // 显示预览
            const previewEl = document.getElementById('img-preview');
            const previewImg = document.getElementById('preview-img');
            const previewInfo = document.getElementById('preview-info');
            previewImg.src = base64;
            previewEl.style.display = 'block';

            // 显示信息
            const sizeKB = (file.size / 1024).toFixed(2);
            const base64Len = base64.length;
            previewInfo.innerHTML = `
                <span>📁 ${file.name}</span>
                <span>📐 ${sizeKB} KB</span>
                <span>📝 Base64: ${base64Len} 字符</span>
            `;

            // 显示 Base64 结果
            const resultEl = document.getElementById('base64-result');
            const outputEl = document.getElementById('base64-output');
            outputEl.value = base64;
            resultEl.style.display = 'block';

            Toast.success('图片已转换');
        };
        reader.readAsDataURL(file);
    },

    async copyBase64() {
        const output = document.getElementById('base64-output');
        if (!output || !output.value) {
            Toast.warning('没有可复制的内容');
            return;
        }
        const success = await copyToClipboard(output.value);
        if (success) {
            Toast.success('Base64 已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    // ==================== Base64 转图片 ====================

    decodeBase64() {
        const input = document.getElementById('base64-input').value.trim();
        const previewEl = document.getElementById('decoded-preview');
        const imgEl = document.getElementById('decoded-img');

        if (!input) {
            previewEl.style.display = 'none';
            return;
        }

        // 自动补全 data URL 前缀
        let dataUrl = input;
        if (!input.startsWith('data:image')) {
            dataUrl = 'data:image/png;base64,' + input;
        }

        // 尝试加载图片
        imgEl.onload = () => {
            previewEl.style.display = 'block';
        };
        imgEl.onerror = () => {
            previewEl.style.display = 'none';
            Toast.error('无效的 Base64 图片数据');
        };
        imgEl.src = dataUrl;
    },

    downloadImage() {
        const imgEl = document.getElementById('decoded-img');
        if (!imgEl.src) return;

        const link = document.createElement('a');
        link.download = `image_${Date.now()}.png`;
        link.href = imgEl.src;
        link.click();
        Toast.success('图片已下载');
    }
};

window.ImageBase64Tool = ImageBase64Tool;

export default ImageBase64Tool;
