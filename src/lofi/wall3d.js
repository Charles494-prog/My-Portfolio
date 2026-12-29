import { BoxGeometry, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Vector2, Vector3 } from 'three';
import { MOTION, gsap, pace } from './motion.js';

const { pitch, depth, thickness, most } = MOTION.wall;

const vertexShader = `
attribute float at;
uniform float time, open, high;
uniform vec2 pointer;
varying vec3 facing;
varying vec4 spot;
varying float across;
void main() {
    vec3 p = position;
    float y = p.y * high;
    float wave = sin(at * .0042 + y * .0016 - time * .34) * .62 + sin(at * .0019 - y * .0011 + time * .21) * .38;
    float near = exp(-pow((at - pointer.x) / 300., 2.));
    float a = open * (.16 + wave * .62 + near * pointer.y * .3);
    float c = cos(a), s = sin(a);
    across = p.x / ${(pitch * .98).toFixed(2)};
    vec3 q = vec3(at + p.x * c + p.z * s, y, -p.x * s + p.z * c);
    facing = vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c);
    spot = projectionMatrix * modelViewMatrix * vec4(q, 1.);
    gl_Position = spot;
}`;

const fragmentShader = `
uniform vec3 paper, shade, light, sun;
uniform vec2 quiet;
varying vec3 facing;
varying vec4 spot;
varying float across;
void main() {
    vec2 at = spot.xy / spot.w;
    float flatLit = sun.z;
    float lit = dot(normalize(facing), sun) - flatLit;
    float edge = smoothstep(.0, 1.25, length(at * vec2(.72, .95) - vec2(0., -.12)));
    float strength = mix(quiet.x, quiet.y, edge) * (1. - smoothstep(.35, .84, -at.y)) * (1. - .45 * exp(-pow((at.y - .27) / .2, 2.)));
    float dark = clamp(-lit * 1.25 + max(0., -lit) * (across + .5) * .5, 0., 1.);
    float bright = clamp(lit * 1.6, 0., 1.);
    vec3 c = mix(paper, shade, dark * strength);
    c = mix(c, light, bright * strength);
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    gl_FragColor.rgb += (grain - .5) / 255.;
}`;

export function createWall({ coarse, still }) {
    const box = new BoxGeometry(pitch * .98, 1, thickness, 1, coarse ? 20 : 36, 1);
    const material = new ShaderMaterial({
        vertexShader, fragmentShader,
        uniforms: {
            time: { value: 4 }, open: { value: still ? 1 : 0 }, high: { value: 1 }, pointer: { value: new Vector2(0, 0) },
            paper: { value: new Color() }, shade: { value: new Color() }, light: { value: new Color() }, quiet: { value: new Vector2(.4, 1) },
            sun: { value: new Vector3(MOTION.light.x, MOTION.light.y, MOTION.light.z).normalize() },
        },
    });
    const u = material.uniforms, mesh = new InstancedMesh(box, material, most), at = new InstancedBufferAttribute(new Float32Array(most), 1);
    for (let i = 0; i < most; i++) mesh.setMatrixAt(i, new Matrix4());
    box.setAttribute('at', at);
    mesh.frustumCulled = false;
    mesh.position.z = -depth;
    const aim = { x: 0, on: 0 };
    let span = 1;
    return {
        mesh,
        theme(paper, dark) {
            u.paper.value.copy(paper);
            u.shade.value.copy(paper).lerp(new Color(dark ? 0x000000 : 0x6f7479), dark ? .75 : .62);
            u.light.value.copy(paper).lerp(new Color(0xffffff), dark ? .13 : .9);
            u.quiet.value.set(dark ? .5 : .34, 1);
        },
        size(width, height) {
            const reach = (MOTION.perspective + depth) / MOTION.perspective;
            span = width * reach;
            u.high.value = height * reach * 1.1;
            const n = Math.min(most, Math.ceil(span / pitch) + 4);
            for (let i = 0; i < n; i++) at.setX(i, (i - (n - 1) / 2) * pitch);
            at.needsUpdate = true;
            mesh.count = n;
        },
        step(dt) {
            u.time.value += dt;
            const follow = 1 - Math.exp(-dt * 3), p = u.pointer.value;
            p.x += (aim.x - p.x) * follow;
            p.y += (aim.on - p.y) * follow;
        },
        look(x) { aim.x = x * span; aim.on = 1; },
        rest() { aim.on = 0; },
        enter() { gsap.to(u.open, { value: 1, ...pace(MOTION.enter, 1.8), overwrite: true }); },
        leave() { gsap.to(u.open, { value: 0, ...pace(MOTION.leave), overwrite: true }); },
    };
}
