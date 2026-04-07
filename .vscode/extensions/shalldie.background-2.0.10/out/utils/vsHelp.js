"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.vsHelp = void 0;
const fs_1 = __importDefault(require("fs"));
const os_1 = require("os");
const path_1 = __importDefault(require("path"));
const vscode_1 = __importStar(require("vscode"));
const constants_1 = require("./constants");
class ReloadOptions {
    /** reload 提示内容 */
    message = '';
    /** reload 按钮文案 */
    btnReload = vscode_1.l10n.t('Reload vscode');
    /** reload 前置动作 */
    beforeReload;
}
exports.vsHelp = {
    /**
     * 重新加载 vscode
     *
     * @param {Partial<ReloadOptions>} [options={}] 定义重新加载的相关配置
     * @return {*}  {Promise<void>}
     */
    async reload(options = {}) {
        // 填充默认值
        options = {
            ...new ReloadOptions(),
            ...options
        };
        // 如果需要确认
        if (options.message) {
            const goon = await vscode_1.default.window.showInformationMessage(options.message, { title: options.btnReload });
            // 关闭了 提示框
            if (!goon) {
                return Promise.resolve();
            }
            // 关闭前置动作
            await options.beforeReload?.();
        }
        return vscode_1.default.commands.executeCommand('workbench.action.reloadWindow');
    },
    async showMarkdown(content, key = 'temp') {
        const targetPath = path_1.default.join((0, os_1.tmpdir)(), `${key}-background.md`);
        await fs_1.default.promises.writeFile(targetPath, content, constants_1.ENCODING);
        vscode_1.default.commands.executeCommand('markdown.showPreviewToSide', vscode_1.Uri.file(targetPath));
    }
};
//# sourceMappingURL=vsHelp.js.map