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
exports.WithoutImagesPatchGenerator = exports.AbsPatchGenerator = void 0;
exports.css = css;
const url_1 = require("url");
const fast_glob_1 = __importDefault(require("fast-glob"));
const stylis = __importStar(require("stylis"));
const vscode_1 = __importDefault(require("vscode"));
const utils_1 = require("../../utils");
/**
images 支持以下格式：

------ 网络图片 ------
https://...
------ data URL ------
data:image/*;base64,<base64-data>

------ 本地目录、图片 ------
file:///path/to/local/file
/home/xie/downloads/images
C:/Users/xie/downloads/images
D:\\downloads\\images
*/
/**
 * 用于触发开发工具 css in js 语言支持
 *
 * @export
 * @param {TemplateStringsArray} template
 * @param {...any[]} args
 * @return {*}
 */
function css(template, ...args) {
    return template.reduce((prev, curr, i) => {
        let arg = args[i];
        // 注意顺序, 内嵌函数可能返回 Array
        if (typeof arg === 'function') {
            arg = arg();
        }
        if (Array.isArray(arg)) {
            arg = arg.join('');
        }
        return prev + curr + (arg ?? '');
    }, '');
}
class AbsPatchGenerator {
    config;
    /** 必须有图片 */
    imageRequired = true;
    constructor(config) {
        const images = config?.images.filter(n => n.length) || [];
        this.config = {
            ...config,
            images: images.flatMap(img => {
                // ------ online images，`https://` ------
                // ------ data URL，`data:image/png;base64,<BASE64_ENCODED_DATA>` ------
                if (['http', 'data:'].some(prefix => img.startsWith(prefix))) {
                    return [img];
                }
                // ------ local ------
                // 文件，模糊判断。`.xxx`
                if (/\.[^\\/]+$/.test(img)) {
                    return this.normalizeImageUrls([img]);
                }
                // 文件夹
                return this.normalizeImageUrls(this.getImagesFromFolders([img]));
            })
        };
    }
    /**
     * 归一化图片路径
     * 在 v1.51.1 版本之后, vscode 将工作区放入 sandbox 中运行并添加了 file 协议的访问限制, 导致使用 file 协议的背景图片无法显示
     * 将「绝对路径」、「file协议」,转换为「vscode-file协议」
     * @private
     * @param {string[]} [images=[]] 图片列表
     * @return {*}
     * @memberof AbsPatchGenerator
     */
    normalizeImageUrls(images = []) {
        return images.map(imageUrl => {
            try {
                // 非 file协议（绝对路径），先转成 file协议。
                if (!imageUrl.startsWith('file://')) {
                    imageUrl = (0, url_1.pathToFileURL)(imageUrl).href;
                }
                // file协议 转 vscode-file协议
                // file:///Users/foo/bar.png => vscode-file://vscode-app/Users/foo/bar.png
                const url = imageUrl.replace('file://', 'vscode-file://vscode-app');
                return vscode_1.default.Uri.parse(url).toString();
            }
            catch {
                return '';
            }
        });
    }
    /**
     * 获取文件夹下的所有图片
     * 支持的类型：`'svg', 'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'mp4', 'otf', 'ttf'`
     * @private
     * @param {string[]} [folders=[]]
     * @return {*}
     * @memberof AbsPatchGenerator
     */
    getImagesFromFolders(folders = []) {
        try {
            const types = ['svg', 'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'mp4', 'otf', 'ttf'];
            return fast_glob_1.default.sync(folders
                // 处理win下的分隔符，去除末尾的/
                .map(f => f.replace(/\\/g, '/').replace(/\/+$/, ''))
                .map(f => `${f}/**/*.@(${types.join('|')})`), { onlyFiles: true, absolute: true, caseSensitiveMatch: false });
        }
        catch {
            return [];
        }
    }
    /**
     * 编译 css
     *
     * @protected
     * @param {string} source
     * @return {*}
     * @memberof AbsPatchGenerator
     */
    compileCSS(source) {
        return stylis.serialize(stylis.compile(source), stylis.stringify);
    }
    getPreload() {
        const images = this.config.images.filter(n => n.length);
        // 10个以内图片，做预加载进行优化
        if (!images.length || images.length > 10) {
            return '';
        }
        return `
const images = ${JSON.stringify(images)};

const container = (() => {
    const cid = 'backgroundPreloadContainer';
    let c = document.getElementById(cid);
    if (!c) {
        c = document.createElement('div');
        c.id = cid;
        c.style.width = 0;
        c.style.height = 0;
        c.style.opacity = 0;
        c.style.overflow = 'hidden';
        document.body.appendChild(c);
    }
    return c;
})();

const div = document.createElement('div');
div.style.backgroundImage = images.map(url => 'url(' + url + ')').join(',');
container.appendChild(div);
`;
    }
    getStyle() {
        return '';
    }
    getScript() {
        return '';
    }
    create() {
        if (this.imageRequired && !this.config.images.length) {
            return '';
        }
        const style = this.compileCSS(this.getStyle());
        const script = this.getScript().trim();
        return [
            this.getPreload(),
            (() => {
                if (!style.length) {
                    return '';
                }
                return `
                const style = document.createElement("style");
                style.textContent = ${JSON.stringify(style)};
                document.head.appendChild(style);`;
            })(),
            script
        ]
            .filter(n => !!n.length)
            .map(n => utils_1._.withIIFE(n))
            .join(';');
    }
}
exports.AbsPatchGenerator = AbsPatchGenerator;
class WithoutImagesPatchGenerator extends AbsPatchGenerator {
    constructor() {
        super({ images: [] });
    }
    imageRequired = false;
}
exports.WithoutImagesPatchGenerator = WithoutImagesPatchGenerator;
//# sourceMappingURL=PatchGenerator.base.js.map