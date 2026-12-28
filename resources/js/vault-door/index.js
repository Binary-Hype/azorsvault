import { ACESFilmicToneMapping, PerspectiveCamera, Vector2, WebGLRenderer } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { buildVault } from './scene';

/**
 * One camera stop per section: camera x/y/z, look-at x/y/z, how far the door is
 * open. `wide` matches the lg breakpoint, where text sits beside the scene.
 */
const cameraStops = (wide) => ({
    hall: wide ? [0, 3.4, 14.2, 0, 2.9, 0, 0] : [0, 3.4, 17.5, 0, 2.6, 0, 0],
    threshold: [0, 4.4, 10.2, 0, 4.1, -6, 0.86],
    ask: [0, 5, -7.4, wide ? -4.6 : 0, 6.4, -19, 1],
    news: [1.5, 3, -10.5, wide ? 5 : 0, 13, -19, 1],
    keys: [0, 12, -10, 0, 18, -19, 1],
    /* Looks past the drop, so it hangs left of the setup steps and never behind them. */
    heart: wide ? [0, 4.4, -8.6, 5.4, 3.5, -19, 1] : [0, 4.5, -9.4, 0, 1, -19, 1],
});

const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => value * value * (3 - 2 * value);

export const mountVaultDoor = (canvas) => {
    const wideScreen = matchMedia('(min-width: 1024px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backdrop = canvas.parentElement;
    const sections = [...document.querySelectorAll('[data-scene]')];

    const renderer = new WebGLRenderer({ canvas, antialias: true });
    renderer.toneMapping = ACESFilmicToneMapping;

    const camera = new PerspectiveCamera(48, 1, 0.1, 120);
    const vault = buildVault({ compact: !wideScreen.matches });

    const composer = new EffectComposer(renderer);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.42, 0.6, 0.82);
    composer.addPass(new RenderPass(vault.scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    let maxPixelRatio = 1.6;
    let stops = [];
    let centres = [];
    let tops = [];
    const view = { width: 0, height: 0 };
    const current = new Float32Array(7);
    const target = new Float32Array(7);
    const pointer = { x: 0, y: 0 };

    const measure = () => {
        const byScene = cameraStops(wideScreen.matches);
        stops = sections.map((section) => byScene[section.dataset.scene]);
        const boxes = sections.map((section) => section.getBoundingClientRect());
        tops = boxes.map(({ top }) => top + scrollY);
        centres = boxes.map(({ height }, i) => (i === 0 ? view.height / 2 : tops[i] + height / 2));
    };

    const resize = () => {
        const pixelRatio = Math.min(devicePixelRatio, maxPixelRatio);
        renderer.setPixelRatio(pixelRatio);
        view.width = backdrop.clientWidth;
        view.height = backdrop.clientHeight;
        renderer.setSize(view.width, view.height, false);
        composer.setPixelRatio(pixelRatio);
        composer.setSize(view.width, view.height);
        camera.aspect = view.width / view.height;
        camera.fov = wideScreen.matches ? 48 : 64;
        camera.updateProjectionMatrix();
        measure();
    };

    /* Phones fire resize whenever a browser bar slides away; the scene keeps its size then. */
    const resizeIfChanged = () => {
        if (backdrop.clientWidth !== view.width || backdrop.clientHeight !== view.height) {
            resize();
        } else {
            measure();
        }
    };

    const aim = () => {
        const middle = scrollY + view.height / 2;
        let i = 0;
        while (i < stops.length - 2 && middle > centres[i + 1]) {
            i++;
        }

        const progress = smooth(clamp((middle - centres[i]) / (centres[i + 1] - centres[i])));
        for (let k = 0; k < target.length; k++) {
            target[k] = stops[i][k] + (stops[i + 1][k] - stops[i][k]) * progress;
        }
    };

    const animate = (time) => {
        vault.cards.rotation.y = time * 0.035;
        vault.heart.rotation.y = time * 0.4;
        vault.heart.position.y = 3.7 + Math.sin(time * 0.9) * 0.12;
        vault.dust.position.y = Math.sin(time * 0.12) * 0.6;
        vault.flames.forEach((flame, i) => {
            flame.scale.y = 0.56 + Math.sin(time * 7 + i * 2.3) * 0.06 + Math.sin(time * 13 + i) * 0.03;
        });
        vault.lights.candles.forEach((light, i) => {
            light.intensity = (i < 2 ? 30 : 20) * (1 + Math.sin(time * 6 + i * 1.7) * 0.05);
        });
    };

    const draw = (time, easing) => {
        for (let k = 0; k < current.length; k++) {
            current[k] += (target[k] - current[k]) * easing;
        }

        /* The rings turn first, then the door swings. */
        const opened = current[6];
        const unlocked = smooth(clamp(opened / 0.35));
        const swing = smooth(clamp((opened - 0.3) / 0.62));
        vault.door.rings.rotation.z = -unlocked * Math.PI * 0.75;
        vault.door.dots.rotation.z = unlocked * Math.PI * 0.5 + time * 0.03;
        vault.door.hinge.rotation.y = -swing * 1.92;
        vault.lights.chamber.intensity = 20 + swing * 70;
        vault.lights.hall.intensity = 46 - swing * 26;

        camera.position.set(current[0] + pointer.x * 0.5, current[1] - pointer.y * 0.3, current[2]);
        camera.lookAt(current[3], current[4], current[5]);
        composer.render();
    };

    /* On slow graphics hardware: fewer pixels first, then no bloom. */
    let slowFrames = 0;
    const easeOff = (delta) => {
        slowFrames = delta > 0.034 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames < 45) {
            return;
        }
        slowFrames = 0;
        if (maxPixelRatio > 0.8) {
            maxPixelRatio = maxPixelRatio > 1 ? 1 : 0.8;
            resize();
        } else {
            bloom.enabled = false;
        }
    };

    /*
     * Reduced motion: no flight through the hall. Each section has one still
     * view, and a snapshot of the last one dissolves into the next.
     */
    const mountStillViews = () => {
        const snapshot = document.createElement('canvas');
        snapshot.className = 'vault-dissolve';
        canvas.after(snapshot);

        let shown = -1;
        let dissolving = false;

        const sectionInView = () => {
            const line = scrollY + innerHeight * 0.55;

            return Math.max(0, tops.findLastIndex((top) => top <= line));
        };

        const show = (index) => {
            shown = index;
            target.set(stops[index]);
            draw(0, 1);
        };

        const update = () => {
            const next = sectionInView();
            if (next === shown) {
                return;
            }

            /* A link within the page already fades the whole view. */
            if ('jumping' in document.documentElement.dataset) {
                snapshot.classList.remove('is-fading');
                dissolving = false;
                show(next);

                return;
            }

            if (dissolving) {
                return;
            }

            /* Redrawn first: a WebGL canvas can only be copied right after rendering. */
            draw(0, 1);
            snapshot.width = canvas.width;
            snapshot.height = canvas.height;
            snapshot.getContext('2d').drawImage(canvas, 0, 0);
            snapshot.classList.add('is-fading');
            dissolving = true;
            show(next);
        };

        snapshot.addEventListener('animationend', () => {
            snapshot.classList.remove('is-fading');
            dissolving = false;
            update();
        });

        show(sectionInView());
        backdrop.dataset.state = 'ready';

        addEventListener('scroll', update, { passive: true });
        addEventListener('resize', () => {
            resizeIfChanged();
            show(sectionInView());
        });
        new ResizeObserver(() => {
            measure();
            update();
        }).observe(document.querySelector('main'));
    };

    resize();

    /* The still picture takes over if the browser drops the context. */
    canvas.addEventListener('webglcontextlost', () => {
        renderer.setAnimationLoop(null);
        backdrop.dataset.state = 'still';
    });

    if (reducedMotion) {
        mountStillViews();

        return;
    }

    aim();
    current.set(target);
    draw(0, 1);
    backdrop.dataset.state = 'ready';

    addEventListener('resize', resizeIfChanged);
    new ResizeObserver(measure).observe(document.querySelector('main'));
    addEventListener('pointermove', (event) => {
        if (event.pointerType === 'mouse') {
            pointer.x = event.clientX / innerWidth - 0.5;
            pointer.y = event.clientY / innerHeight - 0.5;
        }
    }, { passive: true });

    let started;
    let previous;
    let previousScroll = scrollY;
    renderer.setAnimationLoop((now) => {
        started ??= now;
        /* A long gap is a tab coming back, not a slow frame. */
        const delta = Math.min((now - (previous ?? now)) / 1000, 0.25);
        previous = now;
        if (delta < 0.25) {
            easeOff(delta);
        }

        const time = (now - started) / 1000;
        /* A leap (a link, the back button) is a cut: the camera is there already. */
        const leapt = Math.abs(scrollY - previousScroll) > view.height;
        previousScroll = scrollY;
        aim();
        animate(time);
        draw(time, leapt ? 1 : 1 - Math.exp(-5 * delta));
    });
};
