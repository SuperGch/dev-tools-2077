/**
 * DevTools 2077 - 工具注册系统
 *
 * 集中管理所有工具的注册和访问
 * 提供工具元数据、执行逻辑、UI渲染的统一接口
 */

const ToolRegistry = {
    // 工具存储（Map结构，key: toolId, value: toolConfig）
    tools: new Map(),

    // 工具分类索引
    categories: new Map(),

    /**
     * 注册工具
     * @param {Object} tool - 工具配置对象
     * @param {string} tool.id - 工具唯一ID（如：'base64_encode'）
     * @param {string} tool.category - 工具分类（如：'encode', 'time', 'format'）
     * @param {string} tool.title - 工具显示名称
     * @param {string} tool.description - 工具描述
     * @param {string} tool.icon - 工具图标（Emoji或Icon类名）
     * @param {Function} tool.execute - 执行函数 (input) => { success, output?, error? }
     * @param {Function} [tool.render] - 自定义渲染函数（可选）
     * @param {Object} [tool.config] - 工具配置选项（可选）
     */
    register(tool) {
        // 参数校验（customRender工具不需要execute函数）
        if (!tool.id || !tool.title) {
            console.error('[Registry] 工具注册失败：缺少必需字段(id/title)', tool);
            return false;
        }

        // 非customRender工具必须有execute函数
        if (!tool.customRender && !tool.execute) {
            console.error('[Registry] 工具注册失败：非customRender工具必须有execute函数', tool);
            return false;
        }

        // 检查ID冲突
        if (this.tools.has(tool.id)) {
            console.warn(`[Registry] 工具ID冲突：${tool.id} 已存在，将被覆盖`);
        }

        // 存储工具配置
        this.tools.set(tool.id, {
            id: tool.id,
            category: tool.category || 'other',
            title: tool.title,
            description: tool.description || '',
            icon: tool.icon || '🔧',
            execute: tool.execute || null,
            render: tool.render || null,
            init: tool.init || null,
            destroy: tool.destroy || null,
            customRender: tool.customRender || false,
            config: tool.config || {},
            registeredAt: Date.now()
        });

        // 更新分类索引
        const category = tool.category || 'other';
        if (!this.categories.has(category)) {
            this.categories.set(category, []);
        }
        this.categories.get(category).push(tool.id);

        console.log(`[Registry] 工具注册成功: ${tool.id} (${tool.title})`);
        return true;
    },

    /**
     * 批量注册工具
     * @param {Array<Object>} tools - 工具配置数组
     */
    registerAll(tools) {
        let successCount = 0;
        tools.forEach(tool => {
            if (this.register(tool)) {
                successCount++;
            }
        });
        console.log(`[Registry] 批量注册完成: ${successCount}/${tools.length}`);
    },

    /**
     * 获取工具配置
     * @param {string} id - 工具ID
     * @returns {Object|null}
     */
    get(id) {
        const tool = this.tools.get(id);
        if (!tool) {
            console.warn(`[Registry] 工具不存在: ${id}`);
            return null;
        }
        return tool;
    },

    /**
     * 执行工具
     * @param {string} id - 工具ID
     * @param {string} input - 输入内容
     * @returns {Object} { success: boolean, output?: string, error?: string }
     */
    execute(id, input) {
        const tool = this.get(id);
        if (!tool) {
            return { success: false, error: `工具不存在: ${id}` };
        }

        try {
            const result = tool.execute(input);
            return result;
        } catch (e) {
            console.error(`[Registry] 工具执行失败 (${id}):`, e);
            return { success: false, error: e.message };
        }
    },

    /**
     * 获取分类下的所有工具
     * @param {string} category - 分类名称
     * @returns {Array<Object>}
     */
    getByCategory(category) {
        const toolIds = this.categories.get(category) || [];
        return toolIds.map(id => this.get(id)).filter(Boolean);
    },

    /**
     * 获取所有工具
     * @returns {Array<Object>}
     */
    getAll() {
        return Array.from(this.tools.values());
    },

    /**
     * 获取所有分类
     * @returns {Array<string>}
     */
    getAllCategories() {
        return Array.from(this.categories.keys());
    },

    /**
     * 检查工具是否存在
     * @param {string} id - 工具ID
     * @returns {boolean}
     */
    has(id) {
        return this.tools.has(id);
    },

    /**
     * 取消注册工具
     * @param {string} id - 工具ID
     * @returns {boolean}
     */
    unregister(id) {
        const tool = this.get(id);
        if (!tool) return false;

        // 从分类索引中移除
        const categoryTools = this.categories.get(tool.category);
        if (categoryTools) {
            const index = categoryTools.indexOf(id);
            if (index > -1) {
                categoryTools.splice(index, 1);
            }
        }

        // 从工具Map中移除
        this.tools.delete(id);
        console.log(`[Registry] 工具已取消注册: ${id}`);
        return true;
    },

    /**
     * 搜索工具
     * @param {string} keyword - 搜索关键词
     * @returns {Array<Object>}
     */
    search(keyword) {
        if (!keyword) return this.getAll();

        const lowerKeyword = keyword.toLowerCase();
        return this.getAll().filter(tool => {
            return tool.title.toLowerCase().includes(lowerKeyword) ||
                   tool.description.toLowerCase().includes(lowerKeyword) ||
                   tool.id.toLowerCase().includes(lowerKeyword);
        });
    },

    /**
     * 获取统计信息
     * @returns {Object}
     */
    getStats() {
        return {
            totalTools: this.tools.size,
            totalCategories: this.categories.size,
            categoriesBreakdown: Array.from(this.categories.entries()).map(([name, tools]) => ({
                name,
                count: tools.length
            }))
        };
    }
};

export default ToolRegistry;
