// s12-contact: Contact: "New Message" (storyboard Scene 12).
// Beats: on entering, a "New Message" notification drops in (clickable). The cursor clicks it,
// the chat opens again with Charles: "So... when can I start?". Three actions appear: resume.pdf attachment,
// Copy email, Open Gmail (new message already addressed). The cursor points at the attachment, then leaves.
// 3D: a paper envelope floats beside the text; its flap opens on the click and a letter rises out of it.
// End state (static / Next pressed mid-scene): notification read, chat open, all three actions visible.
import './s12-contact.css';

export default {
    id: 's12-contact',
    title: 'Contact: New Message',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
        handoff: 'zoomIn',
    },

    mount(ctx) {
        const { THREE, gsap, scene, cursor, director, stage, theme, isMobile, isStatic } = ctx;

        const wrap = stage.querySelector('.s12-contact');
        const note = stage.querySelector('.s12-contact__note');
        const chat = stage.querySelector('.s12-contact__chat');
        const from = stage.querySelector('.s12-contact__from');
        const line = stage.querySelector('.s12-contact__line');
        const actions = [...stage.querySelectorAll('.s12-contact__action')];
        const copyBtn = stage.querySelector('.s12-contact__copy');
        const status = stage.querySelector('.s12-contact__status');
        const resumeLink = stage.querySelector('[data-action="resume"] .s12-contact__link');
        const gmailLink = stage.querySelector('[data-action="gmail"] .s12-contact__link');
        const revealed = [chat, from, line, ...actions];

        // ---------- Real interactions (keyboard friendly, independent of the narrator) ----------
        const setOpen = (on) => {
            wrap.classList.toggle('is-open', on);
            note.setAttribute('aria-expanded', String(on));
        };
        const onNote = () => {
            // A visitor clicking before the narrator does: open the chat now.
            setOpen(true);
            gsap.set(revealed, { clearProps: 'opacity,visibility,transform,clipPath' });
            resumeLink?.focus({ preventScroll: true });
        };
        let statusTimer = 0;
        const say = (msg) => {
            status.textContent = msg;
            clearTimeout(statusTimer);
            statusTimer = setTimeout(() => { status.textContent = ''; }, 5000);
        };
        const onCopy = async () => {
            const email = copyBtn.dataset.email;
            try {
                await navigator.clipboard.writeText(email);
                say('Email copied. Paste it anywhere.');
            } catch {
                // Clipboard blocked: select the address so it can be copied by hand.
                const range = document.createRange();
                range.selectNodeContents(copyBtn.querySelector('.s12-contact__email'));
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
                say('Press Ctrl+C (or Cmd+C) to copy the selected email.');
            }
        };
        note.addEventListener('click', onNote);
        copyBtn.addEventListener('click', onCopy);

        // ---------- 3D: envelope + rising letter ----------
        const group = new THREE.Group();
        const W = 4.2, H = 2.7;
        const paperMat = new THREE.MeshStandardMaterial({ color: theme.colors.surfaceSolid, roughness: .85, side: THREE.DoubleSide });
        const inkMat = new THREE.MeshStandardMaterial({ color: theme.colors.machine, roughness: .7, side: THREE.DoubleSide });
        const accentMat = new THREE.MeshStandardMaterial({ color: theme.colors.human, roughness: .6 });
        const lineMat = new THREE.LineBasicMaterial({ color: theme.colors.surfaceSolid, transparent: true, opacity: .5 });
        const textMat = new THREE.LineBasicMaterial({ color: theme.colors.machine, transparent: true, opacity: .55 });

        const bodyGeo = new THREE.BoxGeometry(W, H, .08);
        const body = new THREE.Mesh(bodyGeo, inkMat);

        // Front pocket fold, drawn as hairlines.
        const vGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-W / 2, -H / 2, .05), new THREE.Vector3(0, -.1, .05), new THREE.Vector3(W / 2, -H / 2, .05),
        ]);
        const vLines = new THREE.Line(vGeo, lineMat);

        // Flap: triangle hinged on the top edge.
        const flapShape = new THREE.Shape();
        flapShape.moveTo(-W / 2, 0); flapShape.lineTo(W / 2, 0); flapShape.lineTo(0, -H * .58); flapShape.lineTo(-W / 2, 0);
        const flapGeo = new THREE.ShapeGeometry(flapShape);
        const flap = new THREE.Mesh(flapGeo, inkMat);
        const hinge = new THREE.Group();
        hinge.position.set(0, H / 2, .06);
        hinge.add(flap);

        // Letter with a few "text" hairlines.
        const letter = new THREE.Group();
        const letterGeo = new THREE.PlaneGeometry(W * .86, H * .9);
        letter.add(new THREE.Mesh(letterGeo, paperMat));
        const rows = [];
        for (let i = 0; i < 4; i++) {
            const y = H * .3 - i * .38;
            const w = i === 3 ? W * .35 : W * .62;
            rows.push(new THREE.Vector3(-W * .32, y, .01), new THREE.Vector3(-W * .32 + w, y, .01));
        }
        const rowGeo = new THREE.BufferGeometry().setFromPoints(rows);
        letter.add(new THREE.LineSegments(rowGeo, textMat));
        letter.position.set(0, 0, -.03);

        // Unread dot (burnt orange), matches the notification.
        const dotGeo = new THREE.SphereGeometry(.22, 24, 16);
        const dot = new THREE.Mesh(dotGeo, accentMat);
        dot.position.set(W / 2 - .05, H / 2 - .05, .2);

        const baseY = isMobile ? 3.6 : -.2;
        const baseRotY = isMobile ? 0 : -.35;
        const s = isMobile ? .5 : 1;
        group.add(letter, body, vLines, hinge, dot);
        group.rotation.set(-.08, baseRotY, .04);
        group.position.set(isMobile ? 0 : 4.8, baseY, -2);
        group.scale.setScalar(s);
        // 3D must never cover text: the envelope only shows where the layout reserves a column for it (>= 1024px).
        const fitEnvelope = () => { group.visible = window.innerWidth >= 1024; };
        fitEnvelope();
        window.addEventListener('resize', fitEnvelope);
        scene.add(group);

        let bobT = 0;
        const offFrame = ctx.onFrame((dt) => {
            bobT += dt;
            group.position.y = baseY + Math.sin(bobT * .9) * .12;
        });
        const offTheme = ctx.onTheme((t) => {
            paperMat.color.copy(t.colors.surfaceSolid);
            inkMat.color.copy(t.colors.machine);
            accentMat.color.copy(t.colors.human);
            lineMat.color.copy(t.colors.surfaceSolid);
            textMat.color.copy(t.colors.machine);
        });

        // ---------- Timeline ----------
        const tl = gsap.timeline({ defaults: { immediateRender: false } });
        if (!isStatic) {
            setOpen(false);
            gsap.set(note, { autoAlpha: 0, y: -40, scale: .92 });
            gsap.set(revealed, { autoAlpha: 0 });
            group.scale.setScalar(.001);
        }

        // 1. Notification drops in; the envelope pops into view with it.
        tl.fromTo(note, { autoAlpha: 0, y: -40, scale: .92 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'expo.out' })
            .fromTo(group.scale, { x: .001, y: .001, z: .001 }, { x: s, y: s, z: s, duration: .8, ease: 'back.out(1.6)' }, '<')
            .fromTo(group.rotation, { y: baseRotY - 1.2 }, { y: baseRotY, duration: 1, ease: 'power2.out' }, '<');

        // 2. The cursor enters and clicks it.
        tl.add(cursor.enter(note, { from: 'bottom' }))
            .add(cursor.hover({ duration: .35 }))
            .add(cursor.click({ onClick: (fwd) => setOpen(fwd) }));

        // 3. Envelope opens, letter rises, unread dot goes; the chat opens again.
        tl.addLabel('open')
            .fromTo(hinge.rotation, { x: 0 }, { x: Math.PI * .92, duration: .7, ease: 'power2.out' }, 'open')
            .fromTo(letter.position, { y: 0 }, { y: H * .55, duration: .9, ease: 'power2.out' }, 'open+=.35')
            .fromTo(dot.scale, { x: 1, y: 1, z: 1 }, { x: .001, y: .001, z: .001, duration: .3, ease: 'power2.in' }, 'open')
            .add(director.to({ position: [isMobile ? 0 : 1.2, 0, 10.5], target: [isMobile ? 0 : 1.2, 0, 0], fov: 40 }, { duration: 1.4, ease: 'power2.inOut' }), 'open')
            .fromTo(chat, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, 'open')
            .fromTo(from, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, 'open+=.1')
            .fromTo(line, { autoAlpha: 0, y: 24, clipPath: 'inset(0% 100% 0% 0%)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.out' }, 'open+=.35')
            .fromTo(actions, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out', stagger: .2 }, '>-.2');

        // 4. The cursor points at the resume attachment, then at Open Gmail, and leaves.
        tl.add(cursor.moveTo({ el: resumeLink, at: [.08, .5] }, { duration: 1 }))
            .add(cursor.hover({ duration: .5 }))
            .add(cursor.moveTo({ el: gmailLink, at: [.08, .5] }, { duration: .8 }))
            .add(cursor.hover({ duration: .4 }))
            .add(cursor.exit({ to: 'right', duration: .6 }))
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: .9, ease: 'power2.inOut' }), '<');

        const clearInline = () => gsap.set([note, ...revealed], { clearProps: 'all' });

        return {
            timeline: tl,
            static() {
                setOpen(true);
                clearInline();
            },
            dispose() {
                note.removeEventListener('click', onNote);
                window.removeEventListener('resize', fitEnvelope);
                copyBtn.removeEventListener('click', onCopy);
                clearTimeout(statusTimer);
                offFrame(); offTheme();
                scene.remove(group);
                [bodyGeo, vGeo, flapGeo, letterGeo, rowGeo, dotGeo].forEach((g) => g.dispose());
                [paperMat, inkMat, accentMat, lineMat, textMat].forEach((m) => m.dispose());
                clearInline();
                setOpen(true);
            },
        };
    },
};
