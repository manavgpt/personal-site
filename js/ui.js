import { PROJECTS } from './data.js';
import { toggleTheme } from './theme.js';
import { playStarshipTakeoffAudio } from './audio.js';

let toastTimeout = null;
let focusSectionRef = null;
let toggleBlueprintRef = null;

export function showToast(message) {
    const toastEl = document.getElementById('toast');
    const toastText = document.getElementById('toastText');
    if (!toastEl || !toastText) return;

    clearTimeout(toastTimeout);
    toastText.textContent = message;
    toastEl.classList.remove('opacity-0', 'translate-y-2');
    toastEl.classList.add('opacity-100', 'translate-y-0');

    toastTimeout = setTimeout(() => {
        toastEl.classList.remove('opacity-100', 'translate-y-0');
        toastEl.classList.add('opacity-0', 'translate-y-2');
    }, 2400);
}

export function openModal({ kicker, title, html, footerNote }) {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalPanel = document.getElementById('modalPanel');
    const modalKicker = document.getElementById('modalKicker');
    const modalHeading = document.getElementById('modalHeading');
    const modalContent = document.getElementById('modalContent');
    const modalFooterNote = document.getElementById('modalFooterNote');

    if (!modalOverlay || !modalPanel) return;
    if (modalKicker) modalKicker.textContent = kicker;
    if (modalHeading) modalHeading.textContent = title;
    if (modalContent) modalContent.innerHTML = html;
    if (modalFooterNote) modalFooterNote.textContent = footerNote || 'manav.here';

    modalOverlay.classList.remove('hidden');
    modalOverlay.classList.add('flex');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
        modalOverlay.classList.remove('opacity-0');
        modalPanel.classList.remove('scale-95', 'opacity-0');
        modalPanel.classList.add('scale-100', 'opacity-100');
    });
}

export function closeModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalPanel = document.getElementById('modalPanel');
    if (!modalOverlay || !modalPanel) return;

    modalOverlay.classList.add('opacity-0');
    modalPanel.classList.remove('scale-100', 'opacity-100');
    modalPanel.classList.add('scale-95', 'opacity-0');
    document.body.style.overflow = '';

    setTimeout(() => {
        modalOverlay.classList.add('hidden');
        modalOverlay.classList.remove('flex');
    }, 200);
}

export function initModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalDoneBtn = document.getElementById('modalDoneBtn');

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay && !modalOverlay.classList.contains('hidden')) {
            closeModal();
        }
    });

    document.addEventListener('click', (e) => {
        const mockEl = e.target.closest('[data-mock-action]');
        if (!mockEl) return;
        e.preventDefault();
        showToast(mockEl.dataset.mockAction);
    });
}

