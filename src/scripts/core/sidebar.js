/**
 * DevTools 2077 - 侧边栏导航
 *
 * V2.1 重构版 - 扁平化工具列表 + Heroicons图标
 * 从16个工具合并为6个核心工具
 */

import AppState from './state.js';
import ToolRegistry from './registry.js';
import { renderIcon } from '../utils/helpers.js';

const Sidebar = {
    // 导航结构定义（扁平化，不再分组）
    structure: [
        { id: 'base64', label: 'Base64', icon: 'arrowsRightLeft', description: '编码/解码' },
        { id: 'url', label: 'URL编码', icon: 'link', description: '编码/解码' },
        { id: 'hash', label: '哈希计算', icon: 'fingerprint', description: '多算法同时计算' },
        { id: 'timestamp', label: '时间戳', icon: 'clock', description: '双向转换' },
        { id: 'regex', label: '正则测试', icon: 'magnifyingGlass', description: '匹配测试' },
        { id: 'beautify', label: '代码美化', icon: 'sparkles', description: '多语言支持' },
        { id: 'textprocessor', label: '文本处理', icon: 'documentText', description: '去重/排序/统计' },
        { id: 'uuid', label: 'UUID生成', icon: 'key', description: '批量UUID v4' },
        { id: 'color', label: '颜色转换', icon: 'swatch', description: 'HEX/RGB/HSL' },
        { id: 'radix', label: '进制转换', icon: 'calculator', description: '二/八/十/十六进制' },
        { id: 'imagebase64', label: '图片Base64', icon: 'photo', description: '图片与Base64互转' },
        { id: 'qrcode', label: '二维码', icon: 'qrCode', description: '生成二维码' },
        // ========== 新增工具 ==========
        { id: 'jwt', label: 'JWT解析', icon: 'identification', description: '解析JWT Token' },
        { id: 'password', label: '密码生成', icon: 'lockClosed', description: '安全随机密码' },
        { id: 'sql', label: 'SQL格式化', icon: 'circleStack', description: 'SQL美化压缩' },
        { id: 'diff', label: 'Diff对比', icon: 'arrowsRightLeft', description: '文本差异对比' },
        { id: 'imagecompress', label: '图片压缩', icon: 'photo', description: '压缩和格式转换' },
        // ==============================
        { id: 'history', label: '历史记录', icon: 'clockRewind', description: '操作历史' },
    ],

    /**
     * 初始化侧边栏
     */
    init() {
        this.render();
        this.attachEvents();

        // 订阅状态变化
        AppState.subscribe('currentTool', ({ new: newTool }) => {
            this.updateActiveState(newTool);
        });

        console.log('[Sidebar] 侧边栏初始化完成，6个核心工具就绑');
    },

    /**
     * 渲染侧边栏
     */
    render() {
        const container = document.getElementById('sidebar');
        if (!container) {
            console.error('[Sidebar] 容器元素不存在: #sidebar');
            return;
        }

        const html = `
            <div class="sidebar">
                <div class="sidebar__header" data-tauri-drag-region>
                    <h1 class="sidebar__logo">DevTools <span class="neon">2077</span></h1>
                </div>

                <nav class="sidebar__nav">
                    ${this.renderNavItems()}
                </nav>

                <div class="sidebar__footer">
                    <div class="sidebar__version">v2.1.0</div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    },

    /**
     * 渲染导航项（扁平化，无分组）
     * @returns {string} HTML字符串
     */
    renderNavItems() {
        return this.structure.map(item => this.renderToolItem(item)).join('');
    },

    /**
     * 渲染工具项
     * @param {Object} tool - 工具配置
     * @returns {string} HTML字符串
     */
    renderToolItem(tool) {
        const isActive = AppState.currentTool === tool.id;
        const activeClass = isActive ? 'active' : '';

        return `
            <div class="nav-item ${activeClass}"
                 data-tool-id="${tool.id}"
                 onclick="Sidebar.switchTool('${tool.id}')"
                 title="${tool.description || ''}">
                <span class="nav-item__icon">${renderIcon(tool.icon, 20)}</span>
                <span class="nav-item__label">${tool.label}</span>
            </div>
        `;
    },

    /**
     * 切换工具
     * @param {string} toolId - 工具ID
     */
    switchTool(toolId) {
        // 检查工具是否在structure中定义
        const toolExists = this.structure.some(t => t.id === toolId);
        if (!toolExists) {
            console.error(`[Sidebar] 工具不存在: ${toolId}`);
            return;
        }

        // 更新全局状态（会自动触发UI更新）
        AppState.setCurrentTool(toolId);

        // 通知Workspace渲染新工具
        if (window.Workspace) {
            window.Workspace.render(toolId);
        }
    },

    /**
     * 更新激活状态
     * @param {string} activeToolId - 激活的工具ID
     */
    updateActiveState(activeToolId) {
        // 移除所有激活状态
        document.querySelectorAll('.nav-item.active').forEach(el => {
            el.classList.remove('active');
        });

        // 添加新的激活状态
        const activeEl = document.querySelector(`[data-tool-id="${activeToolId}"]`);
        if (activeEl) {
            activeEl.classList.add('active');
        }
    },

    /**
     * 绑定事件监听
     */
    attachEvents() {
        // 键盘快捷键导航
        document.addEventListener('keydown', (e) => {
            // Alt + 数字键快速切换工具
            if (e.altKey && e.key >= '1' && e.key <= '7') {
                const index = parseInt(e.key) - 1;
                if (index < this.structure.length) {
                    this.switchTool(this.structure[index].id);
                    e.preventDefault();
                }
            }
        });

        // 窗口拖动已移至main.js统一处理
    },

    /**
     * 获取工具信息
     * @param {string} toolId - 工具ID
     * @returns {Object|null}
     */
    getToolInfo(toolId) {
        return this.structure.find(t => t.id === toolId) || null;
    },

    /**
     * 获取所有工具ID列表
     * @returns {string[]}
     */
    getAllToolIds() {
        return this.structure.map(t => t.id);
    }
};

// 暴露到全局（供HTML onclick调用）
window.Sidebar = Sidebar;

export default Sidebar;
