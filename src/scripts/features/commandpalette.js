/**
 * DevTools 2077 - 命令面板
 *
 * 功能：Cmd/Ctrl+K 快速搜索和切换工具
 * 特性：模糊搜索、键盘导航、快速执行
 */

import { renderIcon } from '../utils/helpers.js';
import ToolRegistry from '../core/registry.js';
import Sidebar from '../core/sidebar.js';

const CommandPalette = {
    isOpen: false,
    selectedIndex: 0,
    filteredTools: [],
    container: null,

    init() {
        console.log('[CommandPalette] 初始化');
        this.createContainer();
        this.bindShortcut();
    },

    createContainer() {
        const div = document.createElement('div');
        div.id = 'command-palette';
        div.className = 'command-palette';
        div.innerHTML = `
            <div class="command-palette__backdrop" onclick="CommandPalette.close()"></div>
            <div class="command-palette__dialog">
                <div class="command-palette__header">
                    <span class="command-palette__icon">${renderIcon('magnifyingGlass', 20)}</span>
                    <input type="text" id="command-palette-input" class="command-palette__input"
                        placeholder="搜索工具..." autocomplete="off"
                        oninput="CommandPalette.onSearch(this.value)"
                        onkeydown="CommandPalette.onKeydown(event)">
                    <kbd class="command-palette__kbd">ESC</kbd>
                </div>
                <div class="command-palette__list" id="command-palette-list"></div>
                <div class="command-palette__footer">
                    <span><kbd>↑↓</kbd> 选择</span>
                    <span><kbd>Enter</kbd> 确认</span>
                    <span><kbd>Esc</kbd> 关闭</span>
                </div>
            </div>
        `;
        document.body.appendChild(div);
        this.container = div;
    },

    bindShortcut() {
        document.addEventListener('keydown', e => {
            // Cmd/Ctrl + K
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                this.toggle();
            }
            // Escape 关闭
            if (e.key === 'Escape' && this.isOpen) {
                e.preventDefault();
                this.close();
            }
        });
    },

    toggle() {
        this.isOpen ? this.close() : this.open();
    },

    open() {
        this.isOpen = true;
        this.selectedIndex = 0;
        this.container.classList.add('is-open');
        const input = document.getElementById('command-palette-input');
        input.value = '';
        input.focus();
        this.renderTools(ToolRegistry.getAll());
    },

    close() {
        this.isOpen = false;
        this.container.classList.remove('is-open');
    },

    onSearch(query) {
        const tools = ToolRegistry.getAll();
        if (!query.trim()) {
            this.renderTools(tools);
            return;
        }
        const q = query.toLowerCase();
        const filtered = tools.filter(t =>
            t.title.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q)
        );
        this.selectedIndex = 0;
        this.renderTools(filtered);
    },

    renderTools(tools) {
        this.filteredTools = tools;
        const list = document.getElementById('command-palette-list');
        if (!list) return;

        if (tools.length === 0) {
            list.innerHTML = '<div class="command-palette__empty">没有找到匹配的工具</div>';
            return;
        }

        list.innerHTML = tools.map((tool, i) => `
            <div class="command-palette__item ${i === this.selectedIndex ? 'is-selected' : ''}"
                 data-index="${i}" onclick="CommandPalette.select(${i})">
                <span class="command-palette__item-icon">${renderIcon(tool.icon || 'cube', 18)}</span>
                <div class="command-palette__item-content">
                    <span class="command-palette__item-title">${tool.title}</span>
                    <span class="command-palette__item-desc">${tool.description || ''}</span>
                </div>
                <span class="command-palette__item-category">${tool.category || ''}</span>
            </div>
        `).join('');
    },

    onKeydown(e) {
        const len = this.filteredTools.length;
        if (len === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.selectedIndex = (this.selectedIndex + 1) % len;
                this.updateSelection();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.selectedIndex = (this.selectedIndex - 1 + len) % len;
                this.updateSelection();
                break;
            case 'Enter':
                e.preventDefault();
                this.select(this.selectedIndex);
                break;
        }
    },

    updateSelection() {
        const items = document.querySelectorAll('.command-palette__item');
        items.forEach((item, i) => {
            item.classList.toggle('is-selected', i === this.selectedIndex);
            if (i === this.selectedIndex) {
                item.scrollIntoView({ block: 'nearest' });
            }
        });
    },

    select(index) {
        const tool = this.filteredTools[index];
        if (!tool) return;
        this.close();
        Sidebar.switchTool(tool.id);
    }
};

window.CommandPalette = CommandPalette;
export default CommandPalette;
