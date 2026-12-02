// Shared Apple-style motion (USER-FEEDBACK item 56). Exposed to scenes as ctx.motion.
// Spring-like curves: start immediately, decelerate softly (critically damped), tiny overshoot only on POP.
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

// CSS cubic-bezier equivalents (also mirrored as --ease-spring* in base.css).
export const BEZIER = {
    spring: [0.22, 1, 0.36, 1],      // critically damped deceleration
    springSoft: [0.32, 0.72, 0, 1],  // Apple sheet curve, longer glide
    springPop: [0.34, 1.36, 0.64, 1],// ~3% overshoot for opens
    move: [0.5, 0, 0.1, 1],          // big camera / 3D moves: quick start, long soft landing
};
const make = (name, b) => { try { CustomEase.create(name, `M0,0 C${b[0]},${b[1]} ${b[2]},${b[3]} 1,1`); return name; } catch { return 'expo.out'; } };

export const SPRING = make('spring', BEZIER.spring);
export const SPRING_SOFT = make('springSoft', BEZIER.springSoft);
export const SPRING_POP = make('springPop', BEZIER.springPop);
export const MOVE = make('springMove', BEZIER.move);
/** Exits: brief acceleration out of view. */
export const EXIT = 'power2.in';

/** Durations in seconds. UI moves 0.3-0.5s; camera/3D 0.6-0.9s. */
export const DUR = { micro: 0.18, fast: 0.3, base: 0.42, slow: 0.55, camera: 0.85, cameraLong: 1.0 };
/** Stagger offset for lists. */
export const STAGGER = 0.05;

/** Entrance vars from an origin: scale + slide in toward rest (use with gsap.from / fromTo). */
export function fromOrigin({ x = 0, y = 12, scale = 0.94 } = {}) { return { autoAlpha: 0, x, y, scale }; }

export const motion = { SPRING, SPRING_SOFT, SPRING_POP, MOVE, EXIT, DUR, STAGGER, BEZIER, fromOrigin };
export default motion;
