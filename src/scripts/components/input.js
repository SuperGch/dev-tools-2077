/**
 * DevTools 2077 - Input组件
 *
 * 输入框组件（Input/Textarea）
 */

/**
 * 创建Textarea组件
 * @param {Object} props - 组件属性
 * @param {string} props.id - 输入框ID
 * @param {string} [props.placeholder=''] - 占位符文本
 * @param {string} [props.value=''] - 初始值
 * @param {number} [props.rows=5] - 行数
 * @param {boolean} [props.readonly=false] - 是否只读
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @param {string} [props.className=''] - 额外的CSS类名
 * @param {string} [props.onInput] - 输入事件处理函数名
 * @returns {string} HTML字符串
 */
const Textarea = function(props) {
    const {
        id,
        placeholder = '',
        value = '',
        rows = 5,
        readonly = false,
        disabled = false,
        className = '',
        onInput = ''
    } = props;

    const classes = ['ui-input', className].filter(Boolean).join(' ');

    const attributes = [
        `id="${id}"`,
        `class="${classes}"`,
        `placeholder="${placeholder}"`,
        `rows="${rows}"`,
        readonly ? 'readonly' : '',
        disabled ? 'disabled' : '',
        onInput ? `oninput="${onInput}"` : ''
    ].filter(Boolean).join(' ');

    return `<textarea ${attributes}>${value}</textarea>`;
};

/**
 * 创建单行Input组件
 * @param {Object} props - 组件属性
 * @param {string} props.id - 输入框ID
 * @param {string} [props.type='text'] - 输入类型
 * @param {string} [props.placeholder=''] - 占位符文本
 * @param {string} [props.value=''] - 初始值
 * @param {boolean} [props.readonly=false] - 是否只读
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @param {string} [props.className=''] - 额外的CSS类名
 * @param {string} [props.onInput] - 输入事件处理函数名
 * @returns {string} HTML字符串
 */
const Input = function(props) {
    const {
        id,
        type = 'text',
        placeholder = '',
        value = '',
        readonly = false,
        disabled = false,
        className = '',
        onInput = ''
    } = props;

    const classes = ['ui-input', 'ui-input--single', className].filter(Boolean).join(' ');

    const attributes = [
        `id="${id}"`,
        `type="${type}"`,
        `class="${classes}"`,
        `placeholder="${placeholder}"`,
        `value="${value}"`,
        readonly ? 'readonly' : '',
        disabled ? 'disabled' : '',
        onInput ? `oninput="${onInput}"` : ''
    ].filter(Boolean).join(' ');

    return `<input ${attributes} />`;
};

/**
 * 创建带标签的输入框
 * @param {Object} props - 组件属性
 * @param {string} props.label - 标签文本
 * @param {string} props.id - 输入框ID
 * @param {Object} props.inputProps - 传递给Input/Textarea的属性
 * @param {boolean} [props.multiline=false] - 是否使用多行文本框
 * @param {boolean} [props.required=false] - 是否必填
 * @returns {string} HTML字符串
 */
const LabeledInput = function(props) {
    const {
        label,
        id,
        inputProps = {},
        multiline = false,
        required = false
    } = props;

    const inputHtml = multiline
        ? Textarea({ id, ...inputProps })
        : Input({ id, ...inputProps });

    return `
        <div class="ui-field">
            <label for="${id}" class="ui-field__label">
                ${label}
                ${required ? '<span class="ui-field__required">*</span>' : ''}
            </label>
            ${inputHtml}
        </div>
    `;
};

/**
 * 创建Select下拉框
 * @param {Object} props - 组件属性
 * @param {string} props.id - 下拉框ID
 * @param {Array<Object>} props.options - 选项数组 [{ value, label }]
 * @param {string} [props.value=''] - 选中值
 * @param {string} [props.onChange] - 变化事件处理函数名
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @param {string} [props.className=''] - 额外的CSS类名
 * @returns {string} HTML字符串
 */
const Select = function(props) {
    const {
        id,
        options = [],
        value = '',
        onChange = '',
        disabled = false,
        className = ''
    } = props;

    const classes = ['ui-select', className].filter(Boolean).join(' ');

    const attributes = [
        `id="${id}"`,
        `class="${classes}"`,
        onChange ? `onchange="${onChange}"` : '',
        disabled ? 'disabled' : ''
    ].filter(Boolean).join(' ');

    const optionsHtml = options.map(opt => {
        const selected = opt.value === value ? 'selected' : '';
        return `<option value="${opt.value}" ${selected}>${opt.label}</option>`;
    }).join('');

    return `
        <select ${attributes}>
            ${optionsHtml}
        </select>
    `;
};

/**
 * 创建Checkbox复选框
 * @param {Object} props - 组件属性
 * @param {string} props.id - 复选框ID
 * @param {string} props.label - 标签文本
 * @param {boolean} [props.checked=false] - 是否选中
 * @param {string} [props.onChange] - 变化事件处理函数名
 * @param {boolean} [props.disabled=false] - 是否禁用
 * @returns {string} HTML字符串
 */
const Checkbox = function(props) {
    const {
        id,
        label,
        checked = false,
        onChange = '',
        disabled = false
    } = props;

    const attributes = [
        `id="${id}"`,
        `type="checkbox"`,
        `class="ui-checkbox"`,
        checked ? 'checked' : '',
        onChange ? `onchange="${onChange}"` : '',
        disabled ? 'disabled' : ''
    ].filter(Boolean).join(' ');

    return `
        <label class="ui-checkbox-label">
            <input ${attributes} />
            <span>${label}</span>
        </label>
    `;
};

export { Textarea, Input, LabeledInput, Select, Checkbox };
export default Textarea;
