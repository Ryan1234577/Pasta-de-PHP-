"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemePatchGenerator = void 0;
const PatchGenerator_base_1 = require("./PatchGenerator.base");
class ThemePatchGenerator extends PatchGenerator_base_1.WithoutImagesPatchGenerator {
    /**
     * 混合模式使用 css variable
     *
     * @static
     * @memberof ThemePatchGenerator
     */
    static cssMixBlendMode = '--background-css-mix-blend-mode';
    getStyle() {
        return (0, PatchGenerator_base_1.css) `
            // 浅色主题（默认）
            body {
                // 不使用混合模式
                ${ThemePatchGenerator.cssMixBlendMode}: unset;
            }

            // 深色主题 (覆盖)，避免使用 :root
            body:has(> .monaco-workbench.vs-dark) {
                // 使用混合模式
                ${ThemePatchGenerator.cssMixBlendMode}: screen;
            }
        `;
    }
}
exports.ThemePatchGenerator = ThemePatchGenerator;
//# sourceMappingURL=PatchGenerator.theme.js.map