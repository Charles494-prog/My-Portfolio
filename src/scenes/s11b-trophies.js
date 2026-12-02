// s11b-trophies: Trophy Case (feedback Round 3 item 20). STUB created by the shell; the scene agent fills it.
import './s11b-trophies.css';

export default {
    id: 's11b-trophies',
    title: 'Trophy Case',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomOut',
    },
    mount(ctx) {
        const timeline = ctx.gsap.timeline();
        return { timeline, dispose() {} };
    },
};
