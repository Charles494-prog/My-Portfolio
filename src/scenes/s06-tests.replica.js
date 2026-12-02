// Round 5 item 40 helper (owned by the s06/s07/s08 scene agent): a faithful replica of the PREVIOUS part's end
// frame, laid over this part at progress 0, so the part begins on exactly what was on screen. The replica is
// a "plate": a synchronous copy of the 3D canvas (the previous part's last rendered frame) under a deep clone of
// its DOM stage (inline end-state styles included, same scroll offset). The scene then moves the plate in 3D
// (push back, tip into a floor, roll up) while its own content arrives: real movement, never a cut.
// Without a forward hand-over (Back, deep link, static) the plate stays hidden.

export function createReplica(ctx, name) {
    const wrap = document.createElement('div');
    wrap.className = `replica ${name}`;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.inert = true;
    Object.assign(wrap.style, {
        position: 'absolute', inset: '0', zIndex: '6', overflow: 'hidden', pointerEvents: 'none',
        perspective: '1400px', display: 'none',
    });
    const plate = document.createElement('div');
    plate.className = 'replica__plate';
    Object.assign(plate.style, {
        position: 'absolute', inset: '0', background: 'var(--bg)', overflow: 'hidden',
        transformOrigin: '50% 50%', willChange: 'transform, opacity',
    });
    wrap.append(plate);
    ctx.root.append(wrap);

    const fill = { position: 'absolute', inset: '0', width: '100%', height: '100%' };

    return {
        wrap, plate,
        /** Rebuild from ctx.handoff / onEnter's `from`. Returns true when a replica is showing. */
        build(from) {
            plate.replaceChildren();
            if (!from || ctx.isStatic) { wrap.style.display = 'none'; return false; }
            // 1) The previous part's 3D, frozen. Its group is still visible and the camera still sits at its
            //    end shot (onEnter runs before the shell switches), so one render reproduces the last frame.
            try {
                const r = ctx.renderer;
                if (r) {
                    r.clear(); r.render(ctx.world, ctx.camera);
                    const src = r.domElement;
                    const c = document.createElement('canvas');
                    c.width = src.width; c.height = src.height;
                    c.getContext('2d').drawImage(src, 0, 0);
                    Object.assign(c.style, fill);
                    plate.append(c);
                }
            } catch (err) { /* no WebGL: the DOM clone alone still matches the end UI */ }
            // 2) The previous part's DOM at its end state.
            const stageSrc = from.section.querySelector('.scene-stage');
            const dom = stageSrc && from.clone(stageSrc);
            if (dom) {
                dom.querySelectorAll('[data-narrated],[data-cursor],[data-visitor]').forEach((n) => {
                    n.removeAttribute('data-narrated'); n.removeAttribute('data-cursor'); n.removeAttribute('data-visitor');
                });
                Object.assign(dom.style, { position: 'absolute', inset: '0', overflow: 'hidden' });
                plate.append(dom);
                dom.scrollTop = stageSrc.scrollTop;
            }
            wrap.style.display = 'block';
            return true;
        },
        dispose() { wrap.remove(); },
    };
}
