/**
 * DevTools 2077 - 正则表达式测试器
 *
 * 即时测试：输入即匹配
 * 标志切换：g/i/m/s 点击切换
 * 高亮显示：匹配结果实时高亮
 * 捕获组展示：显示所有捕获组内容
 */

import { renderIcon, copyToClipboard, debounce } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const RegexTool = {
    id: 'regex',
    title: '正则测试器',
    icon: 'magnifyingGlass',
    category: 'format',
    description: '实时匹配测试',

    // 自定义渲染标记
    customRender: true,

    // 标志状态
    flags: {
        g: true,  // 全局匹配
        i: false, // 忽略大小写
        m: false, // 多行模式
        s: false  // dotAll模式（.匹配换行）
    },

    // 存储最近的匹配结果，用于复制
    _lastMatches: [],

    /**
     * 自定义渲染
     */
    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('magnifyingGlass', 24)}</span>
                        正则测试器
                    </h2>
                </div>

                <div class="tool-regex">
                <!-- 正则表达式输入区 -->
                <div class="tool-regex__pattern">
                    <div class="regex-input-wrapper">
                        <span class="regex-delimiter">/</span>
                        <input type="text" id="regex-pattern" class="regex-input"
                               placeholder="输入正则表达式..."
                               spellcheck="false"
                               autocorrect="off"
                               autocapitalize="off"
                               oninput="RegexTool.onInput()">
                        <span class="regex-delimiter">/</span>
                        <div class="regex-flags">
                            <button class="flag-btn active" data-flag="g" onclick="RegexTool.toggleFlag('g')" title="全局匹配">g</button>
                            <button class="flag-btn" data-flag="i" onclick="RegexTool.toggleFlag('i')" title="忽略大小写">i</button>
                            <button class="flag-btn" data-flag="m" onclick="RegexTool.toggleFlag('m')" title="多行模式">m</button>
                            <button class="flag-btn" data-flag="s" onclick="RegexTool.toggleFlag('s')" title="dotAll模式">s</button>
                        </div>
                    </div>
                    <div class="regex-status" id="regex-status">等待输入...</div>
                </div>

                <!-- 测试文本输入区 -->
                <div class="tool-regex__test">
                    <div class="regex-section-header">
                        <span>测试文本</span>
                        <div class="regex-section-actions">
                            <button class="btn-icon" onclick="RegexTool.copyTestText()" title="复制文本">
                                ${renderIcon('clipboard', 16)}
                            </button>
                            <button class="btn-icon" onclick="RegexTool.pasteText()" title="粘贴">
                                ${renderIcon('clipboardDocument', 16)}
                            </button>
                            <button class="btn-icon" onclick="RegexTool.clearTestText()" title="清空">
                                ${renderIcon('trash', 16)}
                            </button>
                        </div>
                    </div>
                    <textarea id="regex-test-text" class="regex-textarea"
                              placeholder="输入要测试的文本..."
                              spellcheck="false"
                              autocorrect="off"
                              autocapitalize="off"
                              oninput="RegexTool.onInput()"></textarea>
                </div>

                <!-- 匹配结果区 -->
                <div class="tool-regex__result">
                    <div class="regex-section-header">
                        <span>匹配结果</span>
                        <div class="regex-section-actions">
                            <span class="match-count" id="regex-match-count"></span>
                            <button class="btn-icon" onclick="RegexTool.copyMatches()" title="复制所有匹配">
                                ${renderIcon('clipboard', 16)}
                            </button>
                        </div>
                    </div>
                    <div id="regex-result" class="regex-result-content">
                        等待匹配...
                    </div>
                </div>

                <!-- 快速示例 -->
                <div class="tool-regex__examples">
                    <span class="examples-label">常用：</span>
                    <button class="example-btn" onclick="RegexTool.useExample('email')">邮箱</button>
                    <button class="example-btn" onclick="RegexTool.useExample('phone')">手机号</button>
                    <button class="example-btn" onclick="RegexTool.useExample('url')">URL</button>
                    <button class="example-btn" onclick="RegexTool.useExample('ip')">IP地址</button>
                    <button class="example-btn" onclick="RegexTool.useExample('chinese')">中文</button>
                </div>
                </div>
            </div>
        `;
    },

    /**
     * 初始化
     */
    init() {
        this._debouncedTest = debounce(() => this.test(), 150);
        // 重置标志状态
        this.flags = { g: true, i: false, m: false, s: false };
    },

    /**
     * 输入处理
     */
    onInput() {
        if (this._debouncedTest) {
            this._debouncedTest();
        } else {
            this.test();
        }
    },

    /**
     * 切换标志
     */
    toggleFlag(flag) {
        this.flags[flag] = !this.flags[flag];

        // 更新按钮状态
        const btn = document.querySelector(`.flag-btn[data-flag="${flag}"]`);
        if (btn) {
            btn.classList.toggle('active', this.flags[flag]);
        }

        // 重新测试
        this.test();
    },

    /**
     * 获取当前标志字符串
     */
    getFlagsString() {
        return Object.entries(this.flags)
            .filter(([_, enabled]) => enabled)
            .map(([flag]) => flag)
            .join('');
    },

    /**
     * 执行测试
     */
    test() {
        const patternEl = document.getElementById('regex-pattern');
        const testTextEl = document.getElementById('regex-test-text');
        const resultEl = document.getElementById('regex-result');
        const statusEl = document.getElementById('regex-status');
        const countEl = document.getElementById('regex-match-count');

        if (!patternEl || !testTextEl || !resultEl) return;

        const pattern = patternEl.value;
        const testText = testTextEl.value;

        // 空输入处理
        if (!pattern) {
            statusEl.textContent = '等待输入...';
            statusEl.className = 'regex-status';
            resultEl.innerHTML = '等待匹配...';
            countEl.textContent = '';
            return;
        }

        if (!testText) {
            statusEl.textContent = '请输入测试文本';
            statusEl.className = 'regex-status';
            resultEl.innerHTML = '<span class="no-match">请输入要测试的文本</span>';
            countEl.textContent = '';
            return;
        }

        try {
            const flags = this.getFlagsString();
            const regex = new RegExp(pattern, flags);

            // 获取所有匹配
            const matches = [];
            let match;

            if (flags.includes('g')) {
                while ((match = regex.exec(testText)) !== null) {
                    matches.push({
                        text: match[0],
                        index: match.index,
                        groups: match.slice(1)
                    });
                    // 防止空匹配死循环
                    if (match[0].length === 0) regex.lastIndex++;
                }
            } else {
                match = regex.exec(testText);
                if (match) {
                    matches.push({
                        text: match[0],
                        index: match.index,
                        groups: match.slice(1)
                    });
                }
            }

            if (matches.length === 0) {
                this._lastMatches = [];
                statusEl.innerHTML = `<span style="color: var(--color-warning);">无匹配</span>`;
                statusEl.className = 'regex-status';
                resultEl.innerHTML = '<span class="no-match">没有找到匹配项</span>';
                countEl.textContent = '0 个匹配';
                return;
            }

            // 保存匹配结果，用于复制
            this._lastMatches = matches;

            // 更新状态
            statusEl.innerHTML = `<span style="color: var(--color-success);">✓ 有效</span>`;
            countEl.textContent = `${matches.length} 个匹配`;

            // 生成高亮结果
            resultEl.innerHTML = this.generateHighlightedResult(testText, matches);

            // 记录历史（使用防抖）
            this._scheduleHistory(pattern, testText, matches.length);

        } catch (e) {
            statusEl.innerHTML = `<span style="color: var(--color-error);">✗ ${e.message}</span>`;
            statusEl.className = 'regex-status';
            resultEl.innerHTML = `<span class="regex-error">正则表达式错误: ${e.message}</span>`;
            countEl.textContent = '';
        }
    },

    /**
     * 生成高亮结果HTML
     */
    generateHighlightedResult(text, matches) {
        // 先生成高亮文本
        let html = '<div class="highlighted-text">';
        let lastIndex = 0;

        matches.forEach((match, idx) => {
            // 添加未匹配部分
            if (match.index > lastIndex) {
                html += this.escapeHtml(text.slice(lastIndex, match.index));
            }
            // 添加匹配部分（高亮）
            html += `<mark class="match-highlight" title="匹配 ${idx + 1}">${this.escapeHtml(match.text)}</mark>`;
            lastIndex = match.index + match.text.length;
        });

        // 添加剩余部分
        if (lastIndex < text.length) {
            html += this.escapeHtml(text.slice(lastIndex));
        }
        html += '</div>';

        // 添加匹配详情
        html += '<div class="match-details">';
        matches.forEach((match, idx) => {
            html += `<div class="match-item">`;
            html += `<span class="match-index">#${idx + 1}</span>`;
            html += `<span class="match-text">"${this.escapeHtml(match.text)}"</span>`;
            html += `<span class="match-pos">位置: ${match.index}</span>`;
            if (match.groups.length > 0) {
                html += `<span class="match-groups">捕获组: ${match.groups.map(g => `"${g || ''}"`).join(', ')}</span>`;
            }
            html += `</div>`;
        });
        html += '</div>';

        return html;
    },

    /**
     * HTML转义
     */
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML.replace(/\n/g, '<br>');
    },

    /**
     * 使用示例
     */
    useExample(type) {
        const examples = {
            email: { pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', text: '联系我: test@example.com 或 admin@test.org' },
            phone: { pattern: '1[3-9]\\d{9}', text: '手机号: 13812345678, 15987654321' },
            url: { pattern: 'https?://[\\w.-]+(?:/[\\w./-]*)?', text: '访问 https://example.com/path 或 http://test.org' },
            ip: { pattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}', text: '服务器IP: 192.168.1.1, 10.0.0.1' },
            chinese: { pattern: '[\\u4e00-\\u9fa5]+', text: 'Hello世界, 你好World' }
        };

        const example = examples[type];
        if (!example) return;

        const patternEl = document.getElementById('regex-pattern');
        const testTextEl = document.getElementById('regex-test-text');

        if (patternEl) patternEl.value = example.pattern;
        if (testTextEl) testTextEl.value = example.text;

        this.test();
        Toast.info(`已加载「${type}」示例`);
    },

    /**
     * 粘贴文本
     */
    async pasteText() {
        try {
            const text = await navigator.clipboard.readText();
            const testTextEl = document.getElementById('regex-test-text');
            if (testTextEl) {
                testTextEl.value = text;
                this.test();
                Toast.success('已粘贴');
            }
        } catch (e) {
            Toast.error('无法访问剪贴板');
        }
    },

    /**
     * 复制测试文本
     */
    async copyTestText() {
        const testTextEl = document.getElementById('regex-test-text');
        if (!testTextEl || !testTextEl.value) {
            Toast.warning('没有可复制的内容');
            return;
        }

        const success = await copyToClipboard(testTextEl.value);
        if (success) {
            Toast.success('测试文本已复制');
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 清空测试文本
     */
    clearTestText() {
        const testTextEl = document.getElementById('regex-test-text');
        const resultEl = document.getElementById('regex-result');
        const countEl = document.getElementById('regex-match-count');

        if (testTextEl) {
            testTextEl.value = '';
        }
        if (resultEl) {
            resultEl.innerHTML = '等待匹配...';
        }
        if (countEl) {
            countEl.textContent = '';
        }

        this._lastMatches = [];
    },

    /**
     * 复制所有匹配结果
     */
    async copyMatches() {
        if (!this._lastMatches || this._lastMatches.length === 0) {
            Toast.warning('没有匹配结果可复制');
            return;
        }

        // 把所有匹配文本用换行连接
        const matchTexts = this._lastMatches.map(m => m.text).join('\n');

        const success = await copyToClipboard(matchTexts);
        if (success) {
            Toast.success(`已复制 ${this._lastMatches.length} 个匹配`);
        } else {
            Toast.error('复制失败');
        }
    },

    /**
     * 延迟记录历史 - 避免频繁记录
     */
    _scheduleHistory(pattern, testText, matchCount) {
        if (this._historyTimer) {
            clearTimeout(this._historyTimer);
        }
        this._historyTimer = setTimeout(() => {
            AppState.addHistory({
                tool: 'regex',
                input: `/${pattern}/ → ${testText.substring(0, 50)}${testText.length > 50 ? '...' : ''}`,
                output: `${matchCount} 个匹配`
            });
        }, 2000);
    }
};

// 暴露到全局
window.RegexTool = RegexTool;

export default RegexTool;
