import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(CustomEase, ScrollTrigger);

export const MOTION = {
    perspective: 1400,
    light: { x: -.7, y: .8, z: 1 },
    enter: { duration: 1.2, ease: CustomEase.create('panelIn', '0.16, 1, 0.3, 1') },
    leave: { duration: .7, ease: CustomEase.create('panelOut', '0.7, 0, 0.84, 0') },
    heading: { from: -50, to: 35, stagger: .09, leaveAt: .16 },
    wall: { pitch: 74, depth: 320, thickness: 5, most: 90 },
    image: { from: 14, to: -8, zoom: 1.15, settle: 1.45, thickness: 26, enterAt: 'top 76%', leaveAt: 'bottom 34%' },
    text: { shift: 12, delay: .45, stagger: .07 },
    small: { below: 900, angle: .5, time: .75 },
};

const isSmall = () => innerWidth < MOTION.small.below;
export const angle = (degrees) => degrees * (isSmall() ? MOTION.small.angle : 1) * Math.PI / 180;
export const pace = (phase, stretch = 1) => ({ ...phase, duration: phase.duration * stretch * (isSmall() ? MOTION.small.time : 1) });
export const later = (seconds) => seconds * (isSmall() ? MOTION.small.time : 1);
export const lens = (height) => 2 * Math.atan(height / 2 / MOTION.perspective) * 180 / Math.PI;
if (import.meta.env?.DEV) window.__gsap = gsap;
export { gsap, ScrollTrigger };
