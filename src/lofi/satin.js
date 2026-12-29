import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

const vertexShader = 'void main() { gl_Position = vec4(position.xy, 1., 1.); }';
const fragmentShader = `
uniform vec2 size, light;
uniform float time, open, unit, small;
uniform vec3 base, deep, glow;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float ridge(float x) { return exp(sin(x) * 1.35) * .27; }
float fold(vec2 p) {
    float c = cos(.52), s = sin(.52);
    p = mat2(c, -s, s, c) * p;
    p.x += (noise(p * vec2(.55, .5) + vec2(time * .03, 3.)) - .5) * 1.15;
    p.x += (noise(p * vec2(.9, 1.1) + vec2(7., -time * .025)) - .5) * .34;
    float gather = .55 + .9 * noise(vec2(p.x * 1.3 + 4., p.y * .5 + time * .02));
    return ridge(p.x * 7.4 + p.y * .6 + time * .06) * .34 * gather + ridge(p.x * 12.6 - p.y * .9 + 2.1 - time * .045) * .11 * (1.5 - gather) + sin(p.x * 2.7 + 1. - time * .04) * .16;
}
void main() {
    vec2 at = gl_FragCoord.xy / size, p = (gl_FragCoord.xy - vec2(size.x, size.y * .5)) / unit;
    float side = mix(smoothstep(.42, .8, at.x), 1. - smoothstep(.24, .4, at.y), small);
    float e = .004, h = fold(p);
    vec2 g = vec2(fold(p + vec2(e, 0.)) - h, fold(p + vec2(0., e)) - h) / e;
    vec3 n = normalize(vec3(-g * 1.05 * open, 1.));
    vec3 l = normalize(vec3(-.55 + light.x * .6, .6 + light.y * .5, .68)), half_ = normalize(l + vec3(0., 0., 1.));
    float lit = dot(n, l) / l.z, shine = max(dot(n, half_), 0.);
    float dark = clamp(1. - lit, 0., 1.) + smoothstep(.2, -.1, h) * .22 * open;
    float satin = max(pow(shine, 18.) - pow(half_.z, 18.), 0.), spark = max(pow(shine, 90.) - pow(half_.z, 90.), 0.);
    vec3 color = mix(base, deep, clamp(dark * mix(.24, 1.12, side), 0., .92));
    color = mix(color, glow, clamp(satin * mix(.52, .95, side) + spark * mix(.2, .6, side), 0., .9));
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
}`;

export function createSatin({ still }) {
    const u = {
        size: { value: new Vector2(1, 1) }, light: { value: new Vector2() }, time: { value: 12 }, open: { value: still ? 1 : 0 }, unit: { value: 1 }, small: { value: 0 },
        base: { value: new Color() }, deep: { value: new Color() }, glow: { value: new Color() },
    };
    const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader, fragmentShader, uniforms: u, depthTest: false, depthWrite: false }));
    mesh.frustumCulled = false;
    mesh.renderOrder = -10;
    return {
        mesh,
        open: u.open,
        size(renderer, width, height, small) {
            renderer.getDrawingBufferSize(u.size.value);
            u.small.value = small ? 1 : 0;
            u.unit.value = (small ? 400 : Math.min(760, Math.max(480, width * .42))) * u.size.value.y / height;
        },
        theme(section) {
            u.base.value.setStyle(getComputedStyle(section).backgroundColor);
            u.deep.value.copy(u.base.value).lerp(new Color(0x2a0300), .9);
            u.glow.value.copy(u.base.value).lerp(new Color(0xffd9c8), .72);
        },
        step(dt, x, y) { u.time.value += dt; u.light.value.set(x, y); },
    };
}
