"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuxiliarybarPatchGenerator = exports.AuxiliarybarPatchGeneratorConfig = void 0;
const PatchGenerator_base_1 = require("./PatchGenerator.base");
const PatchGenerator_fullscreen_1 = require("./PatchGenerator.fullscreen");
const PatchGenerator_theme_1 = require("./PatchGenerator.theme");
class AuxiliarybarPatchGeneratorConfig extends PatchGenerator_fullscreen_1.FullscreenPatchGeneratorConfig {
}
exports.AuxiliarybarPatchGeneratorConfig = AuxiliarybarPatchGeneratorConfig;
class AuxiliarybarPatchGenerator extends PatchGenerator_fullscreen_1.FullscreenPatchGenerator {
    cssvariable = '--background-auxiliarybar-img';
    getStyle() {
        const { size, position, opacity } = this.curConfig;
        return (0, PatchGenerator_base_1.css) `
            .split-view-view > .part.auxiliarybar::after {
                content: '';
                position: absolute;
                width: 100%;
                height: 100%;
                top: 0;
                left: 0;
                background-position: ${position};
                background-repeat: no-repeat;
                background-size: ${size};
                pointer-events: none;
                opacity: ${opacity};
                transition: 1s;
                mix-blend-mode: var(${PatchGenerator_theme_1.ThemePatchGenerator.cssMixBlendMode});
                background-image: var(${this.cssvariable});
            }
        `;
    }
}
exports.AuxiliarybarPatchGenerator = AuxiliarybarPatchGenerator;
//# sourceMappingURL=PatchGenerator.auxiliarybar.js.map