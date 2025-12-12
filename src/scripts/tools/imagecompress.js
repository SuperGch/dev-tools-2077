/**
 * DevTools 2077 - 图片压缩工具
 *
 * 功能：图片压缩、格式转换、尺寸调整
 * 支持：PNG/JPG/WebP 互转
 */

import { renderIcon, formatFileSize } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const ImageCompressTool = {
    id: 'imagecompress',
    title: '图片压缩',
    icon: 'photo',
    category: 'image',
    description: '图片压缩和格式转换',
    customRender: true,

    state: { originalFile: null, originalSize: 0, compressedBlob: null, compressedSize: 0 },
    options: { quality: 0.8, format: 'jpeg', maxWidth: 0, maxHeight: 0 },

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('photo', 24)}</span>
                        图片压缩工具
                    </h2>
                </div>
                <div class="tool-imgcompress">
                    <div class="tool-imgcompress__upload">
                        <div class="imgcompress-dropzone" id="imgcompress-dropzone"
                            onclick="document.getElementById('imgcompress-file').click()">
                            <input type="file" id="imgcompress-file" accept="image/*" hidden
                                onchange="ImageCompressTool.handleFile(this.files[0])">
                            ${renderIcon('cloudArrowUp', 48)}
                            <p>点击或拖拽图片到这里</p>
                            <span>支持 PNG、JPG、WebP、GIF</span>
                        </div>
                    </div>
                    <div class="tool-imgcompress__config" id="imgcompress-config" style="display:none">
                        <div class="imgcompress-config__row">
                            <div class="imgcompress-config__field">
                                <label>质量</label>
                                <input type="range" id="imgcompress-quality" min="10" max="100" value="80"
                                    oninput="ImageCompressTool.updateQuality(this.value)">
                                <span id="imgcompress-quality-val">80%</span>
                            </div>
                            <div class="imgcompress-config__field">
                                <label>格式</label>
                                <select id="imgcompress-format" onchange="ImageCompressTool.options.format=this.value">
                                    <option value="jpeg">JPEG</option>
                                    <option value="png">PNG</option>
                                    <option value="webp">WebP</option>
                                </select>
                            </div>
                        </div>
                        <div class="imgcompress-config__row">
                            <div class="imgcompress-config__field">
                                <label>最大宽度</label>
                                <input type="number" id="imgcompress-width" placeholder="不限制" min="0"
                                    onchange="ImageCompressTool.options.maxWidth=parseInt(this.value)||0">
                            </div>
                            <div class="imgcompress-config__field">
                                <label>最大高度</label>
                                <input type="number" id="imgcompress-height" placeholder="不限制" min="0"
                                    onchange="ImageCompressTool.options.maxHeight=parseInt(this.value)||0">
                            </div>
                        </div>
                        <button class="btn btn--primary" onclick="ImageCompressTool.compress()">
                            ${renderIcon('sparkles', 16)} 压缩图片
                        </button>
                    </div>
                    <div class="tool-imgcompress__preview" id="imgcompress-preview" style="display:none">
                        <div class="imgcompress-compare">
                            <div class="imgcompress-item">
                                <div class="imgcompress-item__label">原图</div>
                                <img id="imgcompress-original" class="imgcompress-item__img">
                                <div class="imgcompress-item__info" id="imgcompress-original-info"></div>
                            </div>
                            <div class="imgcompress-item">
                                <div class="imgcompress-item__label">压缩后</div>
                                <img id="imgcompress-result" class="imgcompress-item__img">
                                <div class="imgcompress-item__info" id="imgcompress-result-info"></div>
                            </div>
                        </div>
                        <div class="imgcompress-actions">
                            <button class="btn btn--primary" onclick="ImageCompressTool.download()">
                                ${renderIcon('arrowDownTray', 16)} 下载
                            </button>
                            <button class="btn btn--secondary" onclick="ImageCompressTool.reset()">
                                ${renderIcon('arrowPath', 16)} 重新选择
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        console.log('[ImageCompress] 初始化');
        this.initDropzone();
    },
    destroy() { console.log('[ImageCompress] 销毁'); },

    initDropzone() {
        setTimeout(() => {
            const zone = document.getElementById('imgcompress-dropzone');
            if (!zone) return;
            zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
            zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
            zone.addEventListener('drop', e => {
                e.preventDefault(); zone.classList.remove('dragover');
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith('image/')) this.handleFile(file);
            });
        }, 100);
    },

    handleFile(file) {
        if (!file || !file.type.startsWith('image/')) { Toast.error('请选择图片文件'); return; }
        this.state.originalFile = file;
        this.state.originalSize = file.size;

        const reader = new FileReader();
        reader.onload = e => {
            document.getElementById('imgcompress-original').src = e.target.result;
            document.getElementById('imgcompress-original-info').textContent =
                `${formatFileSize(file.size)} | ${file.type.split('/')[1].toUpperCase()}`;
            document.getElementById('imgcompress-config').style.display = 'flex';
            document.getElementById('imgcompress-dropzone').style.display = 'none';
        };
        reader.readAsDataURL(file);
    },

    updateQuality(val) {
        this.options.quality = val / 100;
        document.getElementById('imgcompress-quality-val').textContent = val + '%';
    },

    async compress() {
        const file = this.state.originalFile;
        if (!file) { Toast.warning('请先选择图片'); return; }

        Toast.info('压缩中...');
        const { quality, format, maxWidth, maxHeight } = this.options;

        const img = new Image();
        img.onload = () => {
            let { width, height } = img;
            if (maxWidth && width > maxWidth) { height = height * maxWidth / width; width = maxWidth; }
            if (maxHeight && height > maxHeight) { width = width * maxHeight / height; height = maxHeight; }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(blob => {
                this.state.compressedBlob = blob;
                this.state.compressedSize = blob.size;
                this.showResult(blob, width, height);
            }, `image/${format}`, quality);
        };
        img.src = URL.createObjectURL(file);
    },

    showResult(blob, width, height) {
        const { originalSize, compressedSize } = this.state;
        const ratio = ((1 - compressedSize / originalSize) * 100).toFixed(1);

        document.getElementById('imgcompress-result').src = URL.createObjectURL(blob);
        document.getElementById('imgcompress-result-info').innerHTML =
            `${formatFileSize(compressedSize)} | ${width}×${height}<br><span style="color:${ratio > 0 ? '#2ed573' : '#ff4757'}">
            ${ratio > 0 ? '减少' : '增加'} ${Math.abs(ratio)}%</span>`;
        document.getElementById('imgcompress-preview').style.display = 'block';

        Toast.success(`压缩完成，${ratio > 0 ? '减少' : '增加'} ${Math.abs(ratio)}%`);
        AppState.addHistory({ tool: 'imagecompress', input: formatFileSize(originalSize), output: formatFileSize(compressedSize) });
    },

    download() {
        if (!this.state.compressedBlob) { Toast.warning('请先压缩图片'); return; }
        const url = URL.createObjectURL(this.state.compressedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compressed_${Date.now()}.${this.options.format}`;
        a.click();
        URL.revokeObjectURL(url);
        Toast.success('下载已开始');
    },

    reset() {
        this.state = { originalFile: null, originalSize: 0, compressedBlob: null, compressedSize: 0 };
        document.getElementById('imgcompress-dropzone').style.display = 'flex';
        document.getElementById('imgcompress-config').style.display = 'none';
        document.getElementById('imgcompress-preview').style.display = 'none';
        document.getElementById('imgcompress-file').value = '';
    }
};

window.ImageCompressTool = ImageCompressTool;
export default ImageCompressTool;
