// s04-hire: Why should we hire you? Owned by the s04-hire scene agent (see docs/SCENE-CONTRACT.md).
// Round 4 (item 29): after the My Day story exits, a newspaper front page lands with the headline
// "Why Should We Hire You?"; the cursor takes the page corner and the newspaper turns its page into
// Charles's post: "I'm glad you asked!". The HTML/CSS default is the end state (post visible).
import './s04-hire.css';

export default {
    id: 's04-hire',
    title: 'Why should we hire you?',
    transition: 'flyAway',
    camera: {
        home: { position: [0, 0, 12], target: [0, 0, 0], fov: 40 },
    },

    mount(ctx) {
        const { gsap, cursor, director, stage } = ctx;
        const $ = (s) => stage.querySelector(s);
        const news = $('.s04-news'), head = $('.s04-news__head'), mast = $('.s04-news__mast');
        const cols = $('.s04-news__cols'), corner = $('.s04-news__corner');
        const post = $('.s04-post'), reply = $('.s04-post__reply'), sub = $('.s04-post__sub');
        const io = 'power3.inOut';

        const tl = gsap.timeline();
        // Beat 1: the paper drops onto the desk, headline prints.
        tl.fromTo(news, { autoAlpha: 0, rotateY: 0, y: 40, rotateX: 12, scale: .94 },
            { autoAlpha: 1, rotateY: 0, y: 0, rotateX: 0, scale: 1, duration: .8, ease: io }, 0)
            .fromTo(post, { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0)
            .fromTo(mast, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: .45, ease: io }, .35)
            .fromTo(head, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: .55, ease: io }, .55)
            .fromTo(cols, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ease: io }, .9)
            .add(director.to({ position: [0, 0, 10.6], target: [0, 0, 0], fov: 40 }, { duration: 1, ease: io }), .2);

        // Beat 2: the cursor takes the corner and turns the page.
        tl.add(cursor.enter(corner, { from: 'right' }), 1.4)
            .add(cursor.click(), '>')
            .addLabel('turn')
            .set(post, { autoAlpha: 1 }, 'turn')
            .to(news, { rotateY: -180, duration: .9, ease: io }, 'turn')
            .set(news, { autoAlpha: 0 }, 'turn+=.9')
            .add(cursor.exit({ to: 'right' }), 'turn+=.2')
            .fromTo(reply, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, ease: io }, 'turn+=.55')
            .fromTo(sub, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, ease: io }, 'turn+=.8')
            .add(director.to({ position: [0, 0, 12], target: [0, 0, 0], fov: 40 }, { duration: 1, ease: io }), 'turn+=.4')
            .to({}, { duration: .4 });

        return {
            timeline: tl,
            static() { gsap.set([news, post, mast, head, cols, reply, sub], { clearProps: 'all' }); },
        };
    },
};
