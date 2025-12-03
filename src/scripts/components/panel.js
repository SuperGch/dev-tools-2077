/**
 * DevTools 2077 - Panel组件
 *
 * 面板容器组件，用于内容分组和布局
 */

/**
 * 创建Panel组件
 * @param {Object} props - 组件属性
 * @param {string} [props.title] - 面板标题
 * @param {string} props.children - 子内容HTML
 * @param {string} [props.variant='default'] - 面板样式: default | elevated | bordered
 * @param {string} [props.className=''] - 额外的CSS类名
 * @param {string} [props.headerActions] - 标题栏右侧操作按钮HTML
 * @returns {string} HTML字符串
 */
const Panel = function(props) {
    const {
        title = '',
        children,
        variant = 'default',
        className = '',
        headerActions = ''
    } = props;

    const classes = [
        'ui-panel',
        `ui-panel--${variant}`,
        className
    ].filter(Boolean).join(' ');

    return `
        <div class="${classes}">
            ${title || headerActions ? `
                <div class="ui-panel__header">
                    ${title ? `<h3 class="ui-panel__title">${title}</h3>` : ''}
                    ${headerActions ? `<div class="ui-panel__actions">${headerActions}</div>` : ''}
                </div>
            ` : ''}
            <div class="ui-panel__content">
                ${children}
            </div>
        </div>
    `;
};

/**
 * 创建可折叠Panel
 * @param {Object} props - 组件属性
 * @param {string} props.title - 面板标题
 * @param {string} props.children - 子内容HTML
 * @param {boolean} [props.collapsed=false] - 是否默认折叠
 * @param {string} [props.id] - 面板ID（用于折叠状态管理）
 * @param {string} [props.className=''] - 额外的CSS类名
 * @returns {string} HTML字符串
 */
const CollapsiblePanel = function(props) {
    const {
        title,
        children,
        collapsed = false,
        id = '',
        className = ''
    } = props;

    const collapsedClass = collapsed ? 'collapsed' : '';
    const classes = [
        'ui-panel',
        'ui-panel--collapsible',
        collapsedClass,
        className
    ].filter(Boolean).join(' ');

    const panelId = id || `panel-${Math.random().toString(36).substr(2, 9)}`;

    return `
        <div class="${classes}" data-panel-id="${panelId}">
            <div class="ui-panel__header" onclick="togglePanel('${panelId}')">
                <h3 class="ui-panel__title">${title}</h3>
                <span class="ui-panel__arrow">${collapsed ? '▸' : '▾'}</span>
            </div>
            <div class="ui-panel__content">
                ${children}
            </div>
        </div>
    `;
};

/**
 * 创建卡片组件（Panel的变体）
 * @param {Object} props - 组件属性
 * @param {string} [props.title] - 卡片标题
 * @param {string} [props.subtitle] - 卡片副标题
 * @param {string} props.children - 子内容HTML
 * @param {string} [props.footer] - 底部内容HTML
 * @param {string} [props.className=''] - 额外的CSS类名
 * @returns {string} HTML字符串
 */
const Card = function(props) {
    const {
        title = '',
        subtitle = '',
        children,
        footer = '',
        className = ''
    } = props;

    const classes = ['ui-card', className].filter(Boolean).join(' ');

    return `
        <div class="${classes}">
            ${title || subtitle ? `
                <div class="ui-card__header">
                    ${title ? `<h3 class="ui-card__title">${title}</h3>` : ''}
                    ${subtitle ? `<p class="ui-card__subtitle">${subtitle}</p>` : ''}
                </div>
            ` : ''}
            <div class="ui-card__body">
                ${children}
            </div>
            ${footer ? `
                <div class="ui-card__footer">
                    ${footer}
                </div>
            ` : ''}
        </div>
    `;
};

/**
 * 创建空状态Panel
 * @param {Object} props - 组件属性
 * @param {string} [props.icon='📭'] - 空状态图标
 * @param {string} [props.message='暂无数据'] - 空状态消息
 * @param {string} [props.action] - 操作按钮HTML
 * @returns {string} HTML字符串
 */
const EmptyState = function(props) {
    const {
        icon = '📭',
        message = '暂无数据',
        action = ''
    } = props;

    return `
        <div class="ui-empty-state">
            <div class="ui-empty-state__icon">${icon}</div>
            <p class="ui-empty-state__message">${message}</p>
            ${action ? `<div class="ui-empty-state__action">${action}</div>` : ''}
        </div>
    `;
};

/**
 * 创建分隔符
 * @param {Object} props - 组件属性
 * @param {string} [props.type='horizontal'] - 分隔符类型: horizontal | vertical
 * @param {string} [props.text] - 分隔符文本
 * @returns {string} HTML字符串
 */
const Divider = function(props) {
    const {
        type = 'horizontal',
        text = ''
    } = props;

    if (text) {
        return `
            <div class="ui-divider ui-divider--${type} ui-divider--with-text">
                <span class="ui-divider__text">${text}</span>
            </div>
        `;
    }

    return `<div class="ui-divider ui-divider--${type}"></div>`;
};

/**
 * 切换Panel折叠状态（全局函数）
 * @param {string} panelId - 面板ID
 */
window.togglePanel = function(panelId) {
    const panel = document.querySelector(`[data-panel-id="${panelId}"]`);
    if (!panel) return;

    const isCollapsed = panel.classList.toggle('collapsed');
    const arrow = panel.querySelector('.ui-panel__arrow');
    if (arrow) {
        arrow.textContent = isCollapsed ? '▸' : '▾';
    }
};

export { Panel, CollapsiblePanel, Card, EmptyState, Divider };
export default Panel;
