'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileMenu();
    initAnchorScrolling();
    initScrollSpy();
    initCurrentYear();
    initProjectFilter();
    initStackFilter();
    initStackAndCertSearch();
    initTeachingToggle();
    initPublicationAbstracts();
    initCitationModal();
    initContactForm();
    initResumeProgress();
    initPillGliders();
    initMagneticButtons();
    initProjectVelocityTilt();
    initLiquidHeart();
    initCommandPalette();
    initSelectionGuard();
});

const REDUCED_MOTION_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const FINE_POINTER_MQ = window.matchMedia('(hover: hover) and (pointer: fine)');
const CHECK_SVG = '<svg class="btn-progress-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

let scrollAnimation = 0;

function cancelProgrammaticScroll() {
    if (scrollAnimation) cancelAnimationFrame(scrollAnimation);
    scrollAnimation = 0;
}

function scrollToElement(el, onComplete) {
    cancelProgrammaticScroll();
    const start = window.scrollY;
    const top = Math.max(0, Math.min(
        el.getBoundingClientRect().top + start - 80,
        document.documentElement.scrollHeight - window.innerHeight
    ));
    if (REDUCED_MOTION_MQ.matches || Math.abs(top - start) < 1) {
        window.scrollTo({ top, behavior: 'auto' });
        if (onComplete) onComplete();
        return;
    }

    const duration = Math.min(650, Math.max(240, Math.abs(top - start) * 0.35));
    let startTime = null;
    const tick = (time) => {
        if (REDUCED_MOTION_MQ.matches) {
            window.scrollTo({ top, behavior: 'auto' });
            scrollAnimation = 0;
            if (onComplete) onComplete();
            return;
        }
        if (startTime === null) startTime = time;
        const progress = Math.min((time - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        window.scrollTo({ top: start + (top - start) * eased, behavior: 'auto' });
        if (progress < 1) {
            scrollAnimation = requestAnimationFrame(tick);
        } else {
            scrollAnimation = 0;
            if (onComplete) onComplete();
        }
    };
    scrollAnimation = requestAnimationFrame(tick);
}

function initAnchorScrolling() {
    document.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href^="#"]');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
        const hash = link.getAttribute('href');
        if (hash.length < 2) return;
        let id;
        try {
            id = decodeURIComponent(hash.slice(1));
        } catch (e) {
            return;
        }
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        if (window.location.hash !== hash) history.pushState(null, '', hash);
        if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
            target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
        }
        target.focus({ preventScroll: true });
        scrollToElement(target);
    });

    window.addEventListener('wheel', cancelProgrammaticScroll, { passive: true });
    window.addEventListener('touchstart', cancelProgrammaticScroll, { passive: true });
    window.addEventListener('popstate', cancelProgrammaticScroll);
    window.addEventListener('keydown', (event) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
            cancelProgrammaticScroll();
        }
    });
}

function setButtonProgress(btn, state, labelHtml) {
    if (!btn) return;
    const labelEl = btn.querySelector('.btn-progress-label') || btn;
    btn.classList.remove('is-loading', 'is-done');
    if (state === 'loading') {
        btn.classList.add('is-loading');
        labelEl.textContent = labelHtml;
    } else if (state === 'done') {
        void btn.offsetWidth;
        btn.classList.add('is-done');
        labelEl.innerHTML = `${CHECK_SVG}<span>${labelHtml}</span>`;
    } else {
        labelEl.innerHTML = labelHtml;
    }
}

function attachPillGlider(container, activeSelector) {
    if (!container) return { update: () => {} };
    let glider = container.querySelector(':scope > .pill-glider');
    if (!glider) {
        glider = document.createElement('span');
        glider.className = 'pill-glider';
        glider.setAttribute('aria-hidden', 'true');
        container.prepend(glider);
    }
    container.classList.add('has-glider');

    const update = (instant = false) => {
        const active = container.querySelector(activeSelector);
        if (!active || active.offsetWidth === 0) {
            glider.style.opacity = '0';
            return;
        }
        if (instant) {
            const prev = glider.style.transition;
            glider.style.transition = 'none';
            glider.style.width = `${active.offsetWidth}px`;
            glider.style.height = `${active.offsetHeight}px`;
            glider.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
            glider.style.opacity = '1';
            void glider.offsetWidth;
            glider.style.transition = prev;
        } else {
            glider.style.width = `${active.offsetWidth}px`;
            glider.style.height = `${active.offsetHeight}px`;
            glider.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
            glider.style.opacity = '1';
        }
    };

    return { update };
}

let projectGliderCtrl = { update: () => {} };
let stackGliderCtrl = { update: () => {} };
let citeGliderCtrl = { update: () => {} };

function initPillGliders() {
    projectGliderCtrl = attachPillGlider(document.querySelector('#projects .filter-bar'), '.filter-btn.active');
    stackGliderCtrl = attachPillGlider(document.querySelector('.stack-filter-bar'), '.filter-btn.active');
    citeGliderCtrl = attachPillGlider(document.querySelector('.cite-tabs'), '.cite-tab.active');

    const syncAll = (instant = false) => {
        projectGliderCtrl.update(instant);
        stackGliderCtrl.update(instant);
        citeGliderCtrl.update(instant);
    };

    requestAnimationFrame(() => syncAll(true));
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => syncAll(true));
    }

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => syncAll(true));
    });
}

/* ─────────────────────────────────────────
   LIGHT / DARK THEME TOGGLE
───────────────────────────────────────── */
function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    const themeMeta = document.getElementById('themeColorMeta');

    const applyTheme = (theme) => {
        const next = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        if (themeMeta) {
            themeMeta.setAttribute('content', next === 'dark' ? '#161918' : '#fbfaf6');
        }
        if (toggleBtn) {
            const label = next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
            toggleBtn.setAttribute('aria-label', label);
            toggleBtn.setAttribute('title', label);
        }
    };

    const initial = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(initial);

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try {
                localStorage.setItem('theme', next);
            } catch (e) {
                // Ignore storage errors in restricted contexts
            }
        });
    }

    window.addEventListener('storage', (e) => {
        if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
            applyTheme(e.newValue);
        }
    });
}

/* ─────────────────────────────────────────
   UNIFIED HAMBURGER NAVIGATION MENU
───────────────────────────────────────── */
function initMobileMenu() {
    const hamburger = document.getElementById('navHamburger');
    const drawer = document.getElementById('mobileNavDrawer');
    if (!hamburger || !drawer) return;

    const closePaletteIfOpen = () => { if (typeof window.__closeCmdPalette === 'function') window.__closeCmdPalette(false); };

    let menuCloseTimer = null;
    const setMenuOpen = (open, immediate = false) => {
        hamburger.setAttribute('aria-expanded', String(open));
        if (menuCloseTimer) {
            clearTimeout(menuCloseTimer);
            menuCloseTimer = null;
        }
        if (open) {
            closePaletteIfOpen();
            drawer.removeAttribute('hidden');
            void drawer.offsetWidth;
            drawer.classList.add('is-open');
        } else {
            drawer.classList.remove('is-open');
            if (immediate) {
                drawer.setAttribute('hidden', '');
                return;
            }
            const delay = REDUCED_MOTION_MQ.matches ? 0 : 185;
            menuCloseTimer = setTimeout(() => {
                if (!drawer.classList.contains('is-open')) {
                    drawer.setAttribute('hidden', '');
                }
            }, delay);
        }
    };

    hamburger.addEventListener('click', () => {
        const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!isOpen);
    });

    drawer.querySelectorAll('a[data-mobile-nav-link]').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false, true));
    });

    window.addEventListener('resize', () => {
        if (!window.matchMedia('(max-width: 767px), (width < 768px)').matches) return;
        const focusWasInMenu = document.activeElement === hamburger || drawer.contains(document.activeElement);
        if (!drawer.hidden || hamburger.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false, true);
        }
        if (focusWasInMenu) {
            document.getElementById('cmdPaletteTrigger')?.focus({ preventScroll: true });
        }
    });

    document.addEventListener('click', (e) => {
        if (
            hamburger.getAttribute('aria-expanded') === 'true' &&
            !drawer.contains(e.target) &&
            !hamburger.contains(e.target)
        ) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            hamburger.focus();
        }
    });
}

