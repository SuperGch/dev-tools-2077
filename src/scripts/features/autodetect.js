/**
 * DevTools 2077 - 自动识别功能
 *
 * 智能检测输入内容的类型，并建议合适的工具
 */

const AutoDetect = {
    /**
     * 检测内容类型
     * @param {string} input - 输入内容
     * @returns {Object} { type: string, confidence: number, suggest: string, description: string }
     */
    detect(input) {
        if (!input || input.trim() === '') {
            return {
                type: 'empty',
                confidence: 1.0,
                suggest: null,
                description: '空内容'
            };
        }

        const text = input.trim();

        // 按优先级检测各种类型
        const detectors = [
            this.detectJSON,
            this.detectBase64,
            this.detectURLEncoded,
            this.detectTimestamp,
            this.detectHash,
            this.detectHTML,
            this.detectCSS,
            this.detectURL
        ];

        for (const detector of detectors) {
            const result = detector.call(this, text);
            if (result && result.confidence > 0.7) {
                return result;
            }
        }

        return {
            type: 'text',
            confidence: 1.0,
            suggest: null,
            description: '纯文本'
        };
    },

    /**
     * 检测JSON格式
     */
    detectJSON(text) {
        if ((text.startsWith('{') && text.endsWith('}')) ||
            (text.startsWith('[') && text.endsWith(']'))) {
            try {
                JSON.parse(text);
                return {
                    type: 'json',
                    confidence: 0.95,
                    suggest: 'json_format',
                    description: 'JSON格式，建议使用JSON格式化工具'
                };
            } catch (e) {
                // 可能是格式错误的JSON
                return {
                    type: 'maybe_json',
                    confidence: 0.6,
                    suggest: 'json_format',
                    description: '可能是JSON格式（但有语法错误）'
                };
            }
        }
        return null;
    },

    /**
     * 检测Base64编码
     */
    detectBase64(text) {
        // Base64特征：只包含A-Za-z0-9+/和末尾的=，长度>20
        const base64Regex = /^[A-Za-z0-9+/]+=*$/;
        if (text.length > 20 && base64Regex.test(text)) {
            // 检查长度是否为4的倍数（Base64特征）
            const isValidLength = text.length % 4 === 0 || text.endsWith('=');
            if (isValidLength) {
                return {
                    type: 'base64',
                    confidence: 0.85,
                    suggest: 'base64_decode',
                    description: 'Base64编码，建议使用Base64解码工具'
                };
            }
        }
        return null;
    },

    /**
     * 检测URL编码
     */
    detectURLEncoded(text) {
        // URL编码特征：包含%xx格式
        const urlEncodedRegex = /%[0-9A-Fa-f]{2}/;
        if (urlEncodedRegex.test(text)) {
            const encodedCount = (text.match(/%[0-9A-Fa-f]{2}/g) || []).length;
            const confidence = Math.min(0.9, 0.5 + (encodedCount / text.length) * 2);

            return {
                type: 'url_encoded',
                confidence,
                suggest: 'url_decode',
                description: 'URL编码，建议使用URL解码工具'
            };
        }
        return null;
    },

    /**
     * 检测时间戳
     */
    detectTimestamp(text) {
        // 10位秒级时间戳
        if (/^\d{10}$/.test(text)) {
            const timestamp = parseInt(text);
            const year = new Date(timestamp * 1000).getFullYear();
            // 合理的时间范围：1970-2100
            if (year >= 1970 && year <= 2100) {
                return {
                    type: 'timestamp_seconds',
                    confidence: 0.9,
                    suggest: 'timestamp_to_date',
                    description: '秒级时间戳，建议使用时间戳转换工具'
                };
            }
        }

        // 13位毫秒级时间戳
        if (/^\d{13}$/.test(text)) {
            const timestamp = parseInt(text);
            const year = new Date(timestamp).getFullYear();
            if (year >= 1970 && year <= 2100) {
                return {
                    type: 'timestamp_milliseconds',
                    confidence: 0.9,
                    suggest: 'timestamp_to_date',
                    description: '毫秒级时间戳，建议使用时间戳转换工具'
                };
            }
        }

        return null;
    },

    /**
     * 检测哈希值
     */
    detectHash(text) {
        // MD5: 32位十六进制
        if (/^[a-fA-F0-9]{32}$/.test(text)) {
            return {
                type: 'md5_hash',
                confidence: 0.85,
                suggest: null,
                description: 'MD5哈希值（32位）'
            };
        }

        // SHA-256: 64位十六进制
        if (/^[a-fA-F0-9]{64}$/.test(text)) {
            return {
                type: 'sha256_hash',
                confidence: 0.85,
                suggest: null,
                description: 'SHA-256哈希值（64位）'
            };
        }

        // SHA-512: 128位十六进制
        if (/^[a-fA-F0-9]{128}$/.test(text)) {
            return {
                type: 'sha512_hash',
                confidence: 0.85,
                suggest: null,
                description: 'SHA-512哈希值（128位）'
            };
        }

        return null;
    },

    /**
     * 检测HTML代码
     */
    detectHTML(text) {
        // HTML特征：包含<标签>
        const htmlTagRegex = /<\/?[a-z][\s\S]*>/i;
        if (htmlTagRegex.test(text)) {
            const tagCount = (text.match(/<\/?[a-z][\s\S]*>/gi) || []).length;
            const confidence = Math.min(0.9, 0.6 + (tagCount / 10));

            return {
                type: 'html',
                confidence,
                suggest: 'beautify_html',
                description: 'HTML代码，建议使用HTML美化工具'
            };
        }
        return null;
    },

    /**
     * 检测CSS代码
     */
    detectCSS(text) {
        // CSS特征：包含选择器 { 属性: 值; }
        const cssRegex = /[.#a-z][\s\S]*\{[\s\S]*:[^;]+;/i;
        if (cssRegex.test(text)) {
            return {
                type: 'css',
                confidence: 0.8,
                suggest: 'beautify_css',
                description: 'CSS代码，建议使用CSS美化工具'
            };
        }
        return null;
    },

    /**
     * 检测URL
     */
    detectURL(text) {
        try {
            new URL(text);
            return {
                type: 'url',
                confidence: 0.95,
                suggest: null,
                description: 'URL链接'
            };
        } catch (e) {
            return null;
        }
    },

    /**
     * 自动建议并切换工具
     * @param {string} input - 输入内容
     * @returns {boolean} 是否有建议
     */
    autoSuggest(input) {
        const result = this.detect(input);

        if (result.suggest && window.Sidebar) {
            console.log(`[AutoDetect] 检测到 ${result.type}，建议使用工具: ${result.suggest}`);
            // 可以选择自动切换或提示用户
            // window.Sidebar.switchTool(result.suggest);
            return true;
        }

        return false;
    }
};

export default AutoDetect;
