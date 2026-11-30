import { showToast } from './ui.js';
import { playThemeSwitchSound, playMarketBellSound } from './audio.js';

const htmlEl = document.documentElement;
const themeChangeListeners = new Set();
let userOverrodeTheme = false;
let isThemeTransitioning = false;
let cachedMarket = null;

export function onThemeChange(callback) {
    if (typeof callback === 'function') {
        themeChangeListeners.add(callback);
    }
    return () => themeChangeListeners.delete(callback);
}

function notifyThemeChange() {
    themeChangeListeners.forEach((cb) => {
        try {
            cb();
        } catch (_) {
            // Isolate canvas redraw failures
        }
    });
}

async function fetchMarketStatus() {
    if (cachedMarket && Date.now() - cachedMarket.ts < 60000) {
        return cachedMarket.data;
    }
    const res = await fetch('/api/market');
    if (!res.ok) throw new Error('Market API unavailable');
    const data = await res.json();
    cachedMarket = { data, ts: Date.now() };
    return data;
}

function getCurrentMode() {
    if (htmlEl.classList.contains('market-mode')) return 'market';
    if (htmlEl.classList.contains('dark')) return 'dark';
    return 'light';
}

function applyThemeClasses(mode, marketData = null, notify = true) {
    htmlEl.classList.remove('dark', 'market-mode', 'market-up', 'market-down');

    if (mode === 'light') {
        localStorage.setItem('theme', 'light');
        if (notify) {
            playThemeSwitchSound(false);
        }
    } else if (mode === 'dark') {
        htmlEl.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        if (notify) {
            playThemeSwitchSound(true);
        }
    } else if (mode === 'market') {
        htmlEl.classList.add('dark', 'market-mode');
        localStorage.setItem('theme', 'market');

        if (marketData) {
            htmlEl.classList.add(marketData.isUp ? 'market-up' : 'market-down');
            if (notify) {
                playMarketBellSound(marketData.isUp);
                const arrow = marketData.isUp ? '▲' : '▼';
                const sign = marketData.changePercent >= 0 ? '+' : '';
                showToast(`${marketData.symbol} ${arrow} ${sign}${marketData.changePercent}%`);
            }
        } else {
            // Fallback for local Live Server where /api/market returns 404
            htmlEl.classList.add('market-up');
            if (notify) {
                playMarketBellSound(true);
            }
        }
    }

    notifyThemeChange();
}

function runWithTransition(event, updateFn) {
    const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof document.startViewTransition !== 'function') {
        updateFn();
        return;
    }

    const themeToggleBtn = document.getElementById('themeToggleBtn');
    let x = window.innerWidth - 36;
    let y = 28;
    if (event && typeof event.clientX === 'number' && event.clientX > 0) {
        x = event.clientX;
        y = event.clientY;
    } else if (themeToggleBtn) {
        const rect = themeToggleBtn.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
    }

    const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
    );

    isThemeTransitioning = true;
    htmlEl.classList.add('theme-transitioning');

    const transition = document.startViewTransition(() => {
        updateFn();
    });

    transition.ready
        .then(() => {
            const timing = {
                duration: 750,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            };

            document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${endRadius}px at ${x}px ${y}px)`,
                    ],
                    filter: ['blur(8px)', 'blur(0px)'],
                    opacity: [0.75, 1],
                },
                {
                    ...timing,
                    pseudoElement: '::view-transition-new(root)',
                }
            );

            document.documentElement.animate(
                {
                    filter: ['blur(0px)', 'blur(4px)'],
                    opacity: [1, 0.88],
                },
                {
                    ...timing,
                    pseudoElement: '::view-transition-old(root)',
                }
            );
        })
        .catch(() => { });

    transition.finished.finally(() => {
        htmlEl.classList.remove('theme-transitioning');
        isThemeTransitioning = false;
    });
}

export async function toggleTheme(event) {
    if (isThemeTransitioning) return;
    userOverrodeTheme = true;

    const current = getCurrentMode();
    const next = current === 'light' ? 'dark' : current === 'dark' ? 'market' : 'light';

    let marketData = null;
    if (next === 'market') {
        try {
            marketData = await fetchMarketStatus();
        } catch {
            marketData = null;
        }
    }

    runWithTransition(event, () => applyThemeClasses(next, marketData, true));
}

export function initTheme() {
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', (e) => toggleTheme(e));
    }

    // Warm the NIFTY 50 cache in the background so the toggle ripple is instant
    fetchMarketStatus().catch(() => { });

    // Restore saved theme on load
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
        userOverrodeTheme = true;
        applyThemeClasses(saved, null, false);
    } else if (saved === 'market') {
        userOverrodeTheme = true;
        fetchMarketStatus()
            .then((data) => applyThemeClasses('market', data, false))
            .catch(() => applyThemeClasses('market', null, false));
    }

    if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleSystemThemeChange = (e) => {
            if (userOverrodeTheme) return;
            htmlEl.classList.toggle('dark', e.matches);
            notifyThemeChange();
        };
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleSystemThemeChange);
        }
    }

    document.addEventListener('keydown', (e) => {
        const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) {
            return;
        }
        if (e.key === 't' || e.key === 'T') {
            if (e.repeat) return;
            toggleTheme();
        }
    });
}