export function initResumeAndCopy() {
    const resumeBtn = document.getElementById('resumeBtn');
    if (resumeBtn) {
        resumeBtn.addEventListener('click', () => {
            openModal({
                kicker: 'DOCUMENT PREVIEW · UPDATED NOV 2026',
                title: 'Manav Chaudhari',
                footerNote: 'Manav_Chaudhari_Resume.pdf · 1 page',
                html: `
                    <div class="p-4 rounded-lg border theme-border theme-surface space-y-3 text-[13px]">
                        <div class="flex items-center justify-between flex-wrap gap-2 pb-2 border-b theme-border">
                            <span class="font-semibold text-[var(--text)]">B.Tech Computer Science (Systems Track)</span>
                            <span class="font-mono text-[12px] text-[var(--muted)]">GPA 9.28 / 10.00</span>
                        </div>
                        <p><strong class="text-[var(--text)]">Core Focus:</strong> Distributed Systems, Backend Architecture, AI Retrieval Pipelines, Web Performance.</p>
                        <p><strong class="text-[var(--text)]">Recent Roles:</strong> Core Systems SWE @ Boston Dynamics · Full-Stack Intern @ Databricks.</p>
                        <p><strong class="text-[var(--text)]">Highlights:</strong> Built PulseDB (64k events/sec Go log engine) &amp; Vektor (1.4k+ star Rust semantic code search).</p>
                    </div>
                    <div class="flex items-center justify-end gap-3 pt-2">
                        <button type="button" data-mock-action="Downloading Manav_Chaudhari_Resume.pdf" class="px-3.5 py-2 rounded-lg font-mono text-xs cursor-pointer transition-opacity hover:opacity-90" style="background-color: var(--text); color: var(--bg);">
                            Download PDF ↓
                        </button>
                    </div>
                `,
            });
        });
    }

    // Wire proxy triggers (e.g., Hero "Resume ↗" button -> #resumeBtn)
    document.querySelectorAll('[data-proxy-click]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.proxyClick;
            if (targetId) document.getElementById(targetId)?.click();
        });
    });

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailIcon = document.getElementById('copyEmailIcon');
    if (copyEmailBtn && copyEmailIcon) {
        const copyIconSvg = copyEmailIcon.innerHTML;
        const checkIconSvg = `
            <svg class="w-3 h-3" style="color: var(--accent);" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;
        let copyResetTimer = null;

        copyEmailBtn.addEventListener('click', () => {
            const markCopied = () => {
                clearTimeout(copyResetTimer);
                copyEmailIcon.innerHTML = checkIconSvg;
                copyEmailBtn.setAttribute('aria-label', 'Email copied');
                showToast('Copied hello@manav.here');
                copyResetTimer = setTimeout(() => {
                    copyEmailIcon.innerHTML = copyIconSvg;
                    copyEmailBtn.setAttribute('aria-label', 'Copy email address');
                }, 1800);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText('hello@manav.here').then(markCopied).catch(markCopied);
            } else {
                markCopied();
            }
        });
    }
}

/* ---------------------------------------------------------------------
 * 13. INTERSECTION OBSERVERS: SCROLL-REVEAL & DESKTOP SCROLL-SPY RAIL
 * ------------------------------------------------------------------- */
export function initObservers() {
    const revealEls = document.querySelectorAll('.reveal');

    if (typeof IntersectionObserver === 'function') {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
        );

        revealEls.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.95) {
                el.classList.add('is-visible');
            } else {
                revealObserver.observe(el);
            }
        });
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    const sections = ['hero', 'projects', 'experience', 'stack', 'notes', 'reads', 'connect'];
    const spyLinks = document.querySelectorAll('.spy-link');
    const mobileSpyWrap = document.getElementById('mobileSpyWrap');
    const mobileSpyBtn = document.getElementById('mobileSpyBtn');
    const mobileSpyMenu = document.getElementById('mobileSpyMenu');
    const mobileSpyLabel = document.getElementById('mobileSpyLabel');
    const mobileSpyChevron = document.getElementById('mobileSpyChevron');
    const mobileSpyLinks = document.querySelectorAll('.mobile-spy-link');
    const spyIndicator = document.getElementById('spyIndicator');
    const primaryNavLinks = document.querySelectorAll('nav[aria-label="Primary Navigation"] a[href^="#"]');

    function moveSpyIndicator(activeLink) {
        if (!spyIndicator || !activeLink) return;
        const barHeight = spyIndicator.offsetHeight || 18;
        const targetY = activeLink.offsetTop + (activeLink.offsetHeight - barHeight) / 2;
        spyIndicator.style.transform = `translateY(${targetY}px)`;
        spyIndicator.style.opacity = '1';
    }

    const SECTION_LABELS = {
        hero: '00 / Intro',
        projects: '01 / Projects',
        experience: '02 / Experience',
        stack: '03 / Stack',
        notes: '04 / Notes',
        reads: '05 / Reads',
        connect: '06 / Connect',
    };

    function setMobileMenuOpen(open) {
        if (!mobileSpyMenu || !mobileSpyBtn) return;
        mobileSpyMenu.classList.toggle('hidden', !open);
        mobileSpyBtn.setAttribute('aria-expanded', String(open));
        if (mobileSpyChevron) {
            mobileSpyChevron.style.transform = open ? 'rotate(180deg)' : '';
        }
    }

    if (mobileSpyBtn && mobileSpyMenu) {
        mobileSpyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !mobileSpyMenu.classList.contains('hidden');
            setMobileMenuOpen(!isOpen);
        });

        document.addEventListener('click', (e) => {
            if (mobileSpyWrap && !mobileSpyWrap.contains(e.target)) {
                setMobileMenuOpen(false);
            }
        });
    }

    // Single source of truth for side rail, top navbar, mobile pill & aria-current
    function setActiveSpy(id) {
        let activeLink = null;

        // Desktop rail
        spyLinks.forEach((link) => {
            const isMatch = link.dataset.spy === id;
            link.classList.toggle('is-active', isMatch);
            link.style.color = isMatch ? 'var(--text)' : 'var(--muted)';
            if (isMatch) {
                link.setAttribute('aria-current', 'true');
                activeLink = link;
            } else {
                link.removeAttribute('aria-current');
            }
        });

        // Top navbar active state
        primaryNavLinks.forEach((a) => {
            const isMatch = a.getAttribute('href') === `#${id}`;
            a.classList.toggle('is-nav-active', isMatch);
            if (isMatch) {
                a.setAttribute('aria-current', 'true');
            } else {
                a.removeAttribute('aria-current');
            }
        });

        // Glide the single accent indicator bar to the active section
        if (activeLink) moveSpyIndicator(activeLink);

        // Mobile floating pill + active dot
        if (mobileSpyLabel && SECTION_LABELS[id]) {
            mobileSpyLabel.textContent = SECTION_LABELS[id];
        }
        mobileSpyLinks.forEach((link) => {
            const isMatch = link.dataset.mobileSpy === id;
            const dot = link.querySelector('.mobile-spy-dot');
            link.style.color = isMatch ? 'var(--text)' : 'var(--muted)';
            if (isMatch) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
            if (dot) {
                dot.style.backgroundColor = isMatch ? 'var(--accent)' : 'transparent';
            }
        });
    }

    if (typeof IntersectionObserver === 'function') {
        const spyObserver = new IntersectionObserver(
            (entries) => {
                if (document.body.classList.contains('is-focused-view')) return;
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveSpy(entry.target.id);
                    }
                });
            },
            { rootMargin: '-22% 0px -65% 0px', threshold: 0 }
        );

        sections.forEach((id) => {
            const el = document.getElementById(id);
            if (el) spyObserver.observe(el);
        });
    }

    // Ensure scrolling all the way back to the top always re-selects About/Intro
    window.addEventListener(
        'scroll',
        () => {
            if (document.body.classList.contains('is-focused-view')) return;
            if (window.scrollY < 40) {
                setActiveSpy('hero');
            }
        },
        { passive: true }
    );

    setActiveSpy('hero');

    // Cursor-tracking radial border glow on project cards
    const projectsGrid = document.getElementById('projectsGrid');
    if (projectsGrid && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        projectsGrid.addEventListener('pointermove', (e) => {
            const card = e.target.closest('#projectsGrid > *');
            if (!card) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    }

    // Hover-to-reveal Live IST Clock on Hero Location
    const locationClock = document.getElementById('locationClock');
    const istClockText = document.getElementById('istClockText');
    const istStatusDot = document.getElementById('istStatusDot');

    if (locationClock && istClockText) {
        const istFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });

        let clockTimer = null;

        const updateIstClock = () => {
            const now = new Date();
            const timeStr = istFormatter.format(now);
            istClockText.textContent = `${timeStr} IST`;

            if (istStatusDot) {
                const istHour = Number(timeStr.slice(0, 2));
                const isNight = istHour >= 0 && istHour < 8;
                istStatusDot.classList.toggle('is-night', isNight);
            }
        };

        const startClock = () => {
            updateIstClock();
            if (!clockTimer) clockTimer = setInterval(updateIstClock, 1000);
        };

        const stopClock = () => {
            if (locationClock.classList.contains('is-clock-open')) return;
            clearInterval(clockTimer);
            clockTimer = null;
        };

        locationClock.addEventListener('mouseenter', startClock);
        locationClock.addEventListener('mouseleave', stopClock);
        locationClock.addEventListener('focus', startClock);
        locationClock.addEventListener('blur', stopClock);

        // Mobile tap-to-toggle support
        locationClock.addEventListener('click', () => {
            const isOpen = locationClock.classList.toggle('is-clock-open');
            if (isOpen) startClock();
            else stopClock();
        });
    }

    // Hybrid Focused Section View on Navbar Click
    const brandHomeLink = document.querySelector('a[aria-label="Manav Chaudhari Home"]');
    const mainSections = document.querySelectorAll('main > section[id]');

    function showAllSections(updateHash = true) {
        document.body.classList.remove('is-focused-view');
        mainSections.forEach((sec) => sec.classList.remove('is-focused-section'));
        setActiveSpy('hero');
        if (updateHash && location.hash) {
            history.pushState(null, '', location.pathname + location.search);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function focusSection(id, updateHash = true) {
        const target = document.getElementById(id);
        if (!target) return;

        if (id === 'hero') {
            showAllSections(updateHash);
            return;
        }

        document.body.classList.add('is-focused-view');
        mainSections.forEach((sec) => {
            const isTarget = sec.id === id;
            sec.classList.toggle('is-focused-section', isTarget);
            if (isTarget) sec.classList.add('is-visible');
        });

        setActiveSpy(id);
        if (updateHash) {
            history.pushState({ focused: id }, '', `#${id}`);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    focusSectionRef = focusSection;

    primaryNavLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const id = link.getAttribute('href').slice(1);
            focusSection(id, true);
        });
    });

    mobileSpyLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const id = link.dataset.mobileSpy;
            setMobileMenuOpen(false);
            focusSection(id, true);
        });
    });

    if (brandHomeLink) {
        brandHomeLink.addEventListener('click', (e) => {
            e.preventDefault();
            showAllSections(true);
        });
    }

    window.addEventListener('popstate', () => {
        const id = location.hash ? location.hash.slice(1) : 'hero';
        focusSection(id, false);
    });

    // Live Blueprint / X-Ray DOM & Canvas Inspector
    let bpHud = null;
    let bpCrossX = null;
    let bpCrossY = null;
    let bpBox = null;
    let bpTag = null;
    let bpActive = false;

    function updateBlueprintSections() {
        document.querySelectorAll('main > section[id]').forEach((sec) => {
            const rect = sec.getBoundingClientRect();
            const nodes = sec.querySelectorAll('*').length;
            sec.dataset.bpMeta = `#${sec.id} · ${Math.round(rect.width)}×${Math.round(rect.height)} · ${nodes} nodes`;
        });
    }

    function ensureBpHud() {
        if (bpHud) return;
        bpHud = document.createElement('div');
        bpHud.className = 'bp-hud';
        bpHud.setAttribute('aria-hidden', 'true');
        bpHud.innerHTML = `
            <div class="bp-cross-x"></div>
            <div class="bp-cross-y"></div>
            <div class="bp-box"></div>
            <div class="bp-tag"></div>
        `;
        document.body.appendChild(bpHud);
        bpCrossX = bpHud.querySelector('.bp-cross-x');
        bpCrossY = bpHud.querySelector('.bp-cross-y');
        bpBox = bpHud.querySelector('.bp-box');
        bpTag = bpHud.querySelector('.bp-tag');
    }

    function onBpMove(e) {
        if (!bpHud) return;
        bpCrossX.style.transform = `translate3d(0, ${e.clientY}px, 0)`;
        bpCrossY.style.transform = `translate3d(${e.clientX}px, 0, 0)`;

        const el = e.target;
        if (!el || el === document.body || el === document.documentElement) {
            bpBox.style.opacity = '0';
            bpTag.style.opacity = '0';
            return;
        }

        const rect = el.getBoundingClientRect();
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';

        bpBox.style.opacity = '1';
        bpBox.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
        bpBox.style.width = `${rect.width}px`;
        bpBox.style.height = `${rect.height}px`;

        const extra =
            tag === 'canvas'
                ? ` · buf ${el.width}×${el.height}`
                : ` · x:${Math.round(rect.left)} y:${Math.round(rect.top + window.scrollY)}`;

        bpTag.style.opacity = '1';
        bpTag.innerHTML = `<em>${tag}${id}</em> · ${w}×${h}px${extra}`;

        const tagW = bpTag.offsetWidth || 180;
        const tx = Math.min(window.innerWidth - tagW - 10, Math.max(10, e.clientX + 14));
        const ty = e.clientY > 44 ? e.clientY - 30 : e.clientY + 16;
        bpTag.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }

    function toggleBlueprint() {
        bpActive = document.body.classList.toggle('is-blueprint');
        if (bpActive) {
            ensureBpHud();
            updateBlueprintSections();
            window.addEventListener('pointermove', onBpMove, { passive: true });
            window.addEventListener('resize', updateBlueprintSections);
            showToast('X-Ray inspector: ON');
        } else {
            window.removeEventListener('pointermove', onBpMove);
            window.removeEventListener('resize', updateBlueprintSections);
            showToast('X-Ray inspector: OFF');
        }
    }
    toggleBlueprintRef = toggleBlueprint;

    // Deterministic 0–6, G & Esc Keyboard Shortcuts
    const KEY_SECTION_MAP = {
        '0': 'hero',
        '1': 'projects',
        '2': 'experience',
        '3': 'stack',
        '4': 'notes',
        '5': 'reads',
        '6': 'connect',
    };

    document.addEventListener('keydown', (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;

        const modalOpen = !document.getElementById('modalOverlay')?.classList.contains('hidden');
        const cmdOpen = !document.getElementById('cmdOverlay')?.classList.contains('hidden');
        if (modalOpen || cmdOpen) return;

        if (e.key === 'Escape' && document.body.classList.contains('is-focused-view')) {
            e.preventDefault();
            showAllSections(true);
            return;
        }

        if (e.key.toLowerCase() === 'g') {
            e.preventDefault();
            toggleBlueprint();
            return;
        }

        const targetId = KEY_SECTION_MAP[e.key];
        if (targetId) {
            e.preventDefault();
            focusSection(targetId, true);
        }
    });
}


