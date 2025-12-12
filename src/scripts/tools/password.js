/**
 * DevTools 2077 - 密码/密钥生成器
 *
 * 功能：生成安全随机密码、API密钥、Token
 * 支持：自定义长度、字符类型、批量生成、强度检测
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const PasswordTool = {
    id: 'password',
    title: '密码生成',
    icon: 'lock-closed',
    category: 'generate',
    description: '生成安全随机密码和密钥',
    customRender: true,

    options: {
        length: 16,
        count: 5,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
        excludeSimilar: false,  // 排除相似字符 0O1lI
        customSymbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    },

    charSets: {
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        similar: '0O1lI'
    },

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('lockClosed', 24)}</span>
                        密码/密钥生成器
                    </h2>
                </div>
                <div class="tool-password">
                    <div class="tool-password__config">
                        <div class="password-config__row">
                            <div class="password-config__field">
                                <label>长度</label>
                                <input type="number" id="pwd-length" value="16" min="4" max="128"
                                       onchange="PasswordTool.updateOption('length', this.value)">
                            </div>
                            <div class="password-config__field">
                                <label>数量</label>
                                <input type="number" id="pwd-count" value="5" min="1" max="50"
                                       onchange="PasswordTool.updateOption('count', this.value)">
                            </div>
                        </div>
                        <div class="password-config__options">
                            <label class="checkbox-label"><input type="checkbox" id="pwd-upper" checked
                                onchange="PasswordTool.updateOption('uppercase', this.checked)"><span>大写 A-Z</span></label>
                            <label class="checkbox-label"><input type="checkbox" id="pwd-lower" checked
                                onchange="PasswordTool.updateOption('lowercase', this.checked)"><span>小写 a-z</span></label>
                            <label class="checkbox-label"><input type="checkbox" id="pwd-num" checked
                                onchange="PasswordTool.updateOption('numbers', this.checked)"><span>数字 0-9</span></label>
                            <label class="checkbox-label"><input type="checkbox" id="pwd-sym" checked
                                onchange="PasswordTool.updateOption('symbols', this.checked)"><span>符号</span></label>
                            <label class="checkbox-label"><input type="checkbox" id="pwd-similar"
                                onchange="PasswordTool.updateOption('excludeSimilar', this.checked)"><span>排除相似</span></label>
                        </div>
                        <div class="password-config__actions">
                            <button class="btn btn--primary" onclick="PasswordTool.generate()">
                                ${renderIcon('bolt', 16)} 生成密码
                            </button>
                            <button class="btn btn--secondary" onclick="PasswordTool.generateApiKey()">
                                ${renderIcon('key', 16)} API Key
                            </button>
                        </div>
                    </div>
                    <div class="tool-password__result">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">生成结果</span>
                                <button class="btn-icon" onclick="PasswordTool.copyAll()" title="复制全部">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <div class="password-list" id="password-list">
                                <div class="password-empty">点击按钮生成密码</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() { console.log('[Password] 初始化'); },
    destroy() { console.log('[Password] 销毁'); },

    updateOption(key, value) {
        if (key === 'length') this.options.length = Math.min(128, Math.max(4, parseInt(value) || 16));
        else if (key === 'count') this.options.count = Math.min(50, Math.max(1, parseInt(value) || 5));
        else this.options[key] = value;
    },

    generate() {
        const { length, count, uppercase, lowercase, numbers, symbols, excludeSimilar, customSymbols } = this.options;
        let charset = '';
        if (uppercase) charset += this.charSets.uppercase;
        if (lowercase) charset += this.charSets.lowercase;
        if (numbers) charset += this.charSets.numbers;
        if (symbols) charset += customSymbols;

        if (!charset) { Toast.warning('请至少选择一种字符类型'); return; }
        if (excludeSimilar) charset = charset.split('').filter(c => !this.charSets.similar.includes(c)).join('');

        const passwords = [];
        for (let i = 0; i < count; i++) {
            passwords.push(this.generateSecure(charset, length));
        }
        this.renderResults(passwords);
        Toast.success(`已生成 ${count} 个密码`);
        AppState.addHistory({ tool: 'password', input: `长度${length}`, output: passwords[0] });
    },

    generateApiKey() {
        const count = this.options.count;
        const keys = [];
        for (let i = 0; i < count; i++) {
            const segments = [this.generateSecure('abcdefghijklmnopqrstuvwxyz0123456789', 8),
                this.generateSecure('abcdefghijklmnopqrstuvwxyz0123456789', 4),
                this.generateSecure('abcdefghijklmnopqrstuvwxyz0123456789', 4),
                this.generateSecure('abcdefghijklmnopqrstuvwxyz0123456789', 12)];
            keys.push(segments.join('-'));
        }
        this.renderResults(keys, 'api-key');
        Toast.success(`已生成 ${count} 个 API Key`);
    },

    generateSecure(charset, length) {
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        return Array.from(array, x => charset[x % charset.length]).join('');
    },

    getStrength(password) {
        let score = 0;
        if (password.length >= 8) score++; if (password.length >= 12) score++; if (password.length >= 16) score++;
        if (/[a-z]/.test(password)) score++; if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++; if (/[^a-zA-Z0-9]/.test(password)) score++;
        if (score <= 2) return { level: 'weak', text: '弱', color: '#ff4757' };
        if (score <= 4) return { level: 'medium', text: '中', color: '#ffa502' };
        if (score <= 5) return { level: 'strong', text: '强', color: '#2ed573' };
        return { level: 'very-strong', text: '很强', color: '#00d4ff' };
    },

    renderResults(items, type = 'password') {
        const listEl = document.getElementById('password-list');
        if (!listEl) return;
        listEl.innerHTML = items.map((item, i) => {
            const strength = type === 'password' ? this.getStrength(item) : null;
            return `<div class="password-item">
                <span class="password-item__index">${i + 1}</span>
                <code class="password-item__value">${item}</code>
                ${strength ? `<span class="password-strength" style="color:${strength.color}">${strength.text}</span>` : ''}
                <button class="btn-icon btn-icon--small" onclick="PasswordTool.copySingle('${item}')" title="复制">
                    ${renderIcon('clipboard', 14)}
                </button>
            </div>`;
        }).join('');
    },

    async copySingle(text) {
        const ok = await copyToClipboard(text);
        Toast[ok ? 'success' : 'error'](ok ? '已复制' : '复制失败');
    },

    async copyAll() {
        const items = Array.from(document.querySelectorAll('.password-item__value')).map(el => el.textContent);
        if (!items.length) { Toast.warning('没有可复制的内容'); return; }
        const ok = await copyToClipboard(items.join('\n'));
        Toast[ok ? 'success' : 'error'](ok ? `已复制 ${items.length} 条` : '复制失败');
    }
};

window.PasswordTool = PasswordTool;
export default PasswordTool;
