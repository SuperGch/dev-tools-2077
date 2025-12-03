/**
 * DevTools 2077 - 文件拖拽处理
 *
 * 支持拖拽文件到工作区，自动识别文件类型并处理
 */

import AutoDetect from './autodetect.js';

const FileDropHandler = {
    /**
     * 初始化文件拖拽
     */
    init() {
        const workspace = document.getElementById('workspace');
        if (!workspace) {
            console.error('[FileDropHandler] 工作区元素不存在');
            return;
        }

        // 阻止默认拖拽行为
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            workspace.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        // 拖拽进入
        workspace.addEventListener('dragenter', (e) => {
            workspace.classList.add('drag-over');
        });

        // 拖拽离开
        workspace.addEventListener('dragleave', (e) => {
            if (e.target === workspace) {
                workspace.classList.remove('drag-over');
            }
        });

        // 释放文件
        workspace.addEventListener('drop', async (e) => {
            workspace.classList.remove('drag-over');

            const files = e.dataTransfer?.files;
            if (!files || files.length === 0) {
                this.showNotification('没有检测到文件！', 'warning');
                return;
            }

            // 处理第一个文件
            const file = files[0];
            await this.handleFile(file);
        });

        // 添加拖拽视觉样式
        this.addDragStyles();

        console.log('[FileDropHandler] 文件拖拽功能已初始化');
    },

    /**
     * 处理文件
     * @param {File} file - 文件对象
     */
    async handleFile(file) {
        const fileName = file.name;
        const fileExt = fileName.split('.').pop().toLowerCase();
        const fileSize = (file.size / 1024).toFixed(2); // KB

        this.showNotification(`正在处理文件: ${fileName} (${fileSize} KB)`, 'loading');

        try {
            // 根据文件类型分发处理
            if (this.isImageFile(fileExt)) {
                await this.handleImageFile(file);
            } else if (this.isJSONFile(fileExt)) {
                await this.handleJSONFile(file);
            } else if (this.isTextFile(fileExt)) {
                await this.handleTextFile(file);
            } else {
                this.showNotification(`不支持的文件类型: .${fileExt}`, 'warning');
            }
        } catch (e) {
            console.error('[FileDropHandler] 文件处理失败:', e);
            this.showNotification(`文件处理失败: ${e.message}`, 'error');
        }
    },

    /**
     * 处理图片文件（转Base64）
     */
    async handleImageFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const base64 = e.target.result;
                const base64Data = base64.split(',')[1];

                // 自动切换到Base64编码工具
                if (window.Sidebar) {
                    window.Sidebar.switchTool('base64_encode');
                }

                // 填充数据
                setTimeout(() => {
                    const inputEl = document.getElementById('tool-input');
                    const outputEl = document.getElementById('tool-output');

                    if (inputEl && outputEl) {
                        inputEl.value = `图片文件: ${file.name}\n文件大小: ${(file.size / 1024).toFixed(2)} KB`;
                        outputEl.value = base64Data;
                    }

                    this.showNotification(`图片已转换为Base64编码！`, 'success');
                    resolve();
                }, 300);
            };

            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    /**
     * 处理JSON文件
     */
    async handleJSONFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const jsonText = e.target.result;
                    const jsonObj = JSON.parse(jsonText);
                    const formatted = JSON.stringify(jsonObj, null, 2);

                    // 自动切换到JSON格式化工具
                    if (window.Sidebar) {
                        window.Sidebar.switchTool('json_format');
                    }

                    // 填充数据
                    setTimeout(() => {
                        const inputEl = document.getElementById('tool-input');
                        const outputEl = document.getElementById('tool-output');

                        if (inputEl && outputEl) {
                            inputEl.value = jsonText;
                            outputEl.value = formatted;
                        }

                        this.showNotification('JSON文件已格式化！', 'success');
                        resolve();
                    }, 300);
                } catch (err) {
                    this.showNotification(`JSON解析失败: ${err.message}`, 'error');
                    reject(err);
                }
            };

            reader.onerror = reject;
            reader.readAsText(file, 'UTF-8');
        });
    },

    /**
     * 处理文本文件
     */
    async handleTextFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const text = e.target.result;

                // 智能检测内容类型
                const detected = AutoDetect.detect(text);

                // 根据检测结果切换工具
                if (detected.suggest && window.Sidebar) {
                    window.Sidebar.switchTool(detected.suggest);
                    this.showNotification(
                        `${detected.description}，已自动切换工具`,
                        'success'
                    );
                } else {
                    this.showNotification(
                        `检测到：${detected.description}`,
                        'info'
                    );
                }

                // 填充数据
                setTimeout(() => {
                    const inputEl = document.getElementById('tool-input');
                    if (inputEl) {
                        inputEl.value = text;
                    }
                    resolve();
                }, 300);
            };

            reader.onerror = reject;
            reader.readAsText(file, 'UTF-8');
        });
    },

    /**
     * 判断是否为图片文件
     */
    isImageFile(ext) {
        const imageExts = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'ico'];
        return imageExts.includes(ext);
    },

    /**
     * 判断是否为JSON文件
     */
    isJSONFile(ext) {
        return ext === 'json';
    },

    /**
     * 判断是否为文本文件
     */
    isTextFile(ext) {
        const textExts = [
            'txt', 'log', 'md', 'csv', 'xml', 'html', 'htm',
            'css', 'js', 'jsx', 'ts', 'tsx', 'vue', 'py',
            'java', 'c', 'cpp', 'h', 'go', 'rs', 'sh', 'yaml', 'yml'
        ];
        return textExts.includes(ext);
    },

    /**
     * 添加拖拽视觉样式
     */
    addDragStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .drag-over {
                border: 2px dashed var(--neon-green) !important;
                background: rgba(0, 255, 159, 0.05) !important;
                transition: all 0.3s ease;
            }

            .drag-over::before {
                content: '📁 释放文件以处理';
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 1.5em;
                color: var(--neon-green);
                text-shadow: var(--shadow-neon-green);
                pointer-events: none;
                z-index: 1000;
            }
        `;
        document.head.appendChild(style);
    },

    /**
     * 显示通知
     */
    showNotification(message, type = 'info') {
        if (window.Workspace) {
            window.Workspace.showStatus(message, type);
        } else {
            console.log(`[FileDropHandler] ${type.toUpperCase()}: ${message}`);
        }
    }
};

export default FileDropHandler;