/* ─────────────────────────────────────────
   SCROLL SPY (IntersectionObserver)
───────────────────────────────────────── */
function initScrollSpy() {
    const navLinks = document.querySelectorAll('[data-mobile-nav-link], [data-nav-link]');
    if (!navLinks.length || typeof IntersectionObserver !== 'function') return;

    const sectionIds = Array.from(new Set(
        Array.from(navLinks)
            .map((link) => link.getAttribute('href')?.slice(1))
            .filter(Boolean)
    ));

    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    if (!sections.length) return;

    const setActive = (id) => {
        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
    };

    const visibleMap = new Map();
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                visibleMap.set(entry.target.id, entry.intersectionRatio);
            } else {
                visibleMap.delete(entry.target.id);
            }
        });

        let bestId = null;
        let bestOrder = Infinity;
        visibleMap.forEach((_, id) => {
            const idx = sectionIds.indexOf(id);
            if (idx !== -1 && idx < bestOrder) {
                bestOrder = idx;
                bestId = id;
            }
        });

        if (bestId) {
            setActive(bestId);
        } else if (window.scrollY < 200) {
            navLinks.forEach((link) => link.classList.remove('active'));
        }
    }, {
        rootMargin: '-90px 0px -55% 0px',
        threshold: [0, 0.15, 0.4]
    });

    sections.forEach((sec) => observer.observe(sec));
}

/* ─────────────────────────────────────────
   CURRENT YEAR
───────────────────────────────────────── */
function initCurrentYear() {
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = String(new Date().getFullYear());
    }
}

/* ─────────────────────────────────────────
   PROJECT FILTER (INSTANT)
───────────────────────────────────────── */
function initProjectFilter() {
    const filterBtns = document.querySelectorAll('#projects .filter-btn[data-filter]');
    const projectItems = document.querySelectorAll('#projects .project-item-no-img');
    const tier1Block = document.getElementById('tier1Block');
    const tier2Block = document.getElementById('tier2Block');
    const tier1Grid = document.getElementById('featured-projects');
    const tier2Grid = document.getElementById('compact-projects');
    if (!filterBtns.length || !projectItems.length) return;

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filterValue = btn.dataset.filter;
            filterBtns.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });
            projectGliderCtrl.update();

            let tier1Count = 0;
            let tier2Count = 0;

            if (tier1Grid) {
                tier1Grid.classList.toggle('is-filtered', filterValue !== 'all');
            }

            projectItems.forEach((item) => {
                const categories = (item.dataset.category || '').toLowerCase().split(/\s+/).filter(Boolean);
                const matches = filterValue === 'all' || categories.includes(filterValue);
                if (matches) {
                    item.removeAttribute('hidden');
                    if (tier1Grid && tier1Grid.contains(item)) tier1Count++;
                    if (tier2Grid && tier2Grid.contains(item)) tier2Count++;
                } else {
                    item.setAttribute('hidden', '');
                }
            });

            if (tier1Block) {
                if (filterValue === 'all' || tier1Count > 0) tier1Block.removeAttribute('hidden');
                else tier1Block.setAttribute('hidden', '');
            }
            if (tier2Block) {
                if (filterValue === 'all' || tier2Count > 0) tier2Block.removeAttribute('hidden');
                else tier2Block.setAttribute('hidden', '');
            }
        });
    });
}

/* ─────────────────────────────────────────
   TECHNICAL STACK FILTER
───────────────────────────────────────── */
function initStackFilter() {
    const filterBtns = document.querySelectorAll('.stack-filter-bar .filter-btn[data-stack-filter]');
    const groups = document.querySelectorAll('#stackGrid .stack-group');
    if (!filterBtns.length || !groups.length) return;

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filterCat = btn.dataset.stackFilter;
            filterBtns.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });
            stackGliderCtrl.update();

            const searchInput = document.getElementById('stackSearchInput');
            if (searchInput && searchInput.value.trim()) {
                searchInput.dispatchEvent(new Event('input'));
            } else {
                groups.forEach((group) => {
                    const matches = filterCat === 'all' || group.dataset.category === filterCat;
                    if (matches) group.removeAttribute('hidden');
                    else group.setAttribute('hidden', '');
                });
            }
        });
    });
}

/* ─────────────────────────────────────────
   SEARCH EXPAND (STACK & CERTIFICATIONS)
───────────────────────────────────────── */
function initStackAndCertSearch() {
    const wrap = document.getElementById('stackSearchWrap');
    const toggle = document.getElementById('stackSearchToggle');
    const input = document.getElementById('stackSearchInput');
    const clearBtn = document.getElementById('stackSearchClear');
    const meta = document.getElementById('stackSearchMeta');
    const stackEmpty = document.getElementById('stackNoMatches');
    const certEmpty = document.getElementById('certNoMatches');
    const groups = document.querySelectorAll('#stackGrid .stack-group');
    const certs = document.querySelectorAll('#major-moocs .cert-card');
    if (!wrap || !toggle || !input) return;

    const getActiveStackCat = () => {
        const activeBtn = document.querySelector('.stack-filter-bar .filter-btn.active');
        return activeBtn ? (activeBtn.dataset.stackFilter || 'all') : 'all';
    };

    const setExpanded = (expanded, focusInput = false) => {
        wrap.setAttribute('data-expanded', String(expanded));
        toggle.setAttribute('aria-expanded', String(expanded));
        if (expanded && focusInput) {
            setTimeout(() => input.focus(), 60);
        }
    };

    const applySearch = () => {
        const q = input.value.trim().toLowerCase();
        if (clearBtn) {
            if (q) clearBtn.removeAttribute('hidden');
            else clearBtn.setAttribute('hidden', '');
        }

        const cat = getActiveStackCat();
        let skillMatches = 0;
        let certMatches = 0;

        groups.forEach((group) => {
            const catMatch = cat === 'all' || group.dataset.category === cat;
            const items = group.querySelectorAll('.stack-list li');
            let groupHits = 0;
            items.forEach((li) => {
                const match = !q || li.textContent.toLowerCase().includes(q);
                if (match && catMatch) {
                    li.removeAttribute('hidden');
                    groupHits++;
                    skillMatches++;
                } else if (match && !catMatch) {
                    li.removeAttribute('hidden');
                } else {
                    li.setAttribute('hidden', '');
                }
            });
            const showGroup = q ? (catMatch && groupHits > 0) : catMatch;
            if (showGroup) group.removeAttribute('hidden');
            else group.setAttribute('hidden', '');
        });

        certs.forEach((card) => {
            const match = !q || card.textContent.toLowerCase().includes(q);
            if (match) {
                card.removeAttribute('hidden');
                certMatches++;
            } else {
                card.setAttribute('hidden', '');
            }
        });

        if (stackEmpty) {
            if (q && skillMatches === 0) stackEmpty.removeAttribute('hidden');
            else stackEmpty.setAttribute('hidden', '');
        }
        if (certEmpty) {
            if (q && certMatches === 0) certEmpty.removeAttribute('hidden');
            else certEmpty.setAttribute('hidden', '');
        }
        if (meta) {
            if (q) {
                meta.textContent = `${skillMatches} skill${skillMatches === 1 ? '' : 's'} & ${certMatches} certification${certMatches === 1 ? '' : 's'} matching "${input.value.trim()}"`;
                meta.removeAttribute('hidden');
            } else {
                meta.setAttribute('hidden', '');
                meta.textContent = '';
            }
        }
        stackGliderCtrl.update();
    };

    toggle.addEventListener('click', () => {
        const isOpen = wrap.getAttribute('data-expanded') === 'true';
        if (!isOpen) {
            setExpanded(true, true);
        } else if (!input.value.trim()) {
            setExpanded(false, false);
        } else {
            input.focus();
        }
    });

    input.addEventListener('input', applySearch);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            applySearch();
            input.focus();
        });
    }

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            input.value = '';
            applySearch();
            setExpanded(false, false);
            toggle.focus();
        }
    });

    input.addEventListener('blur', () => {
        setTimeout(() => {
            if (!input.value.trim() && !wrap.contains(document.activeElement)) {
                setExpanded(false, false);
            }
        }, 120);
    });
}

