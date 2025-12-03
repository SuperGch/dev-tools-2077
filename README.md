# DevTools 2077 🌃

> 赛博朋克风格的开发者工具箱 - Tauri 2.x 桌面应用

![DevTools 2077](src-tauri/icons/icon.png)

## ✨ 功能特性

一个轻量级但功能强大的开发工具集合，采用赛博朋克 2077 风格设计。

### 🛠️ 6 大核心工具

| 工具 | 功能 | 快捷键 |
|------|------|--------|
| **Base64** | 智能检测编码/解码，支持 UTF-8 中文 | `Alt+1` |
| **URL 编码** | URL 编码/解码转换 | `Alt+2` |
| **哈希计算** | MD5/SHA1/SHA256/SHA512 多算法同时计算 | `Alt+3` |
| **时间戳** | Unix 时间戳双向转换 | `Alt+4` |
| **正则测试** | 实时匹配高亮，支持 g/i/m/s 标志 | `Alt+5` |
| **代码美化** | JSON/HTML/CSS/JavaScript 格式化 | `Alt+6` |

### 🎨 设计特点

- 🌙 深色主题 + 霓虹蓝/绿高亮
- ⚡ 即时响应，输入即转换
- 📝 操作历史记录
- 🖥️ 原生桌面体验 (Tauri 2.x)

## 🚀 快速开始

### 环境要求

- Node.js 18+
- Rust 1.70+
- macOS / Windows / Linux

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run tauri dev
```

### 构建应用

```bash
# macOS (Apple Silicon)
npm run tauri build

# macOS (Intel)
npm run tauri build -- --target x86_64-apple-darwin

# Universal (同时支持 Intel 和 Apple Silicon)
npm run tauri build -- --target universal-apple-darwin
```

构建产物位置：
- macOS: `src-tauri/target/release/bundle/dmg/`
- Windows: `src-tauri/target/release/bundle/msi/`

## 📁 项目结构

```
devtools-2077/
├── src/                    # 前端源码
│   ├── index.html         # 入口 HTML
│   ├── favicon.svg        # 网页图标
│   ├── scripts/           # JavaScript 模块
│   │   ├── main.js        # 应用入口
│   │   ├── core/          # 核心模块
│   │   │   ├── state.js   # 状态管理
│   │   │   ├── sidebar.js # 侧边栏导航
│   │   │   ├── workspace.js # 工作区
│   │   │   └── registry.js # 工具注册
│   │   ├── tools/         # 工具实现
│   │   │   ├── base64.js
│   │   │   ├── url.js
│   │   │   ├── hash.js
│   │   │   ├── timestamp.js
│   │   │   ├── regex.js
│   │   │   └── beautify.js
│   │   ├── components/    # UI 组件
│   │   └── utils/         # 工具函数
│   └── styles/            # CSS 样式
│       ├── theme.css      # 主题变量
│       ├── layout.css     # 布局样式
│       └── components.css # 组件样式
├── src-tauri/             # Tauri 后端
│   ├── src/main.rs        # Rust 入口
│   ├── tauri.conf.json    # Tauri 配置
│   ├── Cargo.toml         # Rust 依赖
│   └── icons/             # 应用图标
└── package.json           # NPM 配置
```

## 🎯 技术栈

- **前端**: 原生 JavaScript (ES6+)，无框架依赖
- **后端**: Tauri 2.x + Rust
- **样式**: 原生 CSS，CSS Variables
- **图标**: Heroicons (SVG)

## 📜 License

MIT License

---

**DevTools 2077** - 让开发更有赛博朋克味 🌃
