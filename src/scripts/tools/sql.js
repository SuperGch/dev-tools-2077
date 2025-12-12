/**
 * DevTools 2077 - SQL 格式化器
 *
 * 功能：SQL语句美化、压缩、关键字大小写转换
 */

import { renderIcon, copyToClipboard } from '../utils/helpers.js';
import Toast from '../components/toast.js';
import AppState from '../core/state.js';

const SQLTool = {
    id: 'sql',
    title: 'SQL格式化',
    icon: 'circle-stack',
    category: 'format',
    description: 'SQL语句美化和格式化',
    customRender: true,

    keywords: [
        'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN',
        'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL', 'CROSS', 'ON',
        'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
        'CREATE', 'TABLE', 'INDEX', 'VIEW', 'DATABASE', 'DROP', 'ALTER', 'ADD',
        'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'CONSTRAINT', 'UNIQUE',
        'ORDER', 'BY', 'GROUP', 'HAVING', 'LIMIT', 'OFFSET', 'ASC', 'DESC',
        'UNION', 'ALL', 'DISTINCT', 'AS', 'NULL', 'IS', 'CASE', 'WHEN', 'THEN',
        'ELSE', 'END', 'EXISTS', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE'
    ],

    options: { keywordCase: 'upper', indentSize: 4 },

    render() {
        return `
            <div class="tool-container">
                <div class="workspace__header">
                    <h2 class="workspace__title">
                        <span class="workspace__icon">${renderIcon('circleStack', 24)}</span>
                        SQL 格式化器
                    </h2>
                </div>
                <div class="tool-sql">
                    <div class="tool-sql__config">
                        <div class="sql-config__options">
                            <div class="sql-config__field">
                                <label>关键字</label>
                                <select id="sql-case" onchange="SQLTool.options.keywordCase=this.value">
                                    <option value="upper">大写</option>
                                    <option value="lower">小写</option>
                                    <option value="preserve">保持原样</option>
                                </select>
                            </div>
                            <div class="sql-config__field">
                                <label>缩进</label>
                                <select id="sql-indent" onchange="SQLTool.options.indentSize=parseInt(this.value)">
                                    <option value="2">2 空格</option>
                                    <option value="4" selected>4 空格</option>
                                    <option value="0">Tab</option>
                                </select>
                            </div>
                        </div>
                        <div class="sql-config__actions">
                            <button class="btn btn--primary" onclick="SQLTool.format()">
                                ${renderIcon('sparkles', 16)} 美化
                            </button>
                            <button class="btn btn--secondary" onclick="SQLTool.minify()">
                                ${renderIcon('minus', 16)} 压缩
                            </button>
                        </div>
                    </div>
                    <div class="tool-sql__panels">
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">输入 SQL</span>
                                <button class="btn-icon" onclick="SQLTool.clear()" title="清空">
                                    ${renderIcon('trash', 16)}
                                </button>
                            </div>
                            <textarea id="sql-input" class="input-textarea sql-textarea"
                                placeholder="粘贴SQL语句..."></textarea>
                        </div>
                        <div class="panel">
                            <div class="panel__header">
                                <span class="panel__label">输出结果</span>
                                <button class="btn-icon" onclick="SQLTool.copy()" title="复制">
                                    ${renderIcon('clipboard', 16)}
                                </button>
                            </div>
                            <pre id="sql-output" class="sql-output"></pre>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() { console.log('[SQL] 初始化'); },
    destroy() { console.log('[SQL] 销毁'); },

    format() {
        const input = document.getElementById('sql-input')?.value.trim();
        if (!input) { Toast.warning('请输入SQL语句'); return; }

        try {
            const formatted = this.formatSQL(input);
            document.getElementById('sql-output').textContent = formatted;
            Toast.success('格式化完成');
            AppState.addHistory({ tool: 'sql', input: input.substring(0, 50), output: '格式化成功' });
        } catch (e) {
            Toast.error('格式化失败: ' + e.message);
        }
    },

    minify() {
        const input = document.getElementById('sql-input')?.value.trim();
        if (!input) { Toast.warning('请输入SQL语句'); return; }

        const minified = input.replace(/\s+/g, ' ').replace(/\s*([,;()])\s*/g, '$1').trim();
        document.getElementById('sql-output').textContent = minified;
        Toast.success('压缩完成');
    },

    formatSQL(sql) {
        const { keywordCase, indentSize } = this.options;
        const indent = indentSize === 0 ? '\t' : ' '.repeat(indentSize);
        let result = sql.replace(/\s+/g, ' ').trim();

        // 处理关键字大小写
        if (keywordCase !== 'preserve') {
            const regex = new RegExp('\\b(' + this.keywords.join('|') + ')\\b', 'gi');
            result = result.replace(regex, m => keywordCase === 'upper' ? m.toUpperCase() : m.toLowerCase());
        }

        // 主要子句换行
        const mainClauses = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY',
            'HAVING', 'LIMIT', 'UNION', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
            'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'OUTER JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN', 'ON'];

        mainClauses.forEach(clause => {
            const upper = clause.toUpperCase();
            const lower = clause.toLowerCase();
            const pattern = new RegExp(`\\s+(${upper}|${lower})\\s+`, 'g');
            const replacement = clause.includes('JOIN') || clause === 'ON' ?
                `\n${indent}${keywordCase === 'lower' ? lower : upper} ` :
                `\n${keywordCase === 'lower' ? lower : upper} `;
            result = result.replace(pattern, replacement);
        });

        // 逗号后换行并缩进（SELECT字段）
        result = result.replace(/,\s*/g, ',\n' + indent + indent);

        // 括号格式化
        result = result.replace(/\(\s*/g, '(\n' + indent + indent);
        result = result.replace(/\s*\)/g, '\n' + indent + ')');

        // 清理多余空行
        result = result.replace(/\n{3,}/g, '\n\n').trim();

        return result;
    },

    clear() {
        document.getElementById('sql-input').value = '';
        document.getElementById('sql-output').textContent = '';
    },

    async copy() {
        const output = document.getElementById('sql-output')?.textContent;
        if (!output) { Toast.warning('没有可复制的内容'); return; }
        const ok = await copyToClipboard(output);
        Toast[ok ? 'success' : 'error'](ok ? '已复制' : '复制失败');
    }
};

window.SQLTool = SQLTool;
export default SQLTool;
