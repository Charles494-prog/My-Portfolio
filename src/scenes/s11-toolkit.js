// s11-toolkit: Toolkit: the skill game. STUB. Owned by the s11-toolkit scene agent (see docs/SCENE-CONTRACT.md).
import './s11-toolkit.css';

export default {
    id: 's11-toolkit',
    title: "Toolkit: the skill game",
    length: 3, // scroll length in viewport heights
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, // relative to this scene's origin
        handoff: 'zoomOut', // how the camera arrives here from the previous scene
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile } = ctx;

        // Placeholder object so the shell is visibly running end to end.
        const geo = new THREE.TorusKnotGeometry(1.6, .38, isMobile ? 64 : 140, 16);
        const mat = new THREE.MeshStandardMaterial({ color: theme.colors.machine, roughness: .5 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(isMobile ? 0 : 4, isMobile ? -2.5 : 0, 0);
        scene.add(mesh);
        const offFrame = ctx.onFrame((dt) => { mesh.rotation.y += dt * .3; });
        const offTheme = ctx.onTheme((t) => mat.color.copy(t.colors.machine));

        const title = stage.querySelector('.scene-title');
        const tl = gsap.timeline();
        tl.add(cursor.enter(title, { from: 'left' }))
            .add(cursor.hover())
            .add(cursor.click())
            .add(director.to({ position: [0, 0, 9], target: [0, 0, 0], fov: 40 }, { duration: 1.5 }), '<')
            .add(cursor.exit({ to: 'right' }))
            .fromTo(stage.querySelector('.lead'), { autoAlpha: .3, y: 20 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'power2.out', immediateRender: false }, '<');

        return {
            timeline: tl,
            dispose() { offFrame(); offTheme(); geo.dispose(); mat.dispose(); scene.remove(mesh); },
        };
    },
};
