import { Filter, GlProgram } from 'pixi.js';
import { screenVertex } from './lightFilter';

// Mờ kiểu mô hình tí hon (tilt-shift) — tự viết vì TiltShiftFilter của pixi-filters làm mờ cả màn hình
// (lỗi pixijs/filters#458). Một dải ngang ở giữa nét, càng ra xa dải càng mờ (mờ đĩa 16 điểm).

const fragment = /* glsl */ `
in vec2 vTextureCoord;
in vec2 vScreen;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform highp vec4 uInputSize; // highp cho khớp với shader đỉnh (khác độ chính xác là lỗi liên kết)
uniform float uFocus;   // y của dải nét (px)
uniform float uRange;   // nửa bề cao dải nét (px)
uniform float uFade;    // quãng chuyển từ nét sang mờ hẳn (px)
uniform float uBlur;    // bán kính mờ tối đa (px)

void main(void) {
    float t = clamp((abs(vScreen.y - uFocus) - uRange) / uFade, 0.0, 1.0);
    float r = t * t * uBlur;
    vec4 c = texture(uTexture, vTextureCoord);
    if (r < 0.5) { finalColor = c; return; }
    vec4 sum = c;
    float n = 1.0;
    for (int i = 1; i < 16; i++) {
        float fi = float(i);
        float a = fi * 2.39996;              // góc vàng → điểm rải đều trên đĩa
        vec2 o = vec2(cos(a), sin(a)) * sqrt(fi / 15.0) * r;
        sum += texture(uTexture, vTextureCoord + o * uInputSize.zw);
        n += 1.0;
    }
    finalColor = sum / n;
}
`;

export class TiltShift extends Filter {
    constructor() {
        super({
            glProgram: GlProgram.from({ vertex: screenVertex, fragment, name: 'tilt-shift-lite' }),
            resources: {
                tiltUniforms: {
                    uFocus: { value: 0, type: 'f32' },
                    uRange: { value: 0, type: 'f32' },
                    uFade: { value: 1, type: 'f32' },
                    uBlur: { value: 3, type: 'f32' },
                },
            },
        });
    }

    set(o: { focus: number; range: number; fade: number; blur: number }) {
        const u = this.resources.tiltUniforms.uniforms;
        u.uFocus = o.focus;
        u.uRange = o.range;
        u.uFade = o.fade;
        u.uBlur = o.blur;
    }
}
