/**
 * DevTools 2077 - Button组件
 *
 * 统一的按钮组件，支持多种样式变体
 */

/**
 * 创建按钮组件
 * @param {Object} props - 组件属性
 * @param {string} props.label - 按钮文本
 * @param {string} [props.onClick] - 点击事件处理函数名（字符串）
 * @param {string} [props.variant='primary'] - 按钮样式: primary | secondary | danger | ghost
 * @param {string} [props.icon] - 图标（Emoji或Icon类名）
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @param {string} [props.size='normal'] - 尺寸: small | normal | large
 * @param {string} [props.className=''] - 额外的CSS类名
 * @returns {string} HTML字符串
 */
const Button = function(props) {
    const {
        label,
        onClick = '',
        variant = 'primary',
        icon = null,
        disabled = false,
        size = 'normal',
        className = ''
    } = props;

    const classes = [
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        className
    ].filter(Boolean).join(' ');

    const attributes = [
        `class="${classes}"`,
        onClick ? `onclick="${onClick}"` : '',
        disabled ? 'disabled' : ''
    ].filter(Boolean).join(' ');

    return `
        <button ${attributes}>
            ${icon ? `<span class="btn__icon">${icon}</span>` : ''}
            <span class="btn__label">${label}</span>
        </button>
    `;
};

/**
 * 创建图标按钮（仅图标，无文本）
 * @param {Object} props - 组件属性
 * @param {string} props.icon - 图标
 * @param {string} [props.onClick] - 点击事件
 * @param {string} [props.title] - 提示文本
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @returns {string} HTML字符串
 */
const IconButton = function(props) {
    const {
        icon,
        onClick = '',
        title = '',
        disabled = false,
        className = ''
    } = props;

    const classes = ['btn-icon', className].filter(Boolean).join(' ');

    const attributes = [
        `class="${classes}"`,
        onClick ? `onclick="${onClick}"` : '',
        title ? `title="${title}"` : '',
        disabled ? 'disabled' : ''
    ].filter(Boolean).join(' ');

    return `<button ${attributes}>${icon}</button>`;
};

/**
 * 创建按钮组
 * @param {Object} props - 组件属性
 * @param {Array<Object>} props.buttons - 按钮配置数组
 * @param {string} [props.layout='horizontal'] - 布局: horizontal | vertical
 * @returns {string} HTML字符串
 */
const ButtonGroup = function(props) {
    const {
        buttons = [],
        layout = 'horizontal'
    } = props;

    const buttonsHtml = buttons.map(btnProps => Button(btnProps)).join('');

    return `
        <div class="btn-group btn-group--${layout}">
            ${buttonsHtml}
        </div>
    `;
};

export { Button, IconButton, ButtonGroup };
export default Button;
