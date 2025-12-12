/**
 * DevTools 2077 - JWT 解析器
 *
 * 功能：解析JWT Token，显示Header、Payload、Signature
 * 支持：过期时间检测、时间戳转换、一键复制
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const JWTTool = {
    // ==================== 工具元数据 ====================
    id: 'jwt',
    title: 'JWT解析',
    icon: 'identification',
    category: 'encode',
    description: '解析JWT Token，查看Header和Payload',
    customRender: true,

    // ==================== 生命周期方法 ====================
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('identification', 24)}</span>
                        JWT 解析器
                    </h2>
                </div>
                <div class="tool-jwt">
                    <div class="tool-jwt__input">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">JWT Token</span>
                                <div class="panel__actions">
                                    <button class="btn-icon" onclick="JWTTool.paste()" title="粘贴">
                                        ${renderIcon('clipboardDocument', 16)}
                                    </button>
                                    <button class="btn-icon" onclick="JWTTool.clear()" title="清空">
                                        ${renderIcon('trash', 16)}
                                    </button>
                                </div>
                            </div>
                            <textarea id="jwt-input" class="input-textarea"
                                placeholder="粘贴JWT Token..."
                                oninput="JWTTool.decode()"></textarea>
                        </div>
                    </div>
                    <div class="tool-jwt__output" id="jwt-output">
                        <div class="jwt-empty">粘贴JWT Token开始解析</div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        console.log('[JWT] 初始化');
    },

    destroy() {
        console.log('[JWT] 销毁');
    },

    // ==================== 核心方法 ====================
    decode() {
        const input = document.getElementById('jwt-input')?.value.trim();
        const output = document.getElementById('jwt-output');
        if (!input || !output) return;

        try {
            const parts = input.split('.');
            if (parts.length !== 3) {
                throw new Error('无效的JWT格式，应该包含3个部分（Header.Payload.Signature）');
            }

            const header = this.decodeBase64Url(parts[0]);
            const payload = this.decodeBase64Url(parts[1]);
            const signature = parts[2];

            output.innerHTML = this.renderResult(header, payload, signature);
            AppState.addHistory({ tool: 'jwt', input: input.substring(0, 50) + '...', output: 'JWT解析成功' });
        } catch (error) {
            output.innerHTML = `<div class="jwt-error">${renderIcon('exclamationTriangle', 20)} ${error.message}</div>`;
        }
    },

    decodeBase64Url(str) {
        const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
        return JSON.parse(decodeURIComponent(atob(padded).split('').map(c =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));
    },

    renderResult(header, payload, signature) {
        const expInfo = this.getExpirationInfo(payload);
        return `
            <div class="jwt-result">
                ${expInfo ? `<div class="jwt-status ${expInfo.expired ? 'jwt-status--expired' : 'jwt-status--valid'}">
                    ${renderIcon(expInfo.expired ? 'xCircle' : 'checkCircle', 18)}
                    <span>${expInfo.expired ? '已过期' : '有效'}</span>
                    <span class="jwt-status__time">${expInfo.text}</span>
                </div>` : ''}
                <div class="jwt-section">
                    <div class="jwt-section__header">
                        <span class="jwt-section__title" style="color: #ff6b6b;">HEADER</span>
                        <button class="btn-icon btn-icon--small" onclick="JWTTool.copy('header')" title="复制">
                            ${renderIcon('clipboard', 14)}
                        </button>
                    </div>
                    <pre class="jwt-section__content" id="jwt-header">${JSON.stringify(header, null, 2)}</pre>
                </div>
                <div class="jwt-section">
                    <div class="jwt-section__header">
                        <span class="jwt-section__title" style="color: #4ecdc4;">PAYLOAD</span>
                        <button class="btn-icon btn-icon--small" onclick="JWTTool.copy('payload')" title="复制">
                            ${renderIcon('clipboard', 14)}
                        </button>
                    </div>
                    <pre class="jwt-section__content" id="jwt-payload">${this.formatPayload(payload)}</pre>
                </div>
                <div class="jwt-section">
                    <div class="jwt-section__header">
                        <span class="jwt-section__title" style="color: #a78bfa;">SIGNATURE</span>
                        <button class="btn-icon btn-icon--small" onclick="JWTTool.copy('signature')" title="复制">
                            ${renderIcon('clipboard', 14)}
                        </button>
                    </div>
                    <pre class="jwt-section__content jwt-section__content--signature" id="jwt-signature">${signature}</pre>
                </div>
            </div>
        `;
    },

    formatPayload(payload) {
        const formatted = { ...payload };
        const timeFields = ['exp', 'iat', 'nbf', 'auth_time'];
        timeFields.forEach(field => {
            if (formatted[field]) {
                const date = new Date(formatted[field] * 1000);
                formatted[`_${field}_readable`] = date.toLocaleString('zh-CN');
            }
        });
        return JSON.stringify(formatted, null, 2);
    },

    getExpirationInfo(payload) {
        if (!payload.exp) return null;
        const expDate = new Date(payload.exp * 1000);
        const now = new Date();
        const expired = expDate < now;
        const diff = Math.abs(expDate - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        let text = expired ? '过期于 ' : '将于 ';
        text += days > 0 ? `${days}天${hours}小时` : `${hours}小时`;
        text += expired ? ' 前' : ' 后过期';
        return { expired, text, date: expDate };
    },

    async paste() {
        try {
            const text = await navigator.clipboard.readText();
            const input = document.getElementById('jwt-input');
            if (input) { input.value = text; this.decode(); }
        } catch (e) { Toast.error('无法读取剪贴板'); }
    },

    clear() {
        const input = document.getElementById('jwt-input');
        const output = document.getElementById('jwt-output');
        if (input) input.value = '';
        if (output) output.innerHTML = '<div class="jwt-empty">粘贴JWT Token开始解析</div>';
    },

    async copy(part) {
        const el = document.getElementById(`jwt-${part}`);
        if (!el) return;
        const success = await copyToClipboard(el.textContent);
        Toast[success ? 'success' : 'error'](success ? '已复制' : '复制失败');
    }
};

window.JWTTool = JWTTool;
export default JWTTool;
