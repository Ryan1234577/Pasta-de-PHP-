"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports._ = void 0;
const sudo_prompt_1 = __importDefault(require("@vscode/sudo-prompt"));
const vsc_1 = require("./vsc");
var _;
(function (_) {
    /**
     * if desktop
     *
     * desktop: `desktop`
     * code-server: `server-distro`
     * See: https://code.visualstudio.com/api/references/vscode-api#env
     */
    _.isDesktop = vsc_1.vsc?.env.appHost === 'desktop';
    /**
     * 提权运行
     *
     * @export
     * @param {string} cmd
     * @param {{ name?: string }} [options={}]
     * @return {*}  {Promise<any>}
     */
    function sudoExec(cmd, options = {}) {
        return new Promise((resolve, reject) => {
            sudo_prompt_1.default.exec(cmd, options, (error, stdout, stderr) => {
                if (error) {
                    reject(error);
                }
                resolve([stdout, stderr]);
            });
        });
    }
    _.sudoExec = sudoExec;
    /**
     * wrap with IIFE
     *
     * @export
     * @param {string} source
     * @return {*}
     */
    function withIIFE(source) {
        return `;(function() { ${source} })();`;
    }
    _.withIIFE = withIIFE;
})(_ || (exports._ = _ = {}));
//# sourceMappingURL=index.js.map