/* ─────────────────────────────────────────
   TEACHING PORTFOLIO TOGGLE
───────────────────────────────────────── */
function initTeachingToggle() {
    const toggleBtn = document.getElementById('teachingToggleBtn');
    const coursesList = document.getElementById('teachingCoursesList');
    if (!toggleBtn || !coursesList) return;

    toggleBtn.addEventListener('click', () => {
        const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        const next = !expanded;
        toggleBtn.setAttribute('aria-expanded', String(next));
        const label = toggleBtn.querySelector('.toggle-label');
        if (label) label.textContent = next ? 'View Less' : 'View More';
        if (next) coursesList.removeAttribute('hidden');
        else coursesList.setAttribute('hidden', '');
    });
}

/* ─────────────────────────────────────────
   PUBLICATION ABSTRACT TOGGLES
───────────────────────────────────────── */
function initPublicationAbstracts() {
    document.querySelectorAll('.pub-abstract-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('aria-controls');
            const panel = targetId ? document.getElementById(targetId) : null;
            if (!panel) return;
            const expanded = btn.getAttribute('aria-expanded') === 'true';
            const next = !expanded;
            btn.setAttribute('aria-expanded', String(next));
            btn.textContent = next ? 'Hide Abstract' : 'Abstract';
            if (next) panel.removeAttribute('hidden');
            else panel.setAttribute('hidden', '');
        });
    });
}

/* ─────────────────────────────────────────
   SCHOLARS CITATION MODAL
───────────────────────────────────────── */
function initCitationModal() {
    const modal = document.getElementById('citeModal');
    const backdrop = document.getElementById('citeModalBackdrop');
    const closeBtn = document.getElementById('citeModalClose');
    const doneBtn = document.getElementById('citeDoneBtn');
    const copyBtn = document.getElementById('citeCopyBtn');
    const paperNameEl = document.getElementById('citePaperName');
    const previewCode = document.getElementById('citePreviewCode');
    const tabs = document.querySelectorAll('.cite-tab[data-cite-format]');
    const citeBtns = document.querySelectorAll('.pub-cite-btn[data-paper-id]');
    if (!modal || !previewCode || !citeBtns.length) return;

    const PAPERS = {
        halluchain: {
            title: 'HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines',
            bibtex: `@inproceedings{nair2026halluchain,
  author    = {Nair, Amrutha Muralidharan and Jacob, Sharon Susan and P S, Anusha and Jayakrishnan, Aswathy and Manoj, Ashvin and Nathan, Shreya V},
  title     = {HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines},
  booktitle = {2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE)},
  address   = {Ernakulam, India},
  month     = aug,
  year      = {2026},
  publisher = {IEEE},
  doi       = {10.1109/ICIMRBE70745.2026.11709899},
  url       = {https://ieeexplore.ieee.org/document/11709899}
}`,
            apa: `Nair, A. M., Jacob, S. S., P S, A., Jayakrishnan, A., Manoj, A., & Nathan, S. V. (2026). HalluChain: Measuring and controlling cascade hallucination propagation in multi-agent LLM pipelines. In 2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE). IEEE. https://doi.org/10.1109/ICIMRBE70745.2026.11709899`,
            chicago: `Nair, Amrutha Muralidharan, Sharon Susan Jacob, Anusha P S, Aswathy Jayakrishnan, Ashvin Manoj, and Shreya V Nathan. "HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines." In 2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE). Ernakulam, India: IEEE, 2026. https://doi.org/10.1109/ICIMRBE70745.2026.11709899.`,
            harvard: `Nair, A.M., Jacob, S.S., P S, A., Jayakrishnan, A., Manoj, A. and Nathan, S.V. (2026) 'HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines', 2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE), Ernakulam, India, 4–6 August. IEEE. doi:10.1109/ICIMRBE70745.2026.11709899.`
        },
        weed: {
            title: 'A Hybrid Transformer Model Approach for Precision Weed Detection',
            bibtex: `@inproceedings{krishnan2025hybrid,
  author    = {Krishnan, S. and Karuppasamypandiyan, M. and Manoj, Ashvin},
  title     = {A Hybrid Transformer Model Approach for Precision Weed Detection},
  booktitle = {2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS)},
  address   = {Ernakulam, India},
  year      = {2025},
  pages     = {1--7},
  publisher = {IEEE},
  doi       = {10.1109/ACCESS65134.2025.11135583},
  url       = {https://doi.org/10.1109/ACCESS65134.2025.11135583}
}`,
            apa: `Krishnan, S., Karuppasamypandiyan, M., & Manoj, A. (2025). A hybrid transformer model approach for precision weed detection. In 2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS) (pp. 1–7). IEEE. https://doi.org/10.1109/ACCESS65134.2025.11135583`,
            chicago: `Krishnan, S., M. Karuppasamypandiyan, and Ashvin Manoj. "A Hybrid Transformer Model Approach for Precision Weed Detection." In 2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS), 1–7. Ernakulam, India: IEEE, 2025. https://doi.org/10.1109/ACCESS65134.2025.11135583.`,
            harvard: `Krishnan, S., Karuppasamypandiyan, M. and Manoj, A. (2025) 'A Hybrid Transformer Model Approach for Precision Weed Detection', 2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS), Ernakulam, India, pp. 1–7. IEEE. doi:10.1109/ACCESS65134.2025.11135583.`
        }
    };

    let activePaperId = 'halluchain';
    let activeFormat = 'bibtex';
    let lastTrigger = null;

    const renderCitation = () => {
        const paper = PAPERS[activePaperId];
        if (!paper) return;
        if (paperNameEl) paperNameEl.textContent = paper.title;
        previewCode.textContent = paper[activeFormat] || paper.bibtex;
        tabs.forEach((tab) => {
            const isActive = tab.dataset.citeFormat === activeFormat;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-selected', String(isActive));
        });
        citeGliderCtrl.update();
    };

    let modalCloseTimer = null;
    const openModal = (paperId, triggerEl) => {
        if (typeof window.__closeCmdPalette === 'function') window.__closeCmdPalette(false);
        activePaperId = paperId;
        activeFormat = 'bibtex';
        lastTrigger = triggerEl || null;
        if (modalCloseTimer) {
            clearTimeout(modalCloseTimer);
            modalCloseTimer = null;
        }
        renderCitation();
        modal.removeAttribute('hidden');
        document.body.classList.add('modal-open');
        void modal.offsetWidth;
        modal.classList.add('is-open');
        requestAnimationFrame(() => citeGliderCtrl.update(true));
        if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
        modal.classList.remove('is-open');
        document.body.classList.remove('modal-open');
        const delay = REDUCED_MOTION_MQ.matches ? 0 : 195;
        modalCloseTimer = setTimeout(() => {
            if (!modal.classList.contains('is-open')) {
                modal.setAttribute('hidden', '');
            }
        }, delay);
        if (lastTrigger) lastTrigger.focus();
    };

    citeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            openModal(btn.dataset.paperId, btn);
        });
    });

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activeFormat = tab.dataset.citeFormat;
            renderCitation();
        });
    });

    if (copyBtn) {
        let copyResetTimer = null;
        copyBtn.addEventListener('click', async () => {
            const text = previewCode.textContent || '';
            if (copyResetTimer) clearTimeout(copyResetTimer);
            setButtonProgress(copyBtn, 'loading', 'Copying…');
            let copied = false;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(text);
                    copied = true;
                }
            } catch (e) {
                copied = false;
            }
            if (!copied) {
                try {
                    const ta = document.createElement('textarea');
                    ta.value = text;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    copied = document.execCommand('copy');
                    document.body.removeChild(ta);
                } catch (e) {
                    copied = false;
                }
            }
            if (copied) {
                setButtonProgress(copyBtn, 'done', 'Copied');
                showContactPopup(`${activeFormat.toUpperCase()} citation copied to clipboard.`, 'success');
                copyResetTimer = setTimeout(() => setButtonProgress(copyBtn, 'idle', 'Copy citation'), 1600);
            } else {
                setButtonProgress(copyBtn, 'idle', 'Copy citation');
                showContactPopup('Could not copy citation automatically. Please select and copy manually.', 'error');
            }
        });
    }

    backdrop && backdrop.addEventListener('click', closeModal);
    closeBtn && closeBtn.addEventListener('click', closeModal);
    doneBtn && doneBtn.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
        } else if (e.key === 'Tab') {
            const focusables = [closeBtn, ...tabs, copyBtn, doneBtn]
                .filter((el) => el && !el.disabled && !el.hidden && el.getClientRects().length);
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (!focusables.includes(document.activeElement) ||
                (e.shiftKey && document.activeElement === first) ||
                (!e.shiftKey && document.activeElement === last)) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            }
        }
    });
}