/* ---------------------------------------------------------------------
 * 14. DYNAMIC FAVICON CONTROLLER (ROBUST DOM-REPLACEMENT SWAP)
 * ------------------------------------------------------------------- */
export function initDynamicFavicon() {
    // DISABLED: the active/inactive favicon swap relied on images/active.webp, images/inactive.webp
    // and a setFavicon() helper that were removed in the "replace name with initial" refactor.
    // The static <link id="favicon"> in index.html is used instead.
}


/* ---------------------------------------------------------------------
 * 17. MORPHING NAVBAR SCROLL CONTROLLER (FULL-WIDTH -> FLOATING)
 * ------------------------------------------------------------------- */
export function initMorphingNavbar() {
    const navWrap = document.getElementById('siteNavWrap');
    const topBlur = document.querySelector('.progressive-blur-top');
    const bottomBlur = document.querySelector('.progressive-blur-bottom');
    if (!navWrap) return;

    let lastScrolled = null;
    let lastAtBottom = null;

    function updateNavState() {
        const isScrolled = window.scrollY > 8;
        if (isScrolled !== lastScrolled) {
            lastScrolled = isScrolled;
            navWrap.classList.toggle('is-scrolled', isScrolled);
            if (topBlur) topBlur.classList.toggle('is-hidden', !isScrolled);
        }

        if (bottomBlur) {
            const distFromBottom =
                document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
            const isAtBottom = distFromBottom < 140;
            if (isAtBottom !== lastAtBottom) {
                lastAtBottom = isAtBottom;
                bottomBlur.classList.toggle('is-hidden', isAtBottom);
            }
        }
    }

    window.addEventListener('scroll', updateNavState, { passive: true });
    window.addEventListener('resize', updateNavState, { passive: true });
    updateNavState();
}

