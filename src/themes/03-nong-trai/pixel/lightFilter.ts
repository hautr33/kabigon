import { Filter, GlProgram, type Texture } from 'pixi.js';

// Ánh sáng theo normal map cho Pixi 8 — cùng cách làm của pixi-lights và normalmap.js
// (hai thư viện đó chỉ chạy với Pixi 6/7 hoặc WebGL riêng, nên viết lại gọn ở đây).
//
// Cách dùng: vẽ "thế giới" bình thường, đồng thời vẽ một bản sao y hệt nhưng dùng texture normal map
// vào một RenderTexture cỡ màn hình (uNormal). Bộ lọc gắn vào thế giới đọc normal ở cùng điểm màn hình
// rồi tính: màu = màu gốc × (ánh sáng nền + mặt trời + các đèn điểm).
//
// Toạ độ đèn: pixel màn hình (CSS px), y hướng xuống — khớp với normalMap.ts.

export const MAX_LIGHTS = 16;

// Đỉnh dùng chung: thêm vScreen = toạ độ màn hình (CSS px) của điểm đang vẽ
export const screenVertex = /* glsl */ `
in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vScreen;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

void main(void) {
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    vScreen = position;
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    gl_Position = vec4(position, 0.0, 1.0);
    vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}
`;

const fragment = /* glsl */ `
in vec2 vTextureCoord;
in vec2 vScreen;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform sampler2D uNormal;

uniform vec2 uScreen;
uniform vec3 uAmbient;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uLightCount;
uniform vec4 uLights[${MAX_LIGHTS}];      // x, y, bán kính (px), cường độ
uniform vec3 uLightColors[${MAX_LIGHTS}];

void main(void) {
    vec4 c = texture(uTexture, vTextureCoord);
    if (c.a < 0.001) { finalColor = c; return; }

    vec4 nm = texture(uNormal, vScreen / uScreen);
    vec3 N = nm.a > 0.02 ? normalize(nm.rgb / max(nm.a, 0.001) * 2.0 - 1.0) : vec3(0.0, 0.0, 1.0);

    vec3 light = uAmbient + uSunColor * max(dot(N, normalize(uSunDir)), 0.0);

    for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (float(i) >= uLightCount) break;
        vec4 L = uLights[i];
        vec2 d = L.xy - vScreen;
        float att = clamp(1.0 - length(d) / L.z, 0.0, 1.0);
        att *= att;
        vec3 dir = normalize(vec3(d, L.z * 0.35));
        float lambert = max(dot(N, dir), 0.0) * 0.7 + 0.3;
        light += uLightColors[i] * (L.w * att * lambert);
    }

    finalColor = vec4(c.rgb * light, c.a);
}
`;

export type PointLight = { x: number; y: number; radius: number; intensity: number; color: [number, number, number] };

export class NormalLightFilter extends Filter {
    constructor(normal: Texture) {
        super({
            glProgram: GlProgram.from({ vertex: screenVertex, fragment, name: 'normal-light' }),
            resources: {
                lightUniforms: {
                    uScreen: { value: new Float32Array([1, 1]), type: 'vec2<f32>' },
                    uAmbient: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' },
                    uSunDir: { value: new Float32Array([-0.5, -0.6, 0.6]), type: 'vec3<f32>' },
                    uSunColor: { value: new Float32Array([0, 0, 0]), type: 'vec3<f32>' },
                    uLightCount: { value: 0, type: 'f32' },
                    uLights: { value: new Float32Array(MAX_LIGHTS * 4), type: 'vec4<f32>', size: MAX_LIGHTS },
                    uLightColors: { value: new Float32Array(MAX_LIGHTS * 3), type: 'vec3<f32>', size: MAX_LIGHTS },
                },
                uNormal: normal.source,
            },
        });
    }

    private get u() {
        return this.resources.lightUniforms.uniforms as {
            uScreen: Float32Array; uAmbient: Float32Array; uSunDir: Float32Array; uSunColor: Float32Array;
            uLightCount: number; uLights: Float32Array; uLightColors: Float32Array;
        };
    }

    set normal(t: Texture) { this.resources.uNormal = t.source; }

    update(o: { screen: [number, number]; ambient: [number, number, number]; sunDir: [number, number, number]; sunColor: [number, number, number]; lights: PointLight[] }) {
        const u = this.u;
        u.uScreen.set(o.screen);
        u.uAmbient.set(o.ambient);
        u.uSunDir.set(o.sunDir);
        u.uSunColor.set(o.sunColor);
        const n = Math.min(MAX_LIGHTS, o.lights.length);
        u.uLightCount = n;
        o.lights.slice(0, n).forEach((l, i) => {
            u.uLights.set([l.x, l.y, l.radius, l.intensity], i * 4);
            u.uLightColors.set(l.color, i * 3);
        });
    }
}