/* ─────────────────────────────────────────
   CONTACT FORM (Getform)
───────────────────────────────────────── */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const nameEl = form.querySelector('#contact-name');
    const emailEl = form.querySelector('#contact-email');
    const subjectEl = form.querySelector('#contact-subject');
    const messageEl = form.querySelector('#contact-message');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setFieldError = (el, msg) => {
        if (!el) return;
        const errId = el.getAttribute('aria-describedby');
        const errEl = errId ? document.getElementById(errId) : null;
        if (msg) {
            el.setAttribute('aria-invalid', 'true');
            if (errEl) {
                errEl.textContent = msg;
                errEl.removeAttribute('hidden');
            }
        } else {
            el.removeAttribute('aria-invalid');
            if (errEl) {
                errEl.textContent = '';
                errEl.setAttribute('hidden', '');
            }
        }
    };

    [nameEl, emailEl, subjectEl, messageEl].filter(Boolean).forEach((el) => {
        el.addEventListener('input', () => {
            if (el.getAttribute('aria-invalid') === 'true') {
                if (el === emailEl) {
                    if (emailRegex.test(el.value.trim())) setFieldError(el, '');
                } else if (el.value.trim()) {
                    setFieldError(el, '');
                }
            }
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const action = form.getAttribute('action');
        if (!action || action.includes('YOUR_FORM_ID')) {
            showContactPopup('Please configure your Getform endpoint first.', 'error');
            return;
        }

        const nameVal = ((nameEl && nameEl.value) || '').trim();
        const emailVal = ((emailEl && emailEl.value) || '').trim();
        const subjectVal = ((subjectEl && subjectEl.value) || '').trim();
        const messageVal = ((messageEl && messageEl.value) || '').trim();

        let firstInvalid = null;
        const flag = (el, msg) => {
            setFieldError(el, msg);
            if (msg && !firstInvalid) firstInvalid = el;
        };

        flag(nameEl, nameVal ? '' : 'Please enter your name.');
        flag(emailEl, !emailVal ? 'Please enter your email address.' : (!emailRegex.test(emailVal) ? 'Please enter a valid email address.' : ''));
        flag(subjectEl, subjectVal ? '' : 'Please enter a subject.');
        flag(messageEl, messageVal ? '' : 'Please enter a brief message.');

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        const btn = form.querySelector('.form-submit');
        let resetTimer = null;

        if (btn) {
            if (resetTimer) clearTimeout(resetTimer);
            setButtonProgress(btn, 'loading', 'Sending…');
            btn.disabled = true;
        }

        try {
            const response = await fetch(action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) {
                throw new Error('Form submission failed');
            }

            form.reset();
            if (btn) {
                setButtonProgress(btn, 'done', 'Sent');
                resetTimer = setTimeout(() => {
                    setButtonProgress(btn, 'idle', 'Send Message');
                    btn.disabled = false;
                }, 1600);
            }
            showContactPopup("Message sent successfully. I'll get back to you soon.", 'success');
        } catch (error) {
            if (btn) {
                setButtonProgress(btn, 'idle', 'Send Message');
                btn.disabled = false;
            }
            showContactPopup('Unable to send message right now. Please try again.', 'error');
        }
    });
}

/* ─────────────────────────────────────────
   RESUME DOWNLOAD BUTTON PROGRESS
───────────────────────────────────────── */
function initResumeProgress() {
    const btn = document.getElementById('hero-cta-resume');
    if (!btn) return;
    let timer1 = null;
    let timer2 = null;
    btn.addEventListener('click', () => {
        if (timer1) clearTimeout(timer1);
        if (timer2) clearTimeout(timer2);
        setButtonProgress(btn, 'loading', 'Preparing…');
        timer1 = setTimeout(() => {
            setButtonProgress(btn, 'done', 'Downloading');
            timer2 = setTimeout(() => {
                setButtonProgress(btn, 'idle', 'Download CV (PDF)');
            }, 1600);
        }, 280);
    });
}

/* ─────────────────────────────────────────
   MAGNETIC BUTTON (DESKTOP PRIMARY CTAS)
───────────────────────────────────────── */
function initMagneticButtons() {
    if (!FINE_POINTER_MQ.matches || REDUCED_MOTION_MQ.matches) return;
    const targets = [
        document.getElementById('hero-cta-resume')
    ].filter(Boolean);

    targets.forEach((el) => {
        let rect = null;
        const resetMagnetic = () => {
            rect = null;
            el.style.removeProperty('--magnetic-x');
            el.style.removeProperty('--magnetic-y');
        };
        el.addEventListener('pointerenter', () => {
            if (REDUCED_MOTION_MQ.matches) return;
            rect = el.getBoundingClientRect();
        });
        el.addEventListener('pointermove', (e) => {
            if (!rect || REDUCED_MOTION_MQ.matches) return;
            const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            const dx = Math.max(-4, Math.min(4, relX * 4));
            const dy = Math.max(-4, Math.min(4, relY * 4));
            el.style.setProperty('--magnetic-x', `${dx.toFixed(2)}px`);
            el.style.setProperty('--magnetic-y', `${dy.toFixed(2)}px`);
        });
        el.addEventListener('pointerleave', resetMagnetic);
        el.addEventListener('pointercancel', resetMagnetic);
        window.addEventListener('blur', resetMagnetic);
    });
}

/* ─────────────────────────────────────────
   VELOCITY TILT (PROJECT CARDS, DESKTOP)
───────────────────────────────────────── */
function initProjectVelocityTilt() {
    if (!FINE_POINTER_MQ.matches || REDUCED_MOTION_MQ.matches) return;
    const cards = document.querySelectorAll('.project-card');
    let scrolling = false;
    let scrollTimer = null;
    let activeReset = null;
    window.addEventListener('scroll', () => {
        if (!scrolling && activeReset) activeReset();
        scrolling = true;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => { scrolling = false; }, 120);
    }, { passive: true });
    cards.forEach((card) => {
        let rect = null;
        let lastX = 0;
        let lastTime = 0;
        let decayTimer = null;
        let tiltFrame = 0;

        const resetTilt = () => {
            rect = null;
            if (tiltFrame) cancelAnimationFrame(tiltFrame);
            tiltFrame = 0;
            clearTimeout(decayTimer);
            card.style.transform = '';
        };

        card.addEventListener('pointerenter', (e) => {
            activeReset = resetTilt;
            if (REDUCED_MOTION_MQ.matches || scrolling) return;
            rect = card.getBoundingClientRect();
            lastX = e.clientX;
            lastTime = performance.now();
        });

        card.addEventListener('pointermove', (e) => {
            if (scrolling || REDUCED_MOTION_MQ.matches) return;
            const now = performance.now();
            if (!rect) {
                rect = card.getBoundingClientRect();
                lastX = e.clientX;
                lastTime = now;
                return;
            }
            const dt = Math.max(8, now - lastTime);
            const vx = (e.clientX - lastX) / dt; // px per ms
            lastX = e.clientX;
            lastTime = now;

            const ry = Math.max(-2.5, Math.min(2.5, vx * 3.2));
            const rz = Math.max(-1.0, Math.min(1.0, vx * 0.7));
            if (tiltFrame) cancelAnimationFrame(tiltFrame);
            tiltFrame = requestAnimationFrame(() => {
                tiltFrame = 0;
                if (!scrolling) card.style.transform = `perspective(900px) translateY(-2px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
            });

            if (decayTimer) clearTimeout(decayTimer);
            decayTimer = setTimeout(() => { card.style.transform = ''; }, 120);
        });

        card.addEventListener('pointerleave', () => {
            resetTilt();
            if (activeReset === resetTilt) activeReset = null;
        });
    });
}

/* ─────────────────────────────────────────
   LIQUID HEART (FOOTER APPRECIATION)
───────────────────────────────────────── */
function initLiquidHeart() {
    const btn = document.getElementById('liquidHeartBtn');
    if (!btn) return;
    const label = btn.querySelector('.liquid-heart-label');

    const apply = (val) => {
        btn.classList.toggle('is-appreciated', val);
        btn.setAttribute('aria-pressed', String(val));
        if (label) label.textContent = val ? 'Appreciated' : 'Appreciate';
    };

    let appreciated = false;
    try { appreciated = localStorage.getItem('portfolio_appreciated') === 'true'; } catch (e) {}
    apply(appreciated);

    btn.addEventListener('click', () => {
        appreciated = !appreciated;
        apply(appreciated);
        try { localStorage.setItem('portfolio_appreciated', String(appreciated)); } catch (e) {}
        btn.classList.remove('is-popping');
        void btn.offsetWidth;
        btn.classList.add('is-popping');
        setTimeout(() => btn.classList.remove('is-popping'), 260);
    });
}

function showContactPopup(message, type = 'success') {
    const existing = document.querySelector('.contact-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.className = `contact-popup contact-popup-${type}`;
    popup.setAttribute('role', 'status');
    popup.setAttribute('aria-live', 'polite');

    const title = document.createElement('span');
    title.className = 'contact-popup-title';
    title.textContent = type === 'success' ? 'Done' : 'Submission issue';

    const msg = document.createElement('span');
    msg.className = 'contact-popup-message';
    msg.textContent = message;

    popup.appendChild(title);
    popup.appendChild(msg);
    document.body.appendChild(popup);

    requestAnimationFrame(() => popup.classList.add('show'));

    setTimeout(() => {
        popup.classList.remove('show');
        setTimeout(() => popup.remove(), 220);
    }, 3200);
}

/* ─────────────────────────────────────────
   HTML ESCAPE HELPER
───────────────────────────────────────── */
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/* ─────────────────────────────────────────
   QUICK SEARCH & ACTION PALETTE (⌘K / Ctrl+K)
   Zero-dependency · Live-DOM indexed · Single source of truth
───────────────────────────────────────── */
function initCommandPalette() {
    const trigger = document.getElementById('cmdPaletteTrigger');
    const triggerKbd = document.getElementById('cmdPaletteKbd');
    const palette = document.getElementById('cmdPalette');
    const backdrop = document.getElementById('cmdPaletteBackdrop');
    const input = document.getElementById('cmdPaletteInput');
    const clearBtn = document.getElementById('cmdPaletteClear');
    const listEl = document.getElementById('cmdPaletteList');
    const statusEl = document.getElementById('cmdPaletteStatus');
    if (!trigger || !palette || !input || !listEl) return;

    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    if (triggerKbd) triggerKbd.textContent = isMac ? '⌘K' : 'Ctrl K';

    const RECENTS_KEY = 'cmd_recents';
    const GROUP_ORDER = [
        'Recent',
        'Quick Actions',
        'Interactive Walkthroughs',
        'Publications',
        'Projects',
        'Teaching, Experience & Education',
        'Skills & Certifications',
        'Sections'
    ];

    const announce = (msg) => {
        if (!statusEl) return;
        statusEl.textContent = '';
        requestAnimationFrame(() => { statusEl.textContent = msg; });
    };

    const loadRecents = () => {
        try {
            const raw = localStorage.getItem(RECENTS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
        } catch (e) {
            return [];
        }
    };

    const saveRecent = (id) => {
        try {
            const next = [id, ...loadRecents().filter((x) => x !== id)].slice(0, 4);
            localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
        } catch (e) {}
    };

    const highlightTarget = (el) => {
        if (!el) return;
        el.classList.remove('cmd-highlight');
        void el.offsetWidth;
        el.classList.add('cmd-highlight');
        setTimeout(() => el.classList.remove('cmd-highlight'), 1400);
    };

    const jumpToEl = (el, opts = {}) => {
        if (!el) return;
        if (opts.clearProjectFilter) {
            const allBtn = document.querySelector('#projects .filter-btn[data-filter="all"]');
            if (allBtn && !allBtn.classList.contains('active')) allBtn.click();
        }
        if (opts.clearStackFilter) {
            const allStack = document.querySelector('.stack-filter-bar .filter-btn[data-stack-filter="all"]');
            if (allStack && !allStack.classList.contains('active')) allStack.click();
        }
        if (opts.openAbstractBtn && opts.openAbstractBtn.getAttribute('aria-expanded') === 'false') {
            opts.openAbstractBtn.click();
        }
        if (opts.expandTeaching) {
            const tBtn = document.getElementById('teachingToggleBtn');
            if (tBtn && tBtn.getAttribute('aria-expanded') === 'false') tBtn.click();
        }
        scrollToElement(el, opts.focusEl ? () => opts.focusEl.focus({ preventScroll: true }) : null);
        if (opts.highlight !== false) {
            highlightTarget(el);
        }
    };

    const copyEmail = async () => {
        const email = 'ashvinmanojk@gmail.com';
        let ok = false;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(email);
                ok = true;
            }
        } catch (e) {}
        if (!ok) {
            try {
                const ta = document.createElement('textarea');
                ta.value = email;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                ok = document.execCommand('copy');
                document.body.removeChild(ta);
            } catch (e) {}
        }
        showContactPopup(ok ? `Copied ${email} to clipboard.` : `Email: ${email}`, ok ? 'success' : 'error');
        announce(ok ? 'Email address copied to clipboard' : 'Could not copy email address');
    };

    const openCiteFor = (paperId) => {
        const btn = document.querySelector(`.pub-cite-btn[data-paper-id="${paperId}"]`)
            || document.querySelector('.pub-cite-btn[data-paper-id="weed"]');
        if (btn) btn.click();
    };

    // Build single-source-of-truth index directly from live DOM
    function buildLiveIndex(includePrivacy) {
        const items = [];

        // 1. Quick Actions
        items.push(
            {
                id: 'act-resume',
                group: 'Quick Actions',
                title: 'Download CV (PDF)',
                subtitle: 'Ashvin Manoj Resume.pdf',
                meta: 'Action',
                keywords: 'resume cv pdf download',
                run: () => {
                    const a = document.getElementById('hero-cta-resume');
                    if (a) a.click();
                    announce('Downloading resume PDF');
                }
            },
            {
                id: 'act-cite-halluchain',
                group: 'Quick Actions',
                title: 'Cite HalluChain (BibTeX / APA / Chicago / Harvard)',
                subtitle: 'IEEE ICIMRBE 2026',
                meta: 'Cite',
                keywords: 'cite bibtex apa chicago harvard halluchain ieee icimrbe',
                run: () => openCiteFor('halluchain')
            },
            {
                id: 'act-cite-weed',
                group: 'Quick Actions',
                title: "Cite Precision Weed Detection (ACCESS '25 Conf.)",
                subtitle: 'IEEE ACCESS 2025 Conference',
                meta: 'Cite',
                keywords: 'cite bibtex apa chicago harvard weed detection access conference',
                run: () => openCiteFor('weed')
            },
            {
                id: 'act-copy-email',
                group: 'Quick Actions',
                title: 'Copy Email Address',
                subtitle: 'ashvinmanojk@gmail.com',
                meta: 'Copy',
                keywords: 'email mail copy contact ashvinmanojk',
                run: () => { copyEmail(); }
            },
            {
                id: 'act-theme',
                group: 'Quick Actions',
                title: 'Toggle Light / Dark Theme',
                subtitle: 'Switch Scholars color scheme',
                meta: 'Theme',
                keywords: 'theme dark light mode appearance color',
                run: () => {
                    const btn = document.getElementById('themeToggle');
                    if (btn) btn.click();
                    const next = document.documentElement.getAttribute('data-theme') || 'light';
                    announce(`Switched to ${next} mode`);
                }
            },
            {
                id: 'act-contact',
                group: 'Quick Actions',
                title: 'Jump to Contact Form',
                subtitle: 'Send an inquiry directly',
                meta: 'Jump',
                keywords: 'contact message form inquiry email reach',
                run: () => jumpToEl(document.getElementById('contact'), { focusEl: document.getElementById('contact-name'), highlight: false })
            }
        );

        if (includePrivacy) {
            items.push({
                id: 'act-privacy',
                group: 'Quick Actions',
                title: 'Open Privacy Notice',
                subtitle: 'privacy.html · Zero tracking cookies',
                meta: 'Page',
                keywords: 'privacy cookie localstorage getform policy',
                run: () => { window.location.href = 'privacy.html'; }
            });
        }

        // 2. Interactive Walkthroughs (scraped from live project cards)
        document.querySelectorAll('#projects a[href*="walkthrough/"]').forEach((link, idx) => {
            const card = link.closest('.project-item-no-img');
            const title = card?.querySelector('.project-title')?.textContent?.trim() || 'Architecture Walkthrough';
            const cat = card?.querySelector('.project-category')?.textContent?.trim() || 'Interactive Guide';
            const href = link.getAttribute('href');
            items.push({
                id: `wt-${idx}`,
                group: 'Interactive Walkthroughs',
                title,
                subtitle: cat,
                meta: 'Walkthrough →',
                keywords: `walkthrough interactive guide pipeline ${title} ${cat}`,
                run: () => { window.location.href = href; }
            });
        });

        // 3. Publications (scraped live from #publications .pub-feature)
        document.querySelectorAll('#publications .pub-feature').forEach((pub, idx) => {
            const title = pub.querySelector('.pub-title')?.textContent?.trim() || '';
            const venueShort = pub.querySelector('.pub-venue-short')?.textContent?.trim() || '';
            const authors = pub.querySelector('.pub-authors')?.textContent?.replace(/\s+/g, ' ').trim() || '';
            const doi = pub.querySelector('.pub-doi')?.textContent?.trim() || '';
            const absBtn = pub.querySelector('.pub-abstract-toggle');
            items.push({
                id: `pub-${idx}`,
                group: 'Publications',
                title,
                subtitle: venueShort,
                meta: 'Paper',
                keywords: `${title} ${venueShort} ${authors} ${doi} ieee paper publication`,
                run: () => jumpToEl(pub, { openAbstractBtn: absBtn })
            });
        });

        // 4. Projects (scraped live from #projects .project-item-no-img)
        document.querySelectorAll('#projects .project-item-no-img').forEach((card, idx) => {
            const title = card.querySelector('.project-title')?.textContent?.trim() || '';
            const cat = card.querySelector('.project-category')?.textContent?.trim() || '';
            const badges = Array.from(card.querySelectorAll('.badge')).map((b) => b.textContent.trim()).join(' ');
            const tags = Array.from(card.querySelectorAll('.tag')).map((t) => t.textContent.trim()).join(' ');
            const summary = card.querySelector('.project-summary')?.textContent?.replace(/\s+/g, ' ').trim() || '';
            items.push({
                id: `proj-${idx}`,
                group: 'Projects',
                title,
                subtitle: `${cat}${badges ? ' · ' + badges : ''}`,
                meta: 'Project',
                keywords: `${title} ${cat} ${badges} ${tags} ${summary}`,
                run: () => jumpToEl(card, { clearProjectFilter: true })
            });
        });

        // 5. Teaching, Experience & Education
        document.querySelectorAll('#teaching .course-item').forEach((card, idx) => {
            const title = card.querySelector('.course-title')?.textContent?.trim() || card.textContent.trim();
            const tag = card.querySelector('.course-tag')?.textContent?.trim() || '';
            const desc = card.querySelector('.course-desc')?.textContent?.trim() || 'ASIET 2026–27';
            const isUpcoming = card.classList.contains('course-item-upcoming');
            const status = isUpcoming ? 'Upcoming' : 'Current';
            items.push({
                id: `teach-${idx}`,
                group: 'Teaching, Experience & Education',
                title: tag ? `${title} (${tag})` : title,
                subtitle: `${status} · ${desc}`,
                meta: isUpcoming ? 'Upcoming' : 'Course',
                keywords: `teaching course asiet ${status} ${tag} ${title} ${desc}`,
                run: () => jumpToEl(card, { expandTeaching: true })
            });
        });

        document.querySelectorAll('#experience .exp-item').forEach((card, idx) => {
            const role = card.querySelector('.exp-role')?.textContent?.trim() || '';
            const org = card.querySelector('.exp-org')?.textContent?.trim() || '';
            const date = card.querySelector('.exp-date-badge')?.textContent?.trim() || '';
            const desc = card.textContent.replace(/\s+/g, ' ').trim();
            items.push({
                id: `exp-${idx}`,
                group: 'Teaching, Experience & Education',
                title: role,
                subtitle: `${org}${date ? ' · ' + date : ''}`,
                meta: 'Experience',
                keywords: desc,
                run: () => jumpToEl(card)
            });
        });

        document.querySelectorAll('#education .edu-body').forEach((card, idx) => {
            const deg = card.querySelector('.edu-degree')?.textContent?.trim() || '';
            const inst = card.querySelector('.edu-org')?.textContent?.trim() || '';
            const desc = card.textContent.replace(/\s+/g, ' ').trim();
            items.push({
                id: `edu-${idx}`,
                group: 'Teaching, Experience & Education',
                title: deg,
                subtitle: inst,
                meta: 'Education',
                keywords: desc,
                run: () => jumpToEl(card)
            });
        });

        // 6. Skills & Certifications
        document.querySelectorAll('#stackGrid .stack-row').forEach((row) => {
            const cat = row.querySelector('.stack-group-title')?.textContent?.trim() || '';
            row.querySelectorAll('.stack-list li').forEach((li, idx) => {
                const skill = li.textContent.trim();
                items.push({
                    id: `skill-${cat.replace(/\W+/g, '')}-${idx}`,
                    group: 'Skills & Certifications',
                    title: skill,
                    subtitle: `Technical Stack · ${cat}`,
                    meta: 'Skill',
                    keywords: `${skill} ${cat} skill stack`,
                    run: () => jumpToEl(row, { clearStackFilter: true })
                });
            });
        });

        document.querySelectorAll('#major-moocs .cert-card').forEach((card, idx) => {
            const title = card.querySelector('.cert-title')?.textContent?.trim() || '';
            const issuer = card.querySelector('.cert-issuer')?.textContent?.trim() || '';
            const date = card.querySelector('.cert-date')?.textContent?.trim() || '';
            items.push({
                id: `cert-${idx}`,
                group: 'Skills & Certifications',
                title,
                subtitle: `${issuer}${date ? ' · ' + date : ''}`,
                meta: 'Certification',
                keywords: card.textContent.replace(/\s+/g, ' ').trim(),
                run: () => jumpToEl(card)
            });
        });

        // 7. Sections
        const sections = [
            ['home', 'Home', 'Hero & academic snapshot'],
            ['about', 'About', 'Profile & IndiaAI Fellowship (2025)'],
            ['publications', 'Publications', 'Selected IEEE conference papers'],
            ['projects', 'Projects', 'Tier 01 & Tier 02 portfolio'],
            ['experience', 'Experience', 'Teaching portfolio & 6 career roles'],
            ['education', 'Education', 'M.Tech, B.Tech & schooling'],
            ['my-stack', 'Skills', '28 technical skills & 14 certifications'],
            ['contact', 'Contact', 'Email, profiles & inquiry form']
        ];
        sections.forEach(([id, label, sub]) => {
            if (!document.getElementById(id)) return;
            items.push({
                id: `sec-${id}`,
                group: 'Sections',
                title: label,
                subtitle: sub,
                meta: `#${id}`,
                keywords: `section jump ${label} ${sub}`,
                run: () => jumpToEl(document.getElementById(id), { highlight: false })
            });
        });

        return items;
    }

    let allItems = buildLiveIndex(true);
    if (window.location.protocol.startsWith('http')) {
        fetch('privacy.html', { method: 'HEAD' })
            .then((r) => {
                if (!r.ok) {
                    allItems = allItems.filter((it) => it.id !== 'act-privacy');
                }
            })
            .catch(() => {});
    }

    // Typo-friendly subsequence score fallback
    const subseqScore = (needle, hay) => {
        let ni = 0;
        let streak = 0;
        let best = 0;
        for (let hi = 0; hi < hay.length && ni < needle.length; hi++) {
            if (hay[hi] === needle[ni]) {
                ni++;
                streak++;
                if (streak > best) best = streak;
            } else {
                streak = 0;
            }
        }
        return ni === needle.length ? 8 + best : 0;
    };

    const scoreItem = (item, q) => {
        const title = item.title.toLowerCase();
        const sub = item.subtitle.toLowerCase();
        const kw = item.keywords.toLowerCase();

        if (title.startsWith(q)) return 120;
        if (title.includes(` ${q}`)) return 95;
        if (title.includes(q)) return 80;
        if (sub.startsWith(q)) return 65;
        if (sub.includes(q)) return 52;
        if (kw.includes(q)) return 36;

        const tokens = q.split(/\s+/).filter(Boolean);
        if (tokens.length > 1) {
            let hits = 0;
            const hay = `${title} ${sub} ${kw}`;
            tokens.forEach((t) => { if (hay.includes(t)) hits++; });
            if (hits === tokens.length) return 44;
        }

        if (q.length >= 3) {
            return subseqScore(q, title) || Math.floor(subseqScore(q, sub) * 0.6);
        }
        return 0;
    };

    const highlightText = (text, q) => {
        if (!q) return escapeHtml(text);
        const lower = text.toLowerCase();
        const idx = lower.indexOf(q);
        if (idx === -1) return escapeHtml(text);
        return (
            escapeHtml(text.slice(0, idx)) +
            `<mark>${escapeHtml(text.slice(idx, idx + q.length))}</mark>` +
            escapeHtml(text.slice(idx + q.length))
        );
    };

    let visibleItems = [];
    let activeIdx = 0;
    let isOpen = false;
    let closeTimer = null;

    const setActiveIdx = (nextIdx, scroll = true) => {
        if (!visibleItems.length) {
            activeIdx = -1;
            input.removeAttribute('aria-activedescendant');
            return;
        }
        activeIdx = (nextIdx + visibleItems.length) % visibleItems.length;
        const rows = listEl.querySelectorAll('.cmd-item');
        rows.forEach((row, i) => {
            const act = i === activeIdx;
            row.classList.toggle('is-active', act);
            row.setAttribute('aria-selected', String(act));
            if (act) {
                input.setAttribute('aria-activedescendant', row.id);
                if (scroll) row.scrollIntoView({ block: 'nearest' });
            }
        });
    };

    const renderList = () => {
        const q = input.value.trim().toLowerCase();
        if (clearBtn) {
            if (q) clearBtn.removeAttribute('hidden');
            else clearBtn.setAttribute('hidden', '');
        }

        const groups = new Map();
        if (!q) {
            const recentIds = loadRecents();
            const recentObjs = recentIds
                .map((id) => allItems.find((it) => it.id === id))
                .filter(Boolean);
            if (recentObjs.length) groups.set('Recent', recentObjs);
            groups.set('Quick Actions', allItems.filter((it) => it.group === 'Quick Actions'));
            groups.set('Sections', allItems.filter((it) => it.group === 'Sections'));
        } else {
            const scored = [];
            allItems.forEach((it) => {
                const s = scoreItem(it, q);
                if (s > 0) scored.push({ item: it, score: s });
            });
            GROUP_ORDER.forEach((gName) => {
                if (gName === 'Recent') return;
                const matched = scored
                    .filter((x) => x.item.group === gName)
                    .sort((a, b) => b.score - a.score)
                    .map((x) => x.item);
                if (matched.length) groups.set(gName, matched);
            });
        }

        visibleItems = [];
        listEl.innerHTML = '';

        if (groups.size === 0) {
            const empty = document.createElement('div');
            empty.className = 'cmd-empty';
            empty.innerHTML = `<p>No matching results for &ldquo;${escapeHtml(input.value.trim())}&rdquo;</p>
                <div class="cmd-empty-actions">
                    <button type="button" class="btn btn-secondary" data-cmd-fallback="act-resume">Download CV</button>
                    <button type="button" class="btn btn-secondary" data-cmd-fallback="act-contact">Jump to Contact</button>
                </div>`;
            empty.querySelectorAll('[data-cmd-fallback]').forEach((b) => {
                b.addEventListener('click', () => {
                    const target = allItems.find((it) => it.id === b.dataset.cmdFallback);
                    if (target) executeItem(target);
                });
            });
            listEl.appendChild(empty);
            input.removeAttribute('aria-activedescendant');
            announce(`No results for ${input.value.trim()}`);
            return;
        }

        let flatIdx = 0;
        groups.forEach((groupItems, groupName) => {
            const hdr = document.createElement('div');
            hdr.className = 'cmd-group-header';
            hdr.setAttribute('role', 'presentation');
            hdr.innerHTML = `<span>${escapeHtml(groupName)}</span><span class="cmd-group-count">${groupItems.length}</span>`;
            listEl.appendChild(hdr);

            groupItems.forEach((item) => {
                const idx = flatIdx++;
                visibleItems.push(item);
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.id = `cmd-opt-${idx}`;
                btn.className = 'cmd-item';
                btn.setAttribute('role', 'option');
                btn.setAttribute('aria-selected', 'false');
                btn.innerHTML = `
                    <span class="cmd-item-main">
                        <span class="cmd-item-title">${highlightText(item.title, q)}</span>
                        <span class="cmd-item-sub">${highlightText(item.subtitle, q)}</span>
                    </span>
                    <span class="cmd-item-meta">${escapeHtml(item.meta)}</span>
                `;
                btn.addEventListener('mouseenter', () => setActiveIdx(idx, false));
                btn.addEventListener('click', () => executeItem(item));
                listEl.appendChild(btn);
            });
        });

        setActiveIdx(0, false);
        announce(q ? `${visibleItems.length} result${visibleItems.length === 1 ? '' : 's'}` : 'Quick search opened');
    };

    const executeItem = (item) => {
        saveRecent(item.id);
        closePalette(false);
        item.run();
    };

    const setBackgroundInert = (val) => {
        ['main-content', 'navbar'].forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (val) el.setAttribute('inert', '');
            else el.removeAttribute('inert');
        });
        const footer = document.querySelector('footer');
        if (footer) {
            if (val) footer.setAttribute('inert', '');
            else footer.removeAttribute('inert');
        }
    };

    const openPalette = () => {
        // Close hamburger menu and citation modal if open
        const navDrawer = document.getElementById('mobileNavDrawer');
        const navHamburger = document.getElementById('navHamburger');
        if (navDrawer && !navDrawer.hasAttribute('hidden')) {
            navDrawer.classList.remove('is-open');
            navDrawer.setAttribute('hidden', '');
            if (navHamburger) navHamburger.setAttribute('aria-expanded', 'false');
        }
        const citeModal = document.getElementById('citeModal');
        if (citeModal && !citeModal.hasAttribute('hidden')) {
            citeModal.classList.remove('is-open');
            citeModal.setAttribute('hidden', '');
            document.body.classList.remove('modal-open');
        }

        if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
        isOpen = true;
        trigger.setAttribute('aria-expanded', 'true');
        input.value = '';
        palette.removeAttribute('hidden');
        document.body.classList.add('cmd-palette-open');
        setBackgroundInert(true);
        void palette.offsetWidth;
        palette.classList.add('is-open');
        renderList();
        requestAnimationFrame(() => input.focus());
    };

    const closePalette = (restoreFocus = true) => {
        if (!isOpen && palette.hasAttribute('hidden')) return;
        isOpen = false;
        trigger.setAttribute('aria-expanded', 'false');
        palette.classList.remove('is-open');
        document.body.classList.remove('cmd-palette-open');
        setBackgroundInert(false);
        const delay = REDUCED_MOTION_MQ.matches ? 0 : 155;
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
            if (!isOpen) palette.setAttribute('hidden', '');
        }, delay);
        if (restoreFocus) trigger.focus();
    };

    window.__closeCmdPalette = closePalette;

    trigger.addEventListener('click', () => {
        isOpen ? closePalette(true) : openPalette();
    });

    if (backdrop) backdrop.addEventListener('click', () => closePalette(true));

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            renderList();
            input.focus();
        });
    }

    input.addEventListener('input', renderList);

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIdx(activeIdx + 1, true);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIdx(activeIdx - 1, true);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (visibleItems[activeIdx]) executeItem(visibleItems[activeIdx]);
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            isOpen ? closePalette(true) : openPalette();
            return;
        }
        if (e.key === 'Escape' && isOpen) {
            e.preventDefault();
            closePalette(true);
            return;
        }
        if (e.key === 'Tab' && isOpen) {
            const focusables = [input];
            if (clearBtn && !clearBtn.hasAttribute('hidden')) focusables.push(clearBtn);
            listEl.querySelectorAll('.cmd-empty-actions button').forEach((b) => {
                if (!b.disabled && !b.hasAttribute('hidden')) focusables.push(b);
            });
            const idx = focusables.indexOf(document.activeElement);
            if (focusables.length === 1) {
                e.preventDefault();
                focusables[0].focus();
            } else if (e.shiftKey) {
                e.preventDefault();
                const prev = idx <= 0 ? focusables.length - 1 : idx - 1;
                focusables[prev].focus();
            } else {
                e.preventDefault();
                const next = idx === -1 || idx >= focusables.length - 1 ? 0 : idx + 1;
                focusables[next].focus();
            }
        }
    });
}

/* ─────────────────────────────────────────
   SELECTION & DRAG GUARD
   Allows inputs, search, citations & DOIs
───────────────────────────────────────── */
function initSelectionGuard() {
    const ALLOW_SELECTOR = 'input, textarea, select, #cmdPaletteInput, #citePreviewCode, .cite-preview, .pub-doi';

    const isAllowed = (target) => {
        if (!target) return false;
        const el = target.nodeType === 3 ? target.parentElement : target;
        return !!(el && typeof el.closest === 'function' && el.closest(ALLOW_SELECTOR));
    };

    document.addEventListener('dragstart', (e) => {
        if (!isAllowed(e.target)) {
            e.preventDefault();
        }
    });

    document.addEventListener('copy', (e) => {
        const sel = window.getSelection ? window.getSelection() : null;
        const anchorAllowed = sel && sel.anchorNode ? isAllowed(sel.anchorNode) : false;
        const focusAllowed = sel && sel.focusNode ? isAllowed(sel.focusNode) : false;
        if (!isAllowed(e.target) && !anchorAllowed && !focusAllowed) {
            e.preventDefault();
        }
    });
}
