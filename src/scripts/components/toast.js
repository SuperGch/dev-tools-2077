/**
 * DevTools 2077 - Toast通知系统
 *
 * 非侵入式、自动消失、支持成功/错误/警告/信息
 * 这个SB组件专门用来替代那个破烂状态栏
 */

import { renderIcon } from '../utils/helpers.js';

const Toast = {
    container: null,

    /**
     * 初始化Toast容器
     */
    init() {
        if (this.container) return;

        this.container = document.createElement('div');
        this.container.id = 'toast-container';
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    },

    /**
     * 显示Toast
     * @param {string} message - 消息内容
     * @param {string} type - 类型: success, error, warning, info
     * @param {number} duration - 持续时间（毫秒），默认3000
     */
    show(message, type = 'info', duration = 3000) {
        this.init();

        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;

        // 图标映射
        const iconMap = {
            success: 'checkCircle',
            error: 'xCircle',
            warning: 'exclamationTriangle',
            info: 'informationCircle'
        };

        const iconName = iconMap[type] || 'informationCircle';

        toast.innerHTML = `
            <span class="toast__icon">${renderIcon(iconName, 20)}</span>
            <span class="toast__message">${message}</span>
        `;

        this.container.appendChild(toast);

        // 动画进入 - 老王说要优雅
        requestAnimationFrame(() => {
            toast.classList.add('toast--show');
        });

        // 自动移除
        setTimeout(() => {
            toast.classList.remove('toast--show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, duration);

        return toast;
    },

    /**
     * 成功提示
     * @param {string} message - 消息内容
     */
    success(message) {
        return this.show(message, 'success', 2500);
    },

    /**
     * 错误提示 - 显示时间更长
     * @param {string} message - 消息内容
     */
    error(message) {
        return this.show(message, 'error', 4000);
    },

    /**
     * 警告提示
     * @param {string} message - 消息内容
     */
    warning(message) {
        return this.show(message, 'warning', 3500);
    },

    /**
     * 信息提示
     * @param {string} message - 消息内容
     */
    info(message) {
        return this.show(message, 'info', 3000);
    },

    /**
     * 清除所有Toast
     */
    clear() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
};

// 暴露到全局，方便调用
window.Toast = Toast;

export default Toast;
