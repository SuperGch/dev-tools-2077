/**
 * DevTools 2077 - Diff 对比工具
 *
 * 功能：文本/代码差异对比，高亮显示增删改
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const DiffTool = {
    id: 'diff',
    title: 'Diff对比',
    icon: 'arrows-right-left',
    category: 'text',
    description: '文本差异对比，高亮显示变更',
    customRender: true,

    options: { ignoreWhitespace: false, ignoreCase: false },

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('arrowsRightLeft', 24)}</span>
                        Diff 对比工具
                    </h2>
                </div>
                <div class="tool-diff">
                    <div class="tool-diff__config">
                        <div class="diff-config__options">
                            <label class="checkbox-label">
                                <input type="checkbox" id="diff-whitespace"
                                    onchange="DiffTool.options.ignoreWhitespace=this.checked">
                                <span>忽略空白</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" id="diff-case"
                                    onchange="DiffTool.options.ignoreCase=this.checked">
                                <span>忽略大小写</span>
                            </label>
                        </div>
                        <div class="diff-config__actions">
                            <button class="btn btn--primary" onclick="DiffTool.compare()">
                                ${renderIcon('sparkles', 16)} 对比
                            </button>
                            <button class="btn btn--secondary" onclick="DiffTool.swap()">
                                ${renderIcon('arrowsRightLeft', 16)} 交换
                            </button>
                            <button class="btn btn--secondary" onclick="DiffTool.clear()">
                                ${renderIcon('trash', 16)} 清空
                            </button>
                        </div>
                    </div>
                    <div class="tool-diff__inputs">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">原始文本</span>
                            </div>
                            <textarea id="diff-left" class="input-textarea diff-textarea"
                                placeholder="粘贴原始文本..."></textarea>
                        </div>
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">对比文本</span>
                            </div>
                            <textarea id="diff-right" class="input-textarea diff-textarea"
                                placeholder="粘贴对比文本..."></textarea>
                        </div>
                    </div>
                    <div class="tool-diff__result">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">对比结果</span>
                                <div class="diff-stats" id="diff-stats"></div>
                            </div>
                            <div class="diff-output" id="diff-output">
                                <div class="diff-empty">输入文本后点击"对比"按钮</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() { console.log('[Diff] 初始化'); },
    destroy() { console.log('[Diff] 销毁'); },

    compare() {
        const left = document.getElementById('diff-left')?.value || '';
        const right = document.getElementById('diff-right')?.value || '';
        if (!left && !right) { Toast.warning('请输入要对比的文本'); return; }

        const { ignoreWhitespace, ignoreCase } = this.options;
        let leftLines = left.split('\n');
        let rightLines = right.split('\n');

        if (ignoreWhitespace) {
            leftLines = leftLines.map(l => l.trim());
            rightLines = rightLines.map(l => l.trim());
        }
        if (ignoreCase) {
            leftLines = leftLines.map(l => l.toLowerCase());
            rightLines = rightLines.map(l => l.toLowerCase());
        }

        const diff = this.computeDiff(leftLines, rightLines, left.split('\n'), right.split('\n'));
        this.renderDiff(diff);
        AppState.addHistory({ tool: 'diff', input: `${leftLines.length}行 vs ${rightLines.length}行`, output: '对比完成' });
    },

    computeDiff(leftNorm, rightNorm, leftOrig, rightOrig) {
        const result = [];
        let i = 0, j = 0;
        let added = 0, removed = 0, unchanged = 0;

        while (i < leftNorm.length || j < rightNorm.length) {
            if (i >= leftNorm.length) {
                result.push({ type: 'added', line: rightOrig[j], num: j + 1 });
                added++; j++;
            } else if (j >= rightNorm.length) {
                result.push({ type: 'removed', line: leftOrig[i], num: i + 1 });
                removed++; i++;
            } else if (leftNorm[i] === rightNorm[j]) {
                result.push({ type: 'unchanged', line: leftOrig[i], num: i + 1 });
                unchanged++; i++; j++;
            } else {
                // 简单LCS检测：向前看找匹配
                const lookAhead = 5;
                let foundLeft = -1, foundRight = -1;
                for (let k = 1; k <= lookAhead && foundLeft < 0 && foundRight < 0; k++) {
                    if (j + k < rightNorm.length && leftNorm[i] === rightNorm[j + k]) foundRight = k;
                    if (i + k < leftNorm.length && leftNorm[i + k] === rightNorm[j]) foundLeft = k;
                }
                if (foundRight > 0 && (foundLeft < 0 || foundRight <= foundLeft)) {
                    for (let k = 0; k < foundRight; k++) {
                        result.push({ type: 'added', line: rightOrig[j + k], num: j + k + 1 });
                        added++;
                    }
                    j += foundRight;
                } else if (foundLeft > 0) {
                    for (let k = 0; k < foundLeft; k++) {
                        result.push({ type: 'removed', line: leftOrig[i + k], num: i + k + 1 });
                        removed++;
                    }
                    i += foundLeft;
                } else {
                    result.push({ type: 'removed', line: leftOrig[i], num: i + 1 });
                    result.push({ type: 'added', line: rightOrig[j], num: j + 1 });
                    removed++; added++; i++; j++;
                }
            }
        }
        return { lines: result, stats: { added, removed, unchanged } };
    },

    renderDiff(diff) {
        const output = document.getElementById('diff-output');
        const stats = document.getElementById('diff-stats');
        if (!output) return;

        const { lines, stats: s } = diff;
        stats.innerHTML = `<span class="diff-stat diff-stat--added">+${s.added}</span>
            <span class="diff-stat diff-stat--removed">-${s.removed}</span>
            <span class="diff-stat diff-stat--unchanged">=${s.unchanged}</span>`;

        output.innerHTML = lines.map(l => {
            const prefix = l.type === 'added' ? '+' : l.type === 'removed' ? '-' : ' ';
            const escaped = this.escapeHtml(l.line);
            return `<div class="diff-line diff-line--${l.type}"><span class="diff-line__prefix">${prefix}</span><span class="diff-line__content">${escaped}</span></div>`;
        }).join('');

        Toast.success(`对比完成：+${s.added} -${s.removed} =${s.unchanged}`);
    },

    escapeHtml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    },

    swap() {
        const left = document.getElementById('diff-left');
        const right = document.getElementById('diff-right');
        if (left && right) { [left.value, right.value] = [right.value, left.value]; }
        Toast.info('已交换');
    },

    clear() {
        ['diff-left', 'diff-right'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
        const output = document.getElementById('diff-output');
        const stats = document.getElementById('diff-stats');
        if (output) output.innerHTML = '<div class="diff-empty">输入文本后点击"对比"按钮</div>';
        if (stats) stats.innerHTML = '';
    }
};

window.DiffTool = DiffTool;
export default DiffTool;
