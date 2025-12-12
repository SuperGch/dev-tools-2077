/**
 * DevTools 2077 - 应用入口
 *
 * V2.0 模块化架构 - 统一初始化和启动
 */

// ==================== 核心模块 ====================
import Theme from './core/theme.js';
import AppState from './core/state.js';
import ToolRegistry from './core/registry.js';
import Sidebar from './core/sidebar.js';
import Workspace from './core/workspace.js';

// ==================== 组件模块 ====================
import Toast from './components/toast.js';

// ==================== 工具模块（V2.0 单一工具对象） ====================
import Base64Tool from './tools/base64.js';
import URLTool from './tools/url.js';
import JSONTool from './tools/json.js';
import HashTool from './tools/hash.js';
import TimestampTool from './tools/timestamp.js';
import RegexTool from './tools/regex.js';
import BeautifyTool from './tools/beautify.js';
import TextProcessorTool from './tools/textprocessor.js';
import UUIDTool from './tools/uuid.js';
import ColorTool from './tools/color.js';
import RadixTool from './tools/radix.js';
import ImageBase64Tool from './tools/imagebase64.js';
import QRCodeTool from './tools/qrcode.js';
import JWTTool from './tools/jwt.js';
import PasswordTool from './tools/password.js';
import SQLTool from './tools/sql.js';
import DiffTool from './tools/diff.js';
import ImageCompressTool from './tools/imagecompress.js';

// ==================== 功能模块 ====================
import Shortcuts from './features/shortcuts.js';
import ClipboardManager from './features/clipboard.js';
import FileDropHandler from './features/filedrop.js';
import CommandPalette from './features/commandpalette.js';

/**
 * DevTools 2077 主应用
 */
class DevToolsApp {
    constructor() {
        this.initialized = false;
    }

    /**
     * 初始化应用
     */
    async init() {
        if (this.initialized) {
            console.warn('[App] 应用已经初始化过了');
            return;
        }

        console.log('🚀 DevTools 2077 V2.0 启动中...');

        try {
            // 1. 应用主题
            this.initTheme();

            // 2. 初始化全局状态
            this.initState();

            // 3. 注册所有工具
            this.registerTools();

            // 4. 初始化核心组件
            this.initCore();

            // 5. 初始化功能模块
            this.initFeatures();

            // 6. 标记初始化完成
            this.initialized = true;

            console.log('✅ DevTools 2077 V2.0 启动完成！');

            // 7. 显示统计信息
            this.showStats();

        } catch (error) {
            console.error('❌ 应用初始化失败:', error);
            this.handleInitError(error);
        }
    }

    /**
     * 应用主题
     */
    initTheme() {
        console.log('[App] 应用主题...');
        Theme.apply();
    }

    /**
     * 初始化全局状态
     */
    initState() {
        console.log('[App] 初始化全局状态...');
        AppState.init();
    }

    /**
     * 注册所有工具
     */
    registerTools() {
        console.log('[App] 注册工具...');

        // V2.0: 每个工具都是单独的对象
        const allTools = [
            Base64Tool,
            URLTool,
            JSONTool,
            HashTool,
            TimestampTool,
            RegexTool,
            BeautifyTool,
            TextProcessorTool,
            UUIDTool,
            ColorTool,
            RadixTool,
            ImageBase64Tool,
            QRCodeTool,
            JWTTool,
            PasswordTool,
            SQLTool,
            DiffTool,
            ImageCompressTool
        ];

        ToolRegistry.registerAll(allTools);

        console.log(`[App] 已注册 ${allTools.length} 个工具`);
    }

    /**
     * 初始化核心组件
     */
    initCore() {
        console.log('[App] 初始化核心组件...');

        // 初始化侧边栏
        Sidebar.init();

        // 初始化工作区
        Workspace.init();
    }

    /**
     * 初始化功能模块
     */
    initFeatures() {
        console.log('[App] 初始化功能模块...');

        // 快捷键系统
        Shortcuts.init();

        // 剪贴板管理器
        ClipboardManager.init();

        // 文件拖拽
        FileDropHandler.init();

        // 命令面板
        CommandPalette.init();

        // Tauri 窗口拖动
        this.initWindowDrag();

        console.log('[App] 功能模块初始化完成');
    }

