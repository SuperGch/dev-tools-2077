/**
 * DevTools 2077 - 文本处理工具
 *
 * 功能：去重、排序、统计、清理
 * 支持选项：区分大小写、去除空格、保留空行
 * 支持链式处理：应用到输入功能
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const TextProcessorTool = {
    // ==================== 工具元数据 ====================
    id: 'textprocessor',
    title: '文本处理',
    icon: 'documentText',
    category: 'format',
    description: '去重/排序/统计/清理',

    // 自定义渲染标记
    customRender: true,

    // ==================== 工具状态 ====================
    currentOperation: 'deduplicate',  // deduplicate | sort | wrap | stats | clean
    options: {
        caseSensitive: false,    // 区分大小写
        trimWhitespace: true,    // 去除空格
        keepEmptyLines: false    // 保留空行
    },
    sortOrder: 'asc',  // asc | desc | natural

    // 包装配置
    wrapPreset: 'sql-single',  // sql-single | sql-double | json | custom
    wrapConfig: {
        prefix: "'",
        suffix: "'",
        separator: ", ",
        outer: "",
        newLine: false  // 是否换行
    },

    // 预设模板
    wrapPresets: {
        'sql-single': { prefix: "'", suffix: "'", separator: ", ", outer: "", newLine: false },
        'sql-double': { prefix: '"', suffix: '"', separator: ", ", outer: "", newLine: false },
        'json': { prefix: '"', suffix: '"', separator: ", ", outer: "[]", newLine: false }
    },

    // 防抖定时器
    _debouncedStats: null,
    _historyTimer: null,

    // ==================== 生命周期方法 ====================

    /**
     * 渲染工具UI
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('documentText', 24)}</span>
                        文本处理
                    </h2>
                </div>

                <div class="tool-textprocessor">
                    <!-- Tab切换栏 -->
                    <div class="tool-textprocessor__toolbar">
                        <div class="btn-group">
                            <button class="btn-tab active" data-operation="deduplicate" onclick="TextProcessorTool.setOperation('deduplicate')">
                                ${renderIcon('squares2X2', 16)} 去重
                            </button>
                            <button class="btn-tab" data-operation="sort" onclick="TextProcessorTool.setOperation('sort')">
                                ${renderIcon('arrowsUpDown', 16)} 排序
                            </button>
                            <button class="btn-tab" data-operation="wrap" onclick="TextProcessorTool.setOperation('wrap')">
                                ${renderIcon('codeBracket', 16)} 包装
                            </button>
                            <button class="btn-tab" data-operation="stats" onclick="TextProcessorTool.setOperation('stats')">
                                ${renderIcon('chartBar', 16)} 统计
                            </button>
                            <button class="btn-tab" data-operation="clean" onclick="TextProcessorTool.setOperation('clean')">
                                ${renderIcon('sparkles', 16)} 清理
                            </button>
                        </div>

                        <!-- 选项区域 -->
                        <div class="toolbar__options" id="general-options">
                            <label class="checkbox-label">
                                <input type="checkbox" id="option-case" onchange="TextProcessorTool.toggleOption('caseSensitive')">
                                <span>区分大小写</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" id="option-trim" checked onchange="TextProcessorTool.toggleOption('trimWhitespace')">
                                <span>去除空格</span>
                            </label>
                            <label class="checkbox-label" id="option-keep-empty-wrapper">
                                <input type="checkbox" id="option-keep-empty" onchange="TextProcessorTool.toggleOption('keepEmptyLines')">
                                <span>保留空行</span>
                            </label>
                        </div>
                    </div>

                    <!-- 排序选项（仅在排序模式显示） -->
                    <div class="tool-textprocessor__sort-options" id="sort-options" style="display: none;">
                        <span class="sort-options__label">排序方式：</span>
                        <div class="btn-group">
                            <button class="btn-option active" data-order="asc" onclick="TextProcessorTool.setSortOrder('asc')">升序</button>
                            <button class="btn-option" data-order="desc" onclick="TextProcessorTool.setSortOrder('desc')">降序</button>
                            <button class="btn-option" data-order="natural" onclick="TextProcessorTool.setSortOrder('natural')">自然排序</button>
                        </div>
                    </div>

                    <!-- 包装选项（仅在包装模式显示） -->
                    <div class="tool-textprocessor__wrap-options" id="wrap-options" style="display: none;">
                        <div class="wrap-row">
                            <span class="wrap-row__label">预设：</span>
                            <div class="wrap-presets">
                                <button class="wrap-preset-btn active" data-preset="sql-single" onclick="TextProcessorTool.setWrapPreset('sql-single')">SQL单引号</button>
                                <button class="wrap-preset-btn" data-preset="sql-double" onclick="TextProcessorTool.setWrapPreset('sql-double')">SQL双引号</button>
                                <button class="wrap-preset-btn" data-preset="json" onclick="TextProcessorTool.setWrapPreset('json')">JSON数组</button>
                            </div>
                        </div>
                        <div class="wrap-row">
                            <span class="wrap-row__label">配置：</span>
                            <div class="wrap-config">
                                <div class="wrap-config__field">
                                    <label>前缀</label>
                                    <input type="text" id="wrap-prefix" value="'" oninput="TextProcessorTool.updateCustomWrap()">
                                </div>
                                <div class="wrap-config__field">
                                    <label>后缀</label>
                                    <input type="text" id="wrap-suffix" value="'" oninput="TextProcessorTool.updateCustomWrap()">
                                </div>
                                <div class="wrap-config__field">
                                    <label>分隔符</label>
                                    <input type="text" id="wrap-separator" value=", " oninput="TextProcessorTool.updateCustomWrap()">
                                </div>
                                <div class="wrap-config__field">
                                    <label>外包裹</label>
                                    <input type="text" id="wrap-outer" value="" placeholder="如 () 或 []" oninput="TextProcessorTool.updateCustomWrap()">
                                </div>
                                <label class="checkbox-label wrap-config__checkbox">
                                    <input type="checkbox" id="wrap-newline" onchange="TextProcessorTool.toggleWrapNewLine()">
                                    <span>换行</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- 输入输出双栏布局 -->
                    <div class="tool-textprocessor__panels">
                        <!-- 输入区 -->
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">输入文本</span>
                                <button class="btn-icon" onclick="TextProcessorTool.pasteInput()" title="粘贴">
                                    ${renderIcon('clipboardDocument', 16)}
                                </button>
                            </div>
                            <textarea id="tp-input"
                                      class="panel__textarea"
                                      placeholder="粘贴文本，每行一条数据..."
                                      spellcheck="false"
                                      autocorrect="off"
                                      autocapitalize="off"
                                      oninput="TextProcessorTool.onInput()"></textarea>
                        </div>

                        <!-- 结果区 -->
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">处理结果</span>
                                <div class="panel__actions">
                                    <button class="btn-icon" onclick="TextProcessorTool.applyToInput()" title="应用到输入">
                                        ${renderIcon('arrowPath', 16)}
                                    </button>
                                    <button class="btn-icon" onclick="TextProcessorTool.copyResult()" title="复制结果">
                                        ${renderIcon('clipboard', 16)}
                                    </button>
                                </div>
                            </div>
                            <textarea id="tp-result"
                                      class="panel__textarea"
                                      placeholder="处理结果将显示在这里..."
                                      readonly></textarea>
                        </div>
                    </div>

                    <!-- 状态栏 -->
                    <div class="tool-textprocessor__status" id="tp-status">
                        等待输入...
                    </div>

                    <!-- 操作按钮 -->
                    <div class="tool-textprocessor__actions">
                        <button class="btn btn--primary" onclick="TextProcessorTool.process()">
                            ${renderIcon('play', 16)} <span id="process-btn-text">去重</span>
                        </button>
                        <button class="btn btn--secondary" onclick="TextProcessorTool.clear()">
                            ${renderIcon('trash', 16)} 清空
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        console.log('[TextProcessor] 初始化');

        // 初始化防抖函数
        this._debouncedStats = debounce(() => this.updateStats(), 300);

        // 重置状态
        this.currentOperation = 'deduplicate';
        this.options = {
            caseSensitive: false,
            trimWhitespace: true,
            keepEmptyLines: false
        };
        this.sortOrder = 'asc';
    },

    /**
     * 销毁
     */
    destroy() {
        console.log('[TextProcessor] 销毁');

        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
    },

    // ==================== 交互逻辑 ====================

    /**
     * 切换操作类型
     */
    setOperation(operation) {
        this.currentOperation = operation;

        // 更新Tab激活状态
        document.querySelectorAll('.tool-textprocessor__toolbar .btn-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.operation === operation);
        });

        // 更新按钮文本
        const btnText = document.getElementById('process-btn-text');
        const operationNames = {
            deduplicate: '去重',
            sort: '排序',
            wrap: '包装',
            stats: '统计',
            clean: '清理'
        };
        if (btnText) btnText.textContent = operationNames[operation] || '处理';

        // 显示/隐藏排序选项
        const sortOptions = document.getElementById('sort-options');
        if (sortOptions) {
            sortOptions.style.display = operation === 'sort' ? 'flex' : 'none';
        }

        // 显示/隐藏包装选项
        const wrapOptions = document.getElementById('wrap-options');
        if (wrapOptions) {
            wrapOptions.style.display = operation === 'wrap' ? 'flex' : 'none';
        }

        // 显示/隐藏通用选项（包装模式下隐藏）
        const generalOptions = document.getElementById('general-options');
        if (generalOptions) {
            generalOptions.style.display = operation === 'wrap' ? 'none' : 'flex';
        }

        // 清空结果
        const resultEl = document.getElementById('tp-result');
        if (resultEl) resultEl.value = '';
    },

    /**
     * 切换选项
     */
    toggleOption(optionName) {
        const checkboxId = {
            caseSensitive: 'option-case',
            trimWhitespace: 'option-trim',
            keepEmptyLines: 'option-keep-empty'
        }[optionName];

        const checkbox = document.getElementById(checkboxId);
        this.options[optionName] = checkbox?.checked || false;

        // 如果有结果，重新处理
        const resultEl = document.getElementById('tp-result');
        if (resultEl && resultEl.value) {
            this.process();
        }
    },

    /**
     * 设置排序顺序
     */
    setSortOrder(order) {
        this.sortOrder = order;

        // 更新按钮状态
        document.querySelectorAll('.tool-textprocessor__sort-options .btn-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.order === order);
        });

        // 如果有结果，重新处理
        const resultEl = document.getElementById('tp-result');
        if (resultEl && resultEl.value) {
            this.process();
        }
    },

    /**
     * 设置包装预设
     */
    setWrapPreset(preset) {
        this.wrapPreset = preset;

        // 更新按钮状态
        document.querySelectorAll('.wrap-preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.preset === preset);
        });

        // 应用预设配置
        if (this.wrapPresets[preset]) {
            this.wrapConfig = { ...this.wrapPresets[preset] };
            this.syncCustomInputs();
        }

        // 如果有输入，立即处理
        const inputEl = document.getElementById('tp-input');
        if (inputEl && inputEl.value.trim()) {
            this.process();
        }
    },

    /**
     * 同步自定义输入框的值
     */
    syncCustomInputs() {
        const prefixEl = document.getElementById('wrap-prefix');
        const suffixEl = document.getElementById('wrap-suffix');
        const separatorEl = document.getElementById('wrap-separator');
        const outerEl = document.getElementById('wrap-outer');
        const newLineEl = document.getElementById('wrap-newline');

        if (prefixEl) prefixEl.value = this.wrapConfig.prefix;
        if (suffixEl) suffixEl.value = this.wrapConfig.suffix;
        if (separatorEl) separatorEl.value = this.wrapConfig.separator;
        if (outerEl) outerEl.value = this.wrapConfig.outer;
        if (newLineEl) newLineEl.checked = this.wrapConfig.newLine;
    },

    /**
     * 切换换行选项
     */
    toggleWrapNewLine() {
        const newLineEl = document.getElementById('wrap-newline');
        this.wrapConfig.newLine = newLineEl?.checked || false;

        // 如果有输入，立即处理
        const inputEl = document.getElementById('tp-input');
        if (inputEl && inputEl.value.trim()) {
            this.process();
        }
    },

    /**
     * 更新自定义包装配置（用户手动修改时调用）
     */
    updateCustomWrap() {
        const prefixEl = document.getElementById('wrap-prefix');
        const suffixEl = document.getElementById('wrap-suffix');
        const separatorEl = document.getElementById('wrap-separator');
        const outerEl = document.getElementById('wrap-outer');
        const newLineEl = document.getElementById('wrap-newline');

        this.wrapConfig = {
            prefix: prefixEl?.value ?? "'",
            suffix: suffixEl?.value ?? "'",
            separator: separatorEl?.value ?? ", ",
            outer: outerEl?.value ?? "",
            newLine: newLineEl?.checked || false
        };

        // 检查是否匹配某个预设（不考虑 newLine）
        let matchedPreset = null;
        for (const [key, preset] of Object.entries(this.wrapPresets)) {
            if (preset.prefix === this.wrapConfig.prefix &&
                preset.suffix === this.wrapConfig.suffix &&
                preset.separator === this.wrapConfig.separator &&
                preset.outer === this.wrapConfig.outer) {
                matchedPreset = key;
                break;
            }
        }

        // 更新预设按钮状态
        this.wrapPreset = matchedPreset || 'custom';
        document.querySelectorAll('.wrap-preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.preset === matchedPreset);
        });

        // 如果有输入，立即处理
        const inputEl = document.getElementById('tp-input');
        if (inputEl && inputEl.value.trim()) {
            this.process();
        }
    },

    /**
     * 输入变化时
     */
    onInput() {
        const inputEl = document.getElementById('tp-input');
        if (!inputEl) return;

        // 清空结果
        const resultEl = document.getElementById('tp-result');
        if (resultEl) resultEl.value = '';

        // 更新统计信息
        if (this._debouncedStats) {
            this._debouncedStats();
        } else {
            this.updateStats();
        }
    },

    /**
     * 更新统计信息
     */
    updateStats() {
        const inputEl = document.getElementById('tp-input');
        const statusEl = document.getElementById('tp-status');

        if (!inputEl || !statusEl) return;

        const input = inputEl.value;

        if (!input.trim()) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-textprocessor__status';
            return;
        }

        // 计算统计信息
        const lines = input.split('\n');
        const totalLines = lines.length;
        const nonEmptyLines = lines.filter(line => line.trim() !== '').length;
        const uniqueLines = new Set(lines.map(line =>
            this.options.trimWhitespace ? line.trim() : line
        )).size;
        const chars = input.length;
        const bytes = new Blob([input]).size;

        statusEl.innerHTML = `
            📊 ${totalLines} 行 · ${nonEmptyLines} 非空行 · ${uniqueLines} 唯一行 · ${chars} 字符 · ${bytes} 字节
        `;
        statusEl.className = 'tool-textprocessor__status status--info';
    },

    // ==================== 核心处理 ====================

    /**
     * 执行处理
     */
    process() {
        const inputEl = document.getElementById('tp-input');
        const resultEl = document.getElementById('tp-result');
        const statusEl = document.getElementById('tp-status');

        if (!inputEl || !resultEl || !statusEl) return;

        const input = inputEl.value.trim();

        if (!input) {
            Toast.warning('请先输入文本');
            return;
        }

        try {
            let result = '';
            let stats = {};

            switch (this.currentOperation) {
                case 'deduplicate':
                    result = this.deduplicate(input);
                    stats = this.getDeduplicateStats(input, result);
                    break;
                case 'sort':
                    result = this.sort(input);
                    stats = this.getSortStats(input, result);
                    break;
                case 'wrap':
                    result = this.wrap(input);
                    stats = this.getWrapStats(input, result);
                    break;
                case 'stats':
                    result = this.generateStats(input);
                    break;
                case 'clean':
                    result = this.clean(input);
                    stats = this.getCleanStats(input, result);
                    break;
                default:
                    result = input;
            }

            resultEl.value = result;

            // 更新状态
            if (this.currentOperation === 'stats') {
                statusEl.textContent = '✅ 统计完成';
            } else {
                statusEl.textContent = `✅ ${stats.message || '处理完成'}`;
            }
            statusEl.className = 'tool-textprocessor__status status--success';

            // 记录历史
            this._scheduleHistory(input, result);

            Toast.success('处理完成');

        } catch (e) {
            console.error('[TextProcessor] 处理失败:', e);
            statusEl.textContent = `❌ ${e.message}`;
            statusEl.className = 'tool-textprocessor__status';
            Toast.error(`处理失败: ${e.message}`);
        }
    },

    // ==================== 核心算法 ====================

    /**
     * 去重
     */
    deduplicate(input) {
        let lines = input.split('\n');

        // 预处理
        const processedLines = lines.map(line => {
            let processed = line;
            if (this.options.trimWhitespace) {
                processed = processed.trim();
            }
            return processed;
        });

        // 去重（使用Set + 保持顺序）
        const seen = new Set();
        const uniqueLines = [];

        for (let i = 0; i < processedLines.length; i++) {
            const line = processedLines[i];

            // 空行处理
            if (line === '' && !this.options.keepEmptyLines) {
                continue;
            }

            // 大小写处理
            const key = this.options.caseSensitive ? line : line.toLowerCase();

            if (!seen.has(key)) {
                seen.add(key);
                uniqueLines.push(lines[i]); // 使用原始行
            }
        }

        return uniqueLines.join('\n');
    },

    getDeduplicateStats(input, result) {
        const inputLines = input.split('\n').length;
        const resultLines = result.split('\n').length;
        const removed = inputLines - resultLines;

        return {
            message: `已去重 · 删除 ${removed} 行 · 保留 ${resultLines} 行`
        };
    },

    /**
     * 排序
     */
    sort(input) {
        let lines = input.split('\n');

        // 预处理
        const processedLines = lines.map((line, index) => {
            let processed = line;
            if (this.options.trimWhitespace) {
                processed = processed.trim();
            }
            return { original: line, processed, index };
        });

        // 过滤空行
        let linesToSort = processedLines;
        if (!this.options.keepEmptyLines) {
            linesToSort = processedLines.filter(item => item.processed !== '');
        }

        // 排序
        linesToSort.sort((a, b) => {
            let strA = this.options.caseSensitive ? a.processed : a.processed.toLowerCase();
            let strB = this.options.caseSensitive ? b.processed : b.processed.toLowerCase();

            if (this.sortOrder === 'natural') {
                // 自然排序（处理数字）
                return this.naturalCompare(strA, strB);
            } else if (this.sortOrder === 'desc') {
                return strB.localeCompare(strA);
            } else {
                return strA.localeCompare(strB);
            }
        });

        return linesToSort.map(item => item.original).join('\n');
    },

    /**
     * 自然排序比较器
     */
    naturalCompare(a, b) {
        const regex = /(\d+)|(\D+)/g;
        const aParts = a.match(regex) || [];
        const bParts = b.match(regex) || [];

        for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
            const aPart = aParts[i] || '';
            const bPart = bParts[i] || '';

            const aNum = parseInt(aPart);
            const bNum = parseInt(bPart);

            if (!isNaN(aNum) && !isNaN(bNum)) {
                if (aNum !== bNum) return aNum - bNum;
            } else {
                const cmp = aPart.localeCompare(bPart);
                if (cmp !== 0) return cmp;
            }
        }

        return 0;
    },

    getSortStats(input, result) {
        const lines = result.split('\n').length;
        const orderNames = {
            asc: '升序',
            desc: '降序',
            natural: '自然排序'
        };

        return {
            message: `已排序（${orderNames[this.sortOrder]}）· ${lines} 行`
        };
    },

    /**
     * 包装文本（SQL IN、JSON数组等格式）
     */
    wrap(input) {
        let lines = input.split('\n');

        // 过滤空行并去除空格
        lines = lines
            .map(line => line.trim())
            .filter(line => line !== '');

        if (lines.length === 0) {
            return '';
        }

        const { prefix, suffix, separator, outer, newLine } = this.wrapConfig;

        // 包装每一行
        const wrappedItems = lines.map(line => `${prefix}${line}${suffix}`);

        // 用分隔符连接（如果需要换行，在分隔符后加换行符）
        const joinStr = newLine ? `${separator}\n` : separator;
        let result = wrappedItems.join(joinStr);

        // 添加外包裹
        if (outer && outer.length >= 2) {
            const openBracket = outer[0];
            const closeBracket = outer[outer.length - 1];
            if (newLine) {
                result = `${openBracket}\n${result}\n${closeBracket}`;
            } else {
                result = `${openBracket}${result}${closeBracket}`;
            }
        }

        return result;
    },

    getWrapStats(input, result) {
        const lines = input.split('\n').filter(line => line.trim() !== '').length;
        const presetNames = {
            'sql-single': 'SQL单引号',
            'sql-double': 'SQL双引号',
            'json': 'JSON数组'
        };

        const formatName = presetNames[this.wrapPreset] || '自定义';
        return {
            message: `已包装（${formatName}）· ${lines} 项`
        };
    },

    /**
     * 生成统计报告
     */
    generateStats(input) {
        const lines = input.split('\n');
        const totalLines = lines.length;

        // 非空行
        const nonEmptyLines = lines.filter(line => line.trim() !== '');
        const nonEmptyCount = nonEmptyLines.length;

        // 空行
        const emptyCount = totalLines - nonEmptyCount;

        // 唯一行
        const uniqueSet = new Set(nonEmptyLines.map(line =>
            this.options.caseSensitive ? line : line.toLowerCase()
        ));
        const uniqueCount = uniqueSet.size;

        // 重复行
        const duplicateCount = nonEmptyCount - uniqueCount;

        // 字符统计
        const totalChars = input.length;
        const nonWhitespaceChars = input.replace(/\s/g, '').length;

        // 字节
        const bytes = new Blob([input]).size;

        // 单词统计（简单按空格分割）
        const words = input.split(/\s+/).filter(w => w.length > 0);
        const wordCount = words.length;

        // 最长行
        const longestLine = lines.reduce((max, line) =>
            line.length > max.length ? line : max, ''
        );

        // 最短非空行
        const shortestLine = nonEmptyLines.reduce((min, line) =>
            line.length < min.length ? line : min, nonEmptyLines[0] || ''
        );

        // 平均行长
        const avgLength = nonEmptyCount > 0 ?
            (nonEmptyLines.reduce((sum, line) => sum + line.length, 0) / nonEmptyCount).toFixed(2) : 0;

        // 生成报告
        return `
【文本统计报告】

基本信息：
  总行数：${totalLines}
  非空行：${nonEmptyCount}
  空行数：${emptyCount}
  唯一行：${uniqueCount}
  重复行：${duplicateCount}

字符统计：
  总字符：${totalChars}
  非空白：${nonWhitespaceChars}
  单词数：${wordCount}
  字节数：${bytes}

行长统计：
  平均长度：${avgLength} 字符
  最长行：${longestLine.length} 字符
  最短行：${shortestLine.length} 字符

示例：
  最长行：${longestLine.substring(0, 60)}${longestLine.length > 60 ? '...' : ''}
  最短行：${shortestLine.substring(0, 60)}${shortestLine.length > 60 ? '...' : ''}
`.trim();
    },

    /**
     * 清理
     */
    clean(input) {
        let lines = input.split('\n');

        // 删除空行
        if (!this.options.keepEmptyLines) {
            lines = lines.filter(line => line.trim() !== '');
        }

        // 去除空格
        if (this.options.trimWhitespace) {
            lines = lines.map(line => line.trim());
        }

        return lines.join('\n');
    },

    getCleanStats(input, result) {
        const inputLines = input.split('\n').length;
        const resultLines = result.split('\n').length;
        const removed = inputLines - resultLines;

        return {
            message: `已清理 · 删除 ${removed} 行空行 · 保留 ${resultLines} 行`
        };
    },

    // ==================== 辅助功能 ====================

    /**
     * 复制结果
     */
    async copyResult() {
        const resultEl = document.getElementById('tp-result');
        if (!resultEl || !resultEl.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(resultEl.value);
        if (success) {
            Toast.success('已复制到剪贴板');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 粘贴到输入
     */
    async pasteInput() {
        try {
            const text = await navigator.clipboard.readText();
            const inputEl = document.getElementById('tp-input');
            if (inputEl) {
                inputEl.value = text;
                this.onInput();
                Toast.success('已粘贴');
            }
        } catch (e) {
            Toast.error('粘贴失败，请使用 Ctrl/Cmd+V');
        }
    },

    /**
     * 清空
     */
    clear() {
        const inputEl = document.getElementById('tp-input');
        const resultEl = document.getElementById('tp-result');
        const statusEl = document.getElementById('tp-status');

        if (inputEl) inputEl.value = '';
        if (resultEl) resultEl.value = '';
        if (statusEl) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'tool-textprocessor__status';
        }

        Toast.success('已清空');
    },

    /**
     * 应用到输入（链式处理关键功能）
     */
    applyToInput() {
        const inputEl = document.getElementById('tp-input');
        const resultEl = document.getElementById('tp-result');

        if (!resultEl || !resultEl.value.trim()) {
            Toast.warning('没有可应用的结果');
            return;
        }

        if (inputEl) {
            inputEl.value = resultEl.value;
            resultEl.value = '';
            this.updateStats();
            Toast.success('已应用到输入，可以继续处理');
        }
    },

    /**
     * 延迟记录历史
     */
    _scheduleHistory(input, output) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'textprocessor',
                input: input.substring(0, 100) + (input.length > 100 ? '...' : ''),
                output: output.substring(0, 100) + (output.length > 100 ? '...' : '')
            });
        }, 2000);
    }
};

// 暴露到全局（供HTML onclick调用）
window.TextProcessorTool = TextProcessorTool;

export default TextProcessorTool;
