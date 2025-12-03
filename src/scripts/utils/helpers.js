/**
 * DevTools 2077 - 工具函数
 *
 * 通用辅助函数集合
 */

import Icons from '../components/icons.js';

/**
 * 渲染图标
 * @param {string} iconName - 图标名称（对应Icons对象的key）
 * @param {number} size - 图标尺寸（像素）
 * @param {string} className - 额外的CSS类名
 * @returns {string} SVG HTML字符串
 */
export function renderIcon(iconName, size = 20, className = '') {
    const icon = Icons[iconName];
    if (!icon) {
        console.warn(`[renderIcon] 图标不存在: ${iconName}`);
        return '';
    }

    // 直接添加width、height和class属性
    return icon.replace(
        '<svg',
        `<svg class="icon ${className}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;min-width:${size}px;min-height:${size}px;flex-shrink:0;"`
    );
}

/**
 * 防抖函数
 * @param {Function} fn - 要执行的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
    let timer = null;
    return function (...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            fn.apply(this, args);
        }, delay);
    };
}

/**
 * 节流函数
 * @param {Function} fn - 要执行的函数
 * @param {number} limit - 时间间隔（毫秒）
 * @returns {Function}
 */
export function throttle(fn, limit = 300) {
    let inThrottle = false;
    return function (...args) {
        if (!inThrottle) {
            fn.apply(this, args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}

/**
 * 复制文本到剪贴板
 * @param {string} text - 要复制的文本
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        console.error('[copyToClipboard] 复制失败:', e);
        // 降级方案
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return true;
        } catch (fallbackError) {
            console.error('[copyToClipboard] 降级复制也失败了:', fallbackError);
            return false;
        }
    }
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string}
 */
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 格式化时间
 * @param {Date|number} date - 日期对象或时间戳
 * @param {string} format - 格式字符串
 * @returns {string}
 */
export function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
    const d = date instanceof Date ? date : new Date(date);

    const pad = (n) => String(n).padStart(2, '0');

    return format
        .replace('YYYY', d.getFullYear())
        .replace('MM', pad(d.getMonth() + 1))
        .replace('DD', pad(d.getDate()))
        .replace('HH', pad(d.getHours()))
        .replace('mm', pad(d.getMinutes()))
        .replace('ss', pad(d.getSeconds()));
}

/**
 * 生成唯一ID
 * @param {string} prefix - 前缀
 * @returns {string}
 */
export function generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 安全的JSON解析
 * @param {string} str - JSON字符串
 * @param {any} fallback - 解析失败时返回的默认值
 * @returns {any}
 */
export function safeJsonParse(str, fallback = null) {
    try {
        return JSON.parse(str);
    } catch (e) {
        return fallback;
    }
}

/**
 * 检测是否为Base64编码
 * @param {string} str - 要检测的字符串
 * @returns {boolean}
 */
export function isBase64(str) {
    if (!str || typeof str !== 'string') return false;
    // Base64正则：只包含合法字符，长度是4的倍数（允许末尾有1-2个=）
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(str)) return false;
    // 尝试解码验证
    try {
        atob(str);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * 检测是否为URL编码的字符串
 * @param {string} str - 要检测的字符串
 * @returns {boolean}
 */
export function isURLEncoded(str) {
    if (!str || typeof str !== 'string') return false;
    return /%[0-9A-Fa-f]{2}/.test(str);
}

/**
 * 检测是否为有效的JSON
 * @param {string} str - 要检测的字符串
 * @returns {boolean}
 */
export function isValidJSON(str) {
    if (!str || typeof str !== 'string') return false;
    try {
        JSON.parse(str);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * 检测是否为时间戳
 * @param {string|number} value - 要检测的值
 * @returns {{isValid: boolean, type: 'seconds'|'milliseconds'|null}}
 */
export function isTimestamp(value) {
    const num = Number(value);
    if (isNaN(num) || num <= 0) {
        return { isValid: false, type: null };
    }

    // 秒级时间戳：10位数字，范围约1970-2100年
    if (num >= 1e9 && num < 1e10) {
        return { isValid: true, type: 'seconds' };
    }

    // 毫秒级时间戳：13位数字
    if (num >= 1e12 && num < 1e14) {
        return { isValid: true, type: 'milliseconds' };
    }

    return { isValid: false, type: null };
}

/**
 * 下载文件
 * @param {string} content - 文件内容
 * @param {string} filename - 文件名
 * @param {string} mimeType - MIME类型
 */
export function downloadFile(content, filename, mimeType = 'text/plain') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * 转义HTML
 * @param {string} str - 要转义的字符串
 * @returns {string}
 */
export function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

export default {
    renderIcon,
    debounce,
    throttle,
    copyToClipboard,
    formatFileSize,
    formatDateTime,
    generateId,
    safeJsonParse,
    isBase64,
    isURLEncoded,
    isValidJSON,
    isTimestamp,
    downloadFile,
    escapeHTML
};