    /**
     * 初始化窗口拖动（Tauri 2.x）
     */
    initWindowDrag() {
        console.log('[Drag] 初始化拖动...');
        console.log('[Drag] __TAURI__ 存在:', !!window.__TAURI__);
        console.log('[Drag] __TAURI__.window 存在:', !!window.__TAURI__?.window);

        document.addEventListener('mousedown', (e) => {
            // 只响应左键
            if (e.button !== 0) return;

            // 排除点击在可交互元素上
            if (e.target.closest('button, a, input, textarea, select, .btn')) return;

            let shouldDrag = false;

            // 检查是否在sidebar header区域
            const sidebarHeader = document.querySelector('.sidebar__header');
            if (sidebarHeader) {
                const headerRect = sidebarHeader.getBoundingClientRect();
                const inHeader = e.clientX >= headerRect.left && e.clientX <= headerRect.right &&
                                 e.clientY >= headerRect.top && e.clientY <= headerRect.bottom;
                if (inHeader) {
                    console.log('[Drag] 点击在sidebar header区域');
                    shouldDrag = true;
                }
            }

            // 检查是否在workspace顶部区域
            if (!shouldDrag) {
                const workspace = document.getElementById('workspace');
                if (workspace) {
                    const rect = workspace.getBoundingClientRect();
                    const inHorizontalBounds = e.clientX >= rect.left && e.clientX <= rect.right;
                    const inVerticalBounds = e.clientY >= rect.top && e.clientY <= rect.top + 50;

                    if (inHorizontalBounds && inVerticalBounds) {
                        console.log('[Drag] 点击在workspace顶部区域');
                        shouldDrag = true;
                    }
                }
            }

            if (shouldDrag) {
                console.log('[Drag] 尝试启动拖动...');
                if (window.__TAURI__?.window) {
                    const win = window.__TAURI__.window.getCurrentWindow();
                    console.log('[Drag] 获取到窗口对象:', win);
                    win.startDragging()
                        .then(() => console.log('[Drag] 拖动启动成功'))
                        .catch(err => console.error('[Drag] 拖动失败:', err));
                } else {
                    console.log('[Drag] Tauri window API 不可用');
                }
            }
        });

        console.log('[App] 窗口拖动已启用');
    }

    /**
     * 启动窗口拖动（同步调用）
     */
    startDrag() {
        if (window.__TAURI__?.window) {
            window.__TAURI__.window.getCurrentWindow().startDragging().catch(err => {
                console.log('[App] Drag error:', err);
            });
        }
    }

    /**
     * 显示统计信息
     */
    showStats() {
        const stats = ToolRegistry.getStats();

        console.log('📊 应用统计:');
        console.log(`  - 总工具数: ${stats.totalTools}`);
        console.log(`  - 分类数: ${stats.totalCategories}`);
        stats.categoriesBreakdown.forEach(cat => {
            console.log(`    - ${cat.name}: ${cat.count} 个工具`);
        });
    }

    /**
     * 处理初始化错误
     */
    handleInitError(error) {
        const errorMessage = `
            <div style="
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100vh;
                background: #0a0a0a;
                color: #ff4757;
                font-family: monospace;
                padding: 2rem;
                text-align: center;
            ">
                <h1 style="font-size: 3em; margin-bottom: 1rem;">⚠️</h1>
                <h2 style="margin-bottom: 1rem;">应用初始化失败</h2>
                <pre style="
                    background: #1a1a1a;
                    padding: 1rem;
                    border-radius: 8px;
                    border: 1px solid #ff4757;
                    max-width: 600px;
                ">${error.message}</pre>
                <p style="margin-top: 1rem; color: #9aa0a6;">
                    请检查浏览器控制台获取详细信息
                </p>
            </div>
        `;

        document.body.innerHTML = errorMessage;
    }
}

// ==================== 应用启动 ====================

// DOM加载完成后启动应用
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new DevToolsApp();
        app.init();
    });
} else {
    // DOM已经加载完成
    const app = new DevToolsApp();
    app.init();
}

// 暴露到全局（用于调试）
window.DevToolsApp = DevToolsApp;
window.Theme = Theme;
window.AppState = AppState;
window.ToolRegistry = ToolRegistry;
window.Toast = Toast;