/* ---------------------------------------------------------------------
 * 18C. COMMAND PALETTE (⌘K / Ctrl+K) — GROUPED SITE EXPLORER
 * ------------------------------------------------------------------- */
export function initCommandPalette(openProjectModal) {
    const overlay = document.getElementById('cmdOverlay');
    const panel = document.getElementById('cmdPanel');
    const input = document.getElementById('cmdInput');
    const listEl = document.getElementById('cmdList');
    const triggerBtn = document.getElementById('cmdPaletteBtn');
    if (!overlay || !panel || !input || !listEl) return;

    let activeIdx = 0;
    let filtered = [];

    const go = (id) => {
        if (focusSectionRef) {
            focusSectionRef(id, true);
        } else {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const ICONS = {
        nav: `<svg class="w-3.5 h-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
        project: `<svg class="w-3.5 h-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>`,
        action: `<svg class="w-3.5 h-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    };

    const COMMANDS = [
        // 1. Navigate (mirrors 0–6 deterministic shortcuts)
        { group: 'Navigate', icon: ICONS.nav, label: 'Full Portfolio (Overview)', keywords: 'home intro about', kbd: '0', run: () => go('hero') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Projects', keywords: 'work code builds', kbd: '1', run: () => go('projects') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Experience', keywords: 'career jobs roles', kbd: '2', run: () => go('experience') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Tech Stack', keywords: 'tools languages', kbd: '3', run: () => go('stack') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Technical Notes', keywords: 'writing blog articles', kbd: '4', run: () => go('notes') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Reading Bookshelf', keywords: 'books snow', kbd: '5', run: () => go('reads') },
        { group: 'Navigate', icon: ICONS.nav, label: 'Socials & Contact', keywords: 'email github twitter', kbd: '6', run: () => go('connect') },

        // 2. Dynamic Projects (auto-populated from data.js)
        ...PROJECTS.map((p) => ({
            group: 'Projects',
            icon: ICONS.project,
            label: p.title,
            sub: p.tagline,
            keywords: `${p.category} ${(p.tags || []).join(' ')}`,
            kbd: '↵',
            run: () => openProjectModal && openProjectModal(p.id),
        })),

        // 3. System & Actions
        {
            group: 'System',
            icon: ICONS.action,
            label: 'Toggle X-Ray DOM Inspector',
            keywords: 'blueprint grid caliper debug',
            kbd: 'G',
            run: () => toggleBlueprintRef && toggleBlueprintRef(),
        },
        {
            group: 'System',
            icon: ICONS.action,
            label: 'Toggle Light / Dark / Market Theme',
            keywords: 'dark mode light market appearance',
            kbd: 'T',
            run: () => toggleTheme(),
        },
        {
            group: 'System',
            icon: ICONS.action,
            label: 'Copy Email Address',
            sub: 'hello@manav.here',
            keywords: 'mail contact clipboard',
            kbd: '↵',
            run: () => document.getElementById('copyEmailBtn')?.click(),
        },
        {
            group: 'System',
            icon: ICONS.action,
            label: 'Open Resume Preview',
            keywords: 'cv pdf download',
            kbd: '↵',
            run: () => document.getElementById('resumeBtn')?.click(),
        },
    ];

    function renderList() {
        const q = input.value.trim().toLowerCase();
        filtered = q
            ? COMMANDS.filter((c) =>
                `${c.label} ${c.sub || ''} ${c.group} ${c.keywords || ''}`.toLowerCase().includes(q)
            )
            : COMMANDS;

        if (activeIdx >= filtered.length) activeIdx = 0;

        if (!filtered.length) {
            listEl.innerHTML = `<div class="px-3 py-8 text-center font-mono text-xs text-[var(--muted)]">No matching commands for "${q}"</div>`;
            return;
        }

        let html = '';
        let lastGroup = '';

        filtered.forEach((cmd, i) => {
            if (cmd.group !== lastGroup) {
                lastGroup = cmd.group;
                html += `<div class="cmd-group-label">${cmd.group}</div>`;
            }
            const subHtml = cmd.sub
                ? `<span class="text-[12px] text-[var(--muted)] truncate hidden sm:inline">— ${cmd.sub}</span>`
                : '';
            html += `
                <button type="button" data-cmd-idx="${i}" role="option" aria-selected="${i === activeIdx}" class="cmd-item">
                    <span class="flex items-center gap-2.5 min-w-0">
                        ${cmd.icon}
                        <span class="text-[13px] font-medium truncate">${cmd.label}</span>
                        ${subHtml}
                    </span>
                    <kbd class="cmd-kbd">${cmd.kbd}</kbd>
                </button>
            `;
        });

        listEl.innerHTML = html;

        const activeBtn = listEl.querySelector(`[data-cmd-idx="${activeIdx}"]`);
        if (activeBtn) activeBtn.scrollIntoView({ block: 'nearest' });
    }

    function openPalette() {
        input.value = '';
        activeIdx = 0;
        renderList();
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => {
            overlay.classList.remove('opacity-0');
            panel.classList.remove('scale-95', 'opacity-0');
            panel.classList.add('scale-100', 'opacity-100');
            input.focus();
        });
    }

    function closePalette() {
        if (overlay.classList.contains('hidden')) return;
        overlay.classList.add('opacity-0');
        panel.classList.remove('scale-100', 'opacity-100');
        panel.classList.add('scale-95', 'opacity-0');
        document.body.style.overflow = '';
        setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
        }, 180);
    }

    function runCommand(idx) {
        const cmd = filtered[idx];
        if (!cmd) return;
        closePalette();
        setTimeout(() => cmd.run(), 190);
    }

    if (triggerBtn) triggerBtn.addEventListener('click', openPalette);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closePalette();
    });

    listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cmd-idx]');
        if (btn) runCommand(Number(btn.dataset.cmdIdx));
    });

    input.addEventListener('input', () => {
        activeIdx = 0;
        renderList();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % Math.max(1, filtered.length);
            renderList();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIdx = (activeIdx - 1 + filtered.length) % Math.max(1, filtered.length);
            renderList();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            runCommand(activeIdx);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closePalette();
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (overlay.classList.contains('hidden')) openPalette();
            else closePalette();
        }
    });
}

export function initQuoteRotator(intervalMs = 6000) {
    const container = document.getElementById('quoteRotator');
    if (!container) return;

    const items = Array.from(container.querySelectorAll('.quote-item'));
    if (items.length < 2) return;

    let current = 0;
    let timer = null;
    let rollTimer = null;

    items.forEach((item, i) => {
        item.style.transform = '';
        item.classList.toggle('is-active', i === 0);
        item.classList.remove('is-exiting', 'is-resetting');
    });

    const rollNext = () => {
        const prev = items[current];
        current = (current + 1) % items.length;
        const next = items[current];

        container.classList.add('is-rolling');
        clearTimeout(rollTimer);
        rollTimer = setTimeout(() => {
            container.classList.remove('is-rolling');
        }, 650);

        prev.classList.remove('is-active');
        prev.classList.add('is-exiting');

        next.classList.remove('is-exiting', 'is-resetting');
        next.classList.add('is-active');

        setTimeout(() => {
            prev.classList.add('is-resetting');
            prev.classList.remove('is-exiting');
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    prev.classList.remove('is-resetting');
                });
            });
        }, 1350);
    };

    const start = () => {
        clearInterval(timer);
        timer = setInterval(rollNext, intervalMs);
    };

    const stop = () => clearInterval(timer);

    container.addEventListener('mouseenter', stop);
    container.addEventListener('mouseleave', start);
    container.addEventListener('click', () => {
        rollNext();
        start();
    });

    start();
}

export function initLiveActivity() {
    const DISCORD_ID = '1576614576190128258';
    const wrapper = document.getElementById('liveActivity');
    const iconEl = document.getElementById('activityIcon');
    const dotEl = document.getElementById('activityDot');
    const titleEl = document.getElementById('activityTitle');
    const subEl = document.getElementById('activitySub');
    const handleEl = document.getElementById('discordHandle');

    if (!wrapper || DISCORD_ID === 'YOUR_DISCORD_ID_HERE') return;

    const statusColors = {
        online: 'bg-emerald-500',
        idle: 'bg-amber-400',
        dnd: 'bg-rose-500',
        offline: 'bg-zinc-500',
    };

    // Map app names / Discord activity types to clean icons
    const ICONS = {
        laptop: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
        code: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
        music: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
        video: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
        ai: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
        note: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
        x: `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
        github: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
        activity: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    };

    const getIcon = (activity, isSpotify) => {
        if (isSpotify) return ICONS.music;
        if (!activity) return ICONS.laptop;
        const name = activity.name.toLowerCase();
        if (name.includes('code') || name.includes('cursor')) return ICONS.code;
        if (name.includes('gemini') || name.includes('chatgpt')) return ICONS.ai;
        if (name.includes('notion')) return ICONS.note;
        if (name.includes('apple music') || name.includes('spotify')) return ICONS.music;
        if (name.includes('youtube') || name.includes('netflix')) return ICONS.video;
        if (name.includes('x.com') || name.includes('twitter')) return ICONS.x;
        if (name.includes('github')) return ICONS.github;
        if (activity.type === 3) return ICONS.video;
        if (activity.type === 2) return ICONS.music;
        return ICONS.activity;
    };

    const BLOCKED_APPS = ['whatsapp', 'messages'];

    const render = (data) => {
        if (!data) return;

        const status = data.discord_status || 'offline';
        const dotColor = statusColors[status] || statusColors.offline;
        dotEl.className = `relative inline-flex rounded-full h-2 w-2 ${dotColor}`;

        if (data.discord_user?.username && handleEl) {
            handleEl.textContent = `@${data.discord_user.username}`;
        }

        // Ignore custom status (type 4) and blocked apps
        const activity = (data.activities || []).find(
            (a) => a.type !== 4 && !BLOCKED_APPS.includes(a.name.toLowerCase())
        );

        if (data.listening_to_spotify && data.spotify) {
            iconEl.innerHTML = getIcon(null, true);
            titleEl.textContent = data.spotify.song;
            subEl.textContent = `by ${data.spotify.artist}`;
        } else if (activity) {
            iconEl.innerHTML = getIcon(activity, false);
            titleEl.textContent = activity.name;
            const parts = [activity.details, activity.state].filter(Boolean);
            subEl.textContent = parts.join(' · ') || 'Active now';
        } else {
            iconEl.innerHTML = ICONS.laptop;
            titleEl.textContent = status === 'offline' ? 'Offline' : 'Online on Mac';
            subEl.textContent = status === 'offline' ? 'Away from keyboard' : 'Chilling / browsing';
        }

        wrapper.classList.remove('opacity-0');
    };

    // Real-time WebSocket connection to Lanyard
    let ws;
    let heartbeat;

    const connect = () => {
        ws = new WebSocket('wss://api.lanyard.rest/socket');

        ws.onmessage = (event) => {
            const { op, t, d } = JSON.parse(event.data);

            // Op 1: Hello — start heartbeat & subscribe to your Discord ID
            if (op === 1) {
                clearInterval(heartbeat);
                heartbeat = setInterval(() => {
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(JSON.stringify({ op: 3 }));
                    }
                }, d.heartbeat_interval);

                ws.send(JSON.stringify({
                    op: 2,
                    d: { subscribe_to_id: DISCORD_ID },
                }));
            }

            // Op 0: Initial state or live presence update
            if (op === 0 && (t === 'INIT_STATE' || t === 'PRESENCE_UPDATE')) {
                render(d);
            }
        };

        ws.onclose = () => {
            clearInterval(heartbeat);
            setTimeout(connect, 5000); // auto-reconnect
        };
    };

    connect();
}
