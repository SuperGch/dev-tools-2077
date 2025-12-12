# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

DevTools 2077 是一个基于 Tauri 2.x 的赛博朋克风格桌面开发工具箱，提供 Base64、URL 编码、哈希计算、时间戳转换、正则测试、代码美化等常用开发工具。

**技术栈：**
- 前端：原生 JavaScript (ES6+ Modules)，无框架依赖
- 后端：Tauri 2.x + Rust
- 样式：原生 CSS + CSS Variables
- 图标：Heroicons (SVG)

## 开发命令

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run tauri dev
# 或者
npm run dev
```

### 构建应用
```bash
# macOS (当前架构)
npm run tauri build

# macOS Intel
npm run tauri build -- --target x86_64-apple-darwin

# macOS Universal (Intel + Apple Silicon)
npm run tauri build -- --target universal-apple-darwin

# Windows
npm run tauri build -- --target x86_64-pc-windows-msvc
```

构建产物位置：
- macOS: `src-tauri/target/release/bundle/dmg/`
- Windows: `src-tauri/target/release/bundle/msi/`

### Rust 相关
```bash
# 进入 Tauri 项目目录
cd src-tauri

# 编译检查
cargo check

# 运行测试
cargo test

# 格式化代码
cargo fmt

# 代码检查
cargo clippy
```

## 核心架构

### 模块化架构（V2.0）

项目采用严格的模块化设计，每个模块职责单一、边界清晰：

#### 核心模块 (`src/scripts/core/`)
- **registry.js**: 工具注册系统，统一管理所有工具的注册、查找、执行
- **state.js**: 全局状态管理，维护当前活动工具、历史记录等
- **sidebar.js**: 侧边栏导航管理，负责工具列表渲染和切换
- **workspace.js**: 工作区管理，处理工具UI渲染和交互
- **theme.js**: 主题系统，应用赛博朋克风格

#### 工具模块 (`src/scripts/tools/`)
每个工具都是独立的对象，遵循统一的接口规范：
```javascript
{
    id: 'tool_id',              // 唯一标识
    title: '工具名称',
    icon: 'iconName',           // Heroicons 图标名
    category: 'encode',         // 工具分类
    description: '工具描述',
    customRender: false,        // 是否自定义渲染（可选）
    execute: (input) => {...},  // 执行函数（非customRender必需）
    render: (container) => {...}, // 自定义渲染函数（可选）
    init: () => {...},          // 初始化函数（可选）
    destroy: () => {...}        // 销毁函数（可选）
}
```

**已实现工具：**
- `base64.js`: Base64 编码/解码（智能检测）
- `url.js`: URL 编码/解码
- `hash.js`: 哈希计算（MD5/SHA1/SHA256/SHA512）
- `timestamp.js`: Unix 时间戳转换
- `regex.js`: 正则表达式测试
- `beautify.js`: 代码格式化（JSON/HTML/CSS/JS）
- `json.js`: JSON 格式化和验证

#### 组件模块 (`src/scripts/components/`)
- **toast.js**: 消息提示组件
- **button.js**: 按钮组件封装
- **input.js**: 输入框组件
- **panel.js**: 面板容器组件
- **icons.js**: Heroicons SVG 图标渲染

#### 功能模块 (`src/scripts/features/`)
- **shortcuts.js**: 全局快捷键系统（Alt+1 到 Alt+6）
- **clipboard.js**: 剪贴板管理
- **filedrop.js**: 文件拖拽处理
- **autodetect.js**: 输入内容自动检测

#### 工具函数 (`src/scripts/utils/`)
- **helpers.js**: 通用辅助函数

### Tauri 配置

- **配置文件**: `src-tauri/tauri.conf.json`
- **Rust 入口**: `src-tauri/src/main.rs` 和 `src-tauri/src/lib.rs`
- **窗口设置**: 1200x800 初始尺寸，最小 800x600，支持调整大小
- **标题栏风格**: Overlay 模式，通过 Tauri API 实现窗口拖动
- **已安装插件**:
  - `tauri-plugin-log`: 日志系统
  - `tauri-plugin-global-shortcut`: 全局快捷键
  - `tauri-plugin-clipboard-manager`: 剪贴板管理
  - `tauri-plugin-shell`: Shell 命令执行

### 窗口拖动实现

在 `main.js` 的 `initWindowDrag()` 方法中实现：
- 监听 mousedown 事件
- 检测点击区域（sidebar header 或 workspace 顶部 50px）
- 排除可交互元素（按钮、输入框等）
- 调用 `window.__TAURI__.window.getCurrentWindow().startDragging()`

## 添加新工具指南

### 1. 创建工具模块

在 `src/scripts/tools/` 目录下创建新文件（如 `newtool.js`）：

```javascript
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const NewTool = {
    id: 'newtool',
    title: '新工具',
    icon: 'sparkles', // Heroicons 图标名
    category: 'encode', // 分类: encode/time/format/text
    description: '工具功能描述',

    // 标准执行模式（默认）
    execute(input) {
        try {
            // 处理输入
            const output = processInput(input);
            return { success: true, output };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
};

export default NewTool;
```

### 2. 自定义渲染（可选）

如果需要复杂UI（如翻译器双栏布局），设置 `customRender: true`：

```javascript
const NewTool = {
    id: 'newtool',
    customRender: true, // 告诉 Workspace 不使用默认布局

    render(container) {
        // 完全自定义DOM结构
        container.innerHTML = `
            <div class="custom-layout">
                <!-- 自定义HTML -->
            </div>
        `;

        // 绑定事件处理
        this.attachEvents(container);
    },

    attachEvents(container) {
        // 事件绑定逻辑
    }
};
```

### 3. 注册工具

在 `src/scripts/main.js` 的 `registerTools()` 方法中导入并注册：

```javascript
import NewTool from './tools/newtool.js';

registerTools() {
    const allTools = [
        Base64Tool,
        URLTool,
        // ...其他工具
        NewTool  // 添加新工具
    ];

    ToolRegistry.registerAll(allTools);
}
```

### 4. 工具分类

使用现有分类或创建新分类：
- `encode`: 编码/解码类（Base64、URL）
- `time`: 时间相关（时间戳）
- `format`: 格式化类（JSON、代码美化）
- `text`: 文本处理（正则）
- `hash`: 哈希计算
- `other`: 其他

## 代码规范

### JavaScript 规范

1. **模块系统**: 使用 ES6 Modules（`import`/`export`）
2. **命名约定**:
   - 模块对象：PascalCase（如 `ToolRegistry`）
   - 函数/变量：camelCase（如 `detectInputType`）
   - 常量：UPPER_SNAKE_CASE（如 `MAX_SIZE`）
3. **注释风格**: JSDoc 格式
4. **单一职责**: 每个模块、函数只做一件事
5. **避免全局污染**: 所有逻辑封装在模块中

### CSS 规范

1. **变量系统**: 使用 CSS Variables（在 `src/styles/theme.css` 中定义）
2. **命名**: BEM 风格（如 `.sidebar__header`）
3. **主题色**:
   - 主背景：`--bg-primary` (#0a0a0a)
   - 强调色：`--accent-blue` (#00d4ff)
   - 霓虹绿：`--neon-green` (#39ff14)

### Rust 规范

1. **格式化**: 使用 `cargo fmt`
2. **Linting**: 使用 `cargo clippy`
3. **错误处理**: 使用 `Result<T, E>` 类型
4. **异步**: 使用 Tauri 的异步命令

## 状态管理

使用 `AppState` 集中管理应用状态：

```javascript
// 获取当前工具
AppState.getCurrentTool();

// 设置当前工具
AppState.setCurrentTool('base64');

// 添加历史记录
AppState.addHistory({ toolId, input, output });
```

## 调试

### 前端调试
- 浏览器开发者工具：在开发模式下按 F12
- 控制台日志：所有模块使用 `console.log` 输出调试信息
- 全局对象：`window.DevToolsApp`, `window.ToolRegistry`, `window.AppState`

### Rust 调试
- 查看日志：使用 `tauri-plugin-log`
- 打印调试：`println!()` 或 `dbg!()`
- 运行测试：`cargo test`

## 常见问题

### 工具未显示
1. 检查是否在 `main.js` 中注册
2. 确认工具对象包含必需字段（id, title）
3. 查看浏览器控制台是否有注册错误

### 窗口拖动失效
1. 确认运行在 Tauri 环境中（不是浏览器）
2. 检查点击区域是否被其他元素覆盖
3. 确认未点击在可交互元素上

### 构建失败
1. 检查 Rust 版本：`rustc --version`（需要 1.70+）
2. 检查 Node.js 版本：`node --version`（需要 18+）
3. 清理并重新构建：`cd src-tauri && cargo clean && cd .. && npm run build`

## 性能优化

1. **防抖处理**: 使用 `debounce()` 包装频繁触发的函数
2. **懒加载**: 工具UI仅在切换时渲染
3. **内存管理**: 切换工具时调用 `destroy()` 清理资源
4. **Rust 优化**: Release 构建自动启用优化（`--release`）

## 项目特点

- **无框架依赖**: 纯原生 JavaScript，启动快，体积小
- **模块化设计**: 高内聚低耦合，易于维护和扩展
- **即时响应**: 输入即转换，无需额外按钮
- **智能检测**: 自动识别输入类型（如 Base64 自动判断编码/解码）
- **赛博朋克风格**: 深色主题 + 霓虹色高亮
- **桌面原生体验**: Tauri 提供原生性能和系统集成
