/**
 * DevTools 2077 - 主题系统
 *
 * 赛博朋克风格的设计令牌（Design Tokens）
 * 深色主题 + 霓虹点缀
 */

const Theme = {
    // 颜色系统
    colors: {
        // 背景色
        bg: {
            primary: '#0a0a0a',      // 主背景 - 纯黑
            secondary: '#1a1a1a',    // 次级背景 - 深灰
            elevated: '#242424',     // 浮起面板 - 稍亮灰
        },

        // 霓虹色（仅用于点缀，不要滥用！）
        neon: {
            blue: '#00d4ff',         // 赛博蓝
            green: '#00ff9f',        // 科技绿
            purple: '#b24bf3',       // 未来紫
        },

        // 文本色
        text: {
            primary: '#ffffff',      // 主文本 - 纯白
            secondary: '#9aa0a6',    // 次级文本 - 灰色
            disabled: '#555555',     // 禁用文本 - 深灰
        },

        // 边框色（霓虹蓝半透明）
        border: {
            default: 'rgba(0, 212, 255, 0.2)',   // 默认边框
            hover: 'rgba(0, 212, 255, 0.4)',     // 悬浮边框
            active: 'rgba(0, 212, 255, 0.6)',    // 激活边框
        }
    },

    // 阴影系统（霓虹发光效果）
    shadows: {
        neonGlow: '0 0 10px rgba(0, 212, 255, 0.3)',          // 轻微发光
        neonGlowStrong: '0 0 15px rgba(0, 212, 255, 0.5)',    // 强烈发光
        neonGlowGreen: '0 0 10px rgba(0, 255, 159, 0.3)',     // 绿色发光
        elevation: '0 4px 12px rgba(0, 0, 0, 0.5)',           // 浮起阴影
    },

    // 间距系统（统一的空间规则）
    spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
    },

    // 圆角系统
    radius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
    },

    // 字体系统
    fonts: {
        // 等宽字体优先（适合代码工具）
        mono: "'JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', monospace",
        // 系统字体（适合界面文本）
        system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
    },

    // 过渡动画时长
    transitions: {
        fast: '0.15s',
        normal: '0.3s',
        slow: '0.5s',
    },

    /**
     * 应用主题到CSS变量
     * 将主题令牌注入到:root，全局可用
     */
    apply() {
        const root = document.documentElement;

        // 背景色
        root.style.setProperty('--bg-primary', this.colors.bg.primary);
        root.style.setProperty('--bg-secondary', this.colors.bg.secondary);
        root.style.setProperty('--bg-elevated', this.colors.bg.elevated);

        // 霓虹色
        root.style.setProperty('--neon-blue', this.colors.neon.blue);
        root.style.setProperty('--neon-green', this.colors.neon.green);
        root.style.setProperty('--neon-purple', this.colors.neon.purple);

        // 文本色
        root.style.setProperty('--text-primary', this.colors.text.primary);
        root.style.setProperty('--text-secondary', this.colors.text.secondary);
        root.style.setProperty('--text-disabled', this.colors.text.disabled);

        // 边框色
        root.style.setProperty('--border-default', this.colors.border.default);
        root.style.setProperty('--border-hover', this.colors.border.hover);
        root.style.setProperty('--border-active', this.colors.border.active);

        // 阴影
        root.style.setProperty('--shadow-neon', this.shadows.neonGlow);
        root.style.setProperty('--shadow-neon-strong', this.shadows.neonGlowStrong);
        root.style.setProperty('--shadow-neon-green', this.shadows.neonGlowGreen);
        root.style.setProperty('--shadow-elevation', this.shadows.elevation);

        // 间距
        root.style.setProperty('--spacing-xs', this.spacing.xs);
        root.style.setProperty('--spacing-sm', this.spacing.sm);
        root.style.setProperty('--spacing-md', this.spacing.md);
        root.style.setProperty('--spacing-lg', this.spacing.lg);
        root.style.setProperty('--spacing-xl', this.spacing.xl);
        root.style.setProperty('--spacing-xxl', this.spacing.xxl);

        // 圆角
        root.style.setProperty('--radius-sm', this.radius.sm);
        root.style.setProperty('--radius-md', this.radius.md);
        root.style.setProperty('--radius-lg', this.radius.lg);

        // 字体
        root.style.setProperty('--font-mono', this.fonts.mono);
        root.style.setProperty('--font-system', this.fonts.system);

        // 过渡时长
        root.style.setProperty('--transition-fast', this.transitions.fast);
        root.style.setProperty('--transition-normal', this.transitions.normal);
        root.style.setProperty('--transition-slow', this.transitions.slow);
    }
};

export default Theme;
