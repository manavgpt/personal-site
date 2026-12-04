import { initGitHubGraph } from './github-graph.js';
import { initTheme } from './theme.js';
import { initSmoothScroll } from './smooth-scroll.js';
import {
    initModal,
    initResumeAndCopy,
    initObservers,
    initDynamicFavicon,
    initMorphingNavbar,
    initCommandPalette,
    initQuoteRotator,
    initLiveActivity,
} from './ui.js';
import {
    initProjects,
    openProjectModal,
    initExperience,
    initStack,
    initNotes,
} from './sections.js';
import { initRoleRotator, initInteractiveAvatar, initNameGlitch } from './hero-fx.js';

const initializers = [
    initSmoothScroll,
    initTheme,
    initModal,
    initResumeAndCopy,
    initProjects,
    initExperience,
    initStack,
    initNotes,
    initObservers,
    initDynamicFavicon,
    initInteractiveAvatar,
    initNameGlitch,
    initRoleRotator,
    initMorphingNavbar,
    initGitHubGraph,
    initQuoteRotator,
    initLiveActivity,
    () => initCommandPalette(openProjectModal),
];

initializers.forEach((fn) => {
    try {
        fn();
    } catch (err) {
        console.error('Portfolio module init failed:', fn.name || 'anonymous', err);
    }
});

function startModule(loader) {
    loader().catch((err) => {
        console.error('Portfolio module init failed:', err);
    });
}

function whenNear(selector, loader, rootMargin = '480px') {
    const el = document.querySelector(selector);
    if (!el) return;

    const run = () => startModule(loader);
    if (typeof IntersectionObserver !== 'function') {
        run();
        return;
    }

    const obs = new IntersectionObserver(
        (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            obs.disconnect();
            run();
        },
        { rootMargin }
    );
    obs.observe(el);
}

startModule(() => import('./canvas/orbital-header.js').then((m) => m.initOrbitalHeader()));
startModule(() => import('./canvas/globe-3d.js').then((m) => m.initGlobe3D()));

whenNear('#reads', () =>
    Promise.all([
        import('./bookshelf.js').then((m) => m.initBookshelf()),
        import('./snow.js').then((m) => m.initSnow()),
    ])
);

whenNear('#footer', () =>
    import('./canvas/starbase-footer.js').then((m) => m.initStarbaseFooter())
);