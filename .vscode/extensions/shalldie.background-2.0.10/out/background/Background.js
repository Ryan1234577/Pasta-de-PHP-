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
exports.Background = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const vscode_1 = __importStar(require("vscode"));
const constants_1 = require("../utils/constants");
const vscodePath_1 = require("../utils/vscodePath");
const vsHelp_1 = require("../utils/vsHelp");
const CssFile_1 = require("./CssFile");
const PatchFile_1 = require("./PatchFile");
const PatchGenerator_1 = require("./PatchGenerator");
/**
 * 插件逻辑类
 * Extension logic
 *
 * @export
 * @class Background
 */
class Background {
    // #region fields 字段
    /**
     * 老版本css文件操作对象
     *
     * @memberof Background
     */
    cssFile = new CssFile_1.CssFile(vscodePath_1.vscodePath.cssPath); // 没必要继承，组合就行
    jsFile = new PatchFile_1.JsPatchFile(vscodePath_1.vscodePath.jsPath);
    /**
     * Current config
     * 当前用户配置
     *
     * @private
     * @type {TConfigType}
     * @memberof Background
     */
    get config() {
        return vscode_1.default.workspace.getConfiguration('background');
    }
    /**
     * 需要释放的资源
     *
     * @private
     * @type {Disposable[]}
     * @memberof Background
     */
    disposables = [];
    // #endregion
    // #region private methods 私有方法
    /**
     * 检测是否初次加载
     *
     * @private
     * @returns {boolean} 是否初次加载
     * @memberof Background
     */
    async checkFirstload() {
        const firstLoad = !fs_1.default.existsSync(constants_1.TOUCH_JSFILE_PATH);
        if (firstLoad) {
            // 标识插件已启动过
            await fs_1.default.promises.writeFile(constants_1.TOUCH_JSFILE_PATH, vscodePath_1.vscodePath.jsPath, constants_1.ENCODING);
            return true;
        }
        return false;
    }
    async showWelcome() {
        // 欢迎页
        const docDir = path_1.default.join(__dirname, '../../docs');
        const docName = /^zh/.test(vscode_1.default.env.language) ? 'welcome.zh-CN.md' : 'welcome.md';
        // welcome 内容
        let content = await fs_1.default.promises.readFile(path_1.default.join(docDir, docName), constants_1.ENCODING);
        // 替换图片内联为base64
        content = content.replace(/\.\.\/images[^\")]+/g, (relativePath) => {
            const imgPath = path_1.default.join(vscodePath_1.vscodePath.extRoot, 'images', relativePath);
            return (`data:image/${path_1.default.extname(imgPath).slice(1) || 'png'};base64,` +
                Buffer.from(fs_1.default.readFileSync(imgPath)).toString('base64'));
        });
        // 替换变量
        const paramsMap = {
            VERSION: constants_1.VERSION
        };
        for (const [key, value] of Object.entries(paramsMap)) {
            content = content.replaceAll('${' + key + '}', value);
        }
        vsHelp_1.vsHelp.showMarkdown(content, 'welcome');
    }
    /**
     * 移除旧版本css文件中的patch
     *
     * @private
     * @return {*}
     * @memberof Background
     */
    async removeLegacyCssPatch() {
        try {
            const hasInstalled = await this.cssFile.hasInstalled();
            if (!hasInstalled) {
                return;
            }
            await this.cssFile.uninstall();
        }
        catch (ex) { }
    }
    /**
     * 配置改变，confirm 并提示应用&重启
     *
     * @private
     * @return {*}
     * @memberof Background
     */
    async onConfigChange() {
        const hasInstalled = await this.hasInstalled();
        const enabled = this.config.enabled;
        // 禁用
        if (!enabled) {
            if (hasInstalled) {
                // await this.uninstall();
                vsHelp_1.vsHelp.reload({
                    message: vscode_1.l10n.t('Background will be disabled.'),
                    btnReload: vscode_1.l10n.t('Disable and Reload'),
                    beforeReload: () => this.uninstall()
                });
            }
            return;
        }
        // 更新，需要二次确认
        vsHelp_1.vsHelp.reload({
            message: vscode_1.l10n.t('Configuration has been changed, click to apply.'),
            btnReload: vscode_1.l10n.t('Apply and Reload'),
            beforeReload: () => this.applyPatch()
        });
    }
    async applyPatch() {
        // 禁用时候，不处理
        if (!this.config.enabled) {
            return;
        }
        const scriptContent = PatchGenerator_1.PatchGenerator.create(this.config);
        return this.jsFile.applyPatches(scriptContent);
    }
    previewPatch() {
        const scriptContent = PatchGenerator_1.PatchGenerator.create(this.config);
        vsHelp_1.vsHelp.showMarkdown('```ts\n' + scriptContent + '\n```', 'preview-patch');
    }
    // #endregion
    // #region public methods
    /**
     * 初始化
     *
     * @return {*}  {Promise<any>}
     * @memberof Background
     */
    async setup() {
        await this.removeLegacyCssPatch(); // 移除「v1旧版本」patch
        await this.checkFirstload(); // 是否初次加载插件
        const patchType = await this.jsFile.getPatchType(); // 「js文件」目前状态
        // 如果「开启」状态，文件不是「latest」，则进行「提示更新」
        // 此时一般为 「background更新」、「vscode更新」
        const needApply = [PatchFile_1.EFilePatchType.Legacy, PatchFile_1.EFilePatchType.None].includes(patchType);
        if (this.config.enabled && needApply) {
            // 提示
            vscode_1.default.window
                .showInformationMessage(vscode_1.l10n.t('Background@{version} is ready! Apply to take effect.', { version: constants_1.VERSION }), {
                title: vscode_1.l10n.t('Apply and Reload'),
                action: async () => {
                    await this.applyPatch();
                    await vsHelp_1.vsHelp.reload();
                }
            }, {
                title: vscode_1.l10n.t('More'),
                action: () => this.showWelcome()
            })
                .then(confirm => {
                confirm?.action();
            });
        }
        // if ([EFilePatchType.Legacy, EFilePatchType.None].includes(patchType)) {
        //     // 提示： 欢迎使用 background@version! 「应用并重载」、「更多」
        //     if (await this.applyPatch()) {
        //         vsHelp.reload({
        //             message: l10n.t('Background has been changed! Please reload.')
        //         });
        //     }
        // }
        // 监听文件改变
        this.disposables.push(vscode_1.default.workspace.onDidChangeConfiguration(async (ex) => {
            const hasChanged = ex.affectsConfiguration(constants_1.EXTENSION_NAME);
            if (!hasChanged) {
                return;
            }
            this.onConfigChange();
        }));
    }
    /**
     * 是否已安装
     *
     * @return {*}
     * @memberof Background
     */
    hasInstalled() {
        return this.jsFile.hasPatched();
    }
    /**
     * 卸载
     *
     * @return {*}  {Promise<boolean>} 是否成功卸载
     * @memberof Background
     */
    async uninstall() {
        await this.removeLegacyCssPatch();
        return this.jsFile.restore();
    }
    /**
     * 释放资源
     *
     * @memberof Background
     */
    dispose() {
        this.disposables.forEach(n => n.dispose());
    }
}
exports.Background = Background;
//# sourceMappingURL=Background.js.map