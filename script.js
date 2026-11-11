'use strict';

window.TARGET_FPS = 60;

document.addEventListener('DOMContentLoaded', () => {
    initPortfolioIntro();
    initLoadingSpinner();
    initLenis();
    initMouseSpotlight();
    initCurtainWipe();
    initScrollNavigation();
    initMobileMenu();
    initScrollSpy();
    initTypingEffect();
    initCurrentYear();
    initStatCounters();
    initRevealOnScroll();
    initAvatarInteraction();
    initPeriodicStack();
    initProjectFilter();
    initPortfolioAssistant();
    initAIBg();
    initContactForm();
    initExperienceExpandables();
    initTeachingPortfolioAccordions();
    initCircuitTimelines();
});

/* ─────────────────────────────────────────
   LOADING SPINNER
───────────────────────────────────────── */
function initLoadingSpinner() {
    const spinner = document.getElementById('loadingSpinner');
    if (!spinner) return;

    let hidden = false;
    const doHide = () => {
        if (hidden) return;
        hidden = true;
        spinner.classList.add('hidden');
        setTimeout(() => { spinner.style.display = 'none'; }, 500);
    };

    if (document.readyState === 'complete') {
        requestAnimationFrame(() => doHide());
    } else {
        window.addEventListener('load', () => doHide());
        setTimeout(() => doHide(), 3000);
    }
}

/* ─────────────────────────────────────────
   SMOOTH SCROLL NAVIGATION & SLIDING ACTIVE PILL
───────────────────────────────────────── */
function updateNavActivePill(targetLink) {
    const pill = document.getElementById('navActivePill');
    if (!pill) return;

    const active = targetLink || document.querySelector('.nav-link.active') || document.querySelector('.nav-link');
    if (active && active.offsetParent) {
        pill.style.transform = `translateX(${active.offsetLeft}px)`;
        pill.style.width = `${active.offsetWidth}px`;
        pill.style.opacity = '1';
    } else {
        pill.style.opacity = '0';
    }
}

function initScrollNavigation() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const navbarEl = document.getElementById('navbar');
    const getNavbarOffset = () => {
        // Floating HUD dock: top (16px) + height (58px) + buffer (20px) = 94px
        return window.innerWidth < 768 ? 74 : 94;
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) return;

            const targetId = href.slice(1);
            const target = document.getElementById(targetId);
            if (!target) return;

            // Close mobile menu if open
            const navMenu = document.getElementById('navMenu');
            const hamburger = document.getElementById('navHamburger');
            if (navMenu && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                hamburger && hamburger.classList.remove('open');
                hamburger && hamburger.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('menu-open');
            }

            const offset = target.getBoundingClientRect().top + window.scrollY - getNavbarOffset();
            window.scrollTo({ top: offset, behavior: 'smooth' });

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            updateNavActivePill(link);
        });

        // Hover slide preview
        link.addEventListener('mouseenter', () => {
            if (window.innerWidth > 991) updateNavActivePill(link);
        });
    });

    const navList = document.querySelector('.nav-list');
    if (navList) {
        navList.addEventListener('mouseleave', () => {
            if (window.innerWidth > 991) updateNavActivePill();
        });
    }

    // Remove scroll-laser-bar if present in DOM
    const existingLaserBar = document.querySelector('.scroll-laser-bar');
    if (existingLaserBar) existingLaserBar.remove();

    // Smooth Back-to-Top click handler and Alternating Symbol Cycle on nav-logo
    const navLogo = document.getElementById('navLogo') || document.querySelector('.nav-logo');
    let logoCycleTimer = null;
    let logoCurrentPhase = 'am'; // 'am' or 'arrow'

    const setLogoPhase = (phase) => {
        if (!navLogo) return;
        logoCurrentPhase = phase;
        if (phase === 'arrow') {
            navLogo.classList.add('show-arrow');
            navLogo.setAttribute('aria-label', 'Ashvin Manoj — Back to top');
            navLogo.setAttribute('title', 'Back to top');
        } else {
            navLogo.classList.remove('show-arrow');
            navLogo.setAttribute('aria-label', 'Ashvin Manoj — Home');
            navLogo.removeAttribute('title');
        }
    };

    const startLogoAlternation = () => {
        if (logoCycleTimer) return;
        logoCycleTimer = setInterval(() => {
            const isScrolled = navbarEl && navbarEl.classList.contains('is-scrolled');
            if (isScrolled) {
                setLogoPhase(logoCurrentPhase === 'am' ? 'arrow' : 'am');
            } else {
                setLogoPhase('am');
            }
        }, 2500);
    };

    const stopLogoAlternation = () => {
        if (logoCycleTimer) {
            clearInterval(logoCycleTimer);
            logoCycleTimer = null;
        }
        setLogoPhase('am');
    };

    if (navLogo) {
        navLogo.addEventListener('click', (e) => {
            e.preventDefault();
            const navMenu = document.getElementById('navMenu');
            const hamburger = document.getElementById('navHamburger');
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger && hamburger.classList.remove('active');
                hamburger && hamburger.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('menu-open');
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });

            const homeLink = document.querySelector('.nav-link[data-nav-link="home"]');
            if (homeLink) {
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                homeLink.classList.add('active');
                updateNavActivePill(homeLink);
            }
        });
    }

    // Navbar scroll state
    const updateNavbar = () => {
        if (navbarEl) {
            const isScrolled = window.scrollY > 50;
            navbarEl.classList.toggle('scrolled', window.scrollY > 20);
            navbarEl.classList.toggle('is-scrolled', isScrolled);
            if (isScrolled) {
                startLogoAlternation();
            } else {
                stopLogoAlternation();
            }
        }
    };

    window.addEventListener('scroll', () => {
        if (navScrollFrame) return;
        navScrollFrame = requestAnimationFrame(() => {
            updateNavbar();
            navScrollFrame = 0;
        });
    }, { passive: true });

    window.addEventListener('resize', () => {
        updateNavActivePill();
        if (typeof updateStackActivePill === 'function') updateStackActivePill();
        if (typeof updateProjectActivePill === 'function') updateProjectActivePill();
    }, { passive: true });

    updateNavbar();
    requestAnimationFrame(() => updateNavActivePill());
}

/* ─────────────────────────────────────────
   MOBILE HAMBURGER MENU
───────────────────────────────────────── */
function initMobileMenu() {
    const hamburger = document.getElementById('navHamburger');
    const navMenu = document.getElementById('navMenu');
    if (!hamburger || !navMenu) return;

    hamburger.addEventListener('click', () => {
        const isOpen = navMenu.classList.contains('open');
        navMenu.classList.toggle('open', !isOpen);
        hamburger.classList.toggle('open', !isOpen);
        hamburger.setAttribute('aria-expanded', String(!isOpen));
        document.body.classList.toggle('menu-open', !isOpen);
        if (!isOpen) {
            requestAnimationFrame(() => updateNavActivePill());
        }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
            navMenu.classList.remove('open');
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('menu-open');
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('menu-open');
        }
    });
}

/* ─────────────────────────────────────────
   SCROLL SPY — highlight active nav link & slide pill
───────────────────────────────────────── */
function initScrollSpy() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    if (!navLinks.length) return;

    const sectionIds = Array.from(navLinks)
        .map(link => link.getAttribute('href')?.slice(1))
        .filter(Boolean);

    const sections = sectionIds
        .map(id => document.getElementById(id))
        .filter(Boolean);

    if (!sections.length) return;

    const navbarH = 94;

    const setActive = (id) => {
        let activeLink = null;
        navLinks.forEach(link => {
            const linkTarget = link.getAttribute('href')?.slice(1);
            const isMatch = linkTarget === id;
            link.classList.toggle('active', isMatch);
            if (isMatch) activeLink = link;
        });
        updateNavActivePill(activeLink);
    };

    let spyFrame = 0;
    const onScroll = () => {
        if (spyFrame) return;
        spyFrame = requestAnimationFrame(() => {
            const scrollY = window.scrollY + navbarH + 60;
            let activeId = sectionIds[0];

            for (const section of sections) {
                if (section.offsetTop <= scrollY) {
                    activeId = section.id;
                }
            }
            setActive(activeId);
            spyFrame = 0;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* ─────────────────────────────────────────
   REVEAL ON SCROLL — IntersectionObserver
───────────────────────────────────────── */
function initRevealOnScroll() {
    if (typeof IntersectionObserver !== 'function') {
        document.querySelectorAll('[data-reveal], [data-reveal="left"], [data-reveal="right"], .reveal-card')
            .forEach(el => el.classList.add('is-visible'));
        return;
    }

    const revealTargets = document.querySelectorAll('[data-reveal], .reveal-card');

    const observer = new IntersectionObserver((entries) => {
        // Group intersecting entries by their parent element so we can stagger siblings entering together
        const parentGroups = new Map();

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const parent = el.parentElement || document.body;
                if (!parentGroups.has(parent)) {
                    parentGroups.set(parent, []);
                }
                parentGroups.get(parent).push(el);
                observer.unobserve(el);
            }
        });

        // Apply stagger delay per parent group
        parentGroups.forEach((elements) => {
            elements.forEach((el, index) => {
                const delay = Math.min(index * 0.08, 0.8);
                el.style.transitionDelay = `${delay}s`;
                el.classList.add('is-visible');

                // Clean up transition-delay after the entry transition finishes so hovers are instant
                setTimeout(() => {
                    el.style.transitionDelay = '';
                }, (delay + 0.55) * 1000);
            });
        });
    }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────────
   AVATAR / HERO 3D MULTI-PLANE PARALLAX INTERACTION
───────────────────────────────────────── */
function initAvatarInteraction() {
    // Disabled: profile image remains completely static
    return;
}

/* ─────────────────────────────────────────
   TYPING EFFECT
───────────────────────────────────────── */
function initTypingEffect() {
    const target = document.querySelector('.typing-effect');
    if (!target) return;

    const words = [
        'Asst. Professor',
        'Robotics Engineer',
        'AI/ML Researcher',
        'Game Developer'
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentWord = words[wordIndex];
        const text = currentWord.substring(0, charIndex);
        target.textContent = text || '\u200B';

        let typeSpeed = 100;
        if (!isDeleting && charIndex < currentWord.length) {
            charIndex++;
            typeSpeed = 100;
        } else if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typeSpeed = 1800;
        } else if (isDeleting && charIndex > 0) {
            charIndex--;
            typeSpeed = 60;
        } else {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500;
        }

        setTimeout(type, typeSpeed);
    }

    type();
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
   STAT COUNTERS (animated)
───────────────────────────────────────── */
function animateCount(el, target) {
    const duration = 1200;
    const start = performance.now();
    const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            const card = el.closest('.stat-card, .stat-item');
            if (card) card.classList.add('stat-complete');
        }
    };
    requestAnimationFrame(update);
}

function initStatCounters() {
    const statsSection = document.querySelector('.stats-row');

    const statMap = {
        'stat-projects': 15,
        'stat-pubs': 2,
        'stat-exp': 2
    };

    if (typeof IntersectionObserver !== 'function') {
        Object.entries(statMap).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        });
        return;
    }

    if (statsSection) {
        let triggered = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !triggered) {
                    triggered = true;
                    Object.entries(statMap).forEach(([id, val]) => {
                        const el = document.getElementById(id);
                        if (el) animateCount(el, val);
                    });
                    observer.disconnect();
                }
            });
        }, { threshold: 0.5 });
        observer.observe(statsSection);
    }
}

/* ─────────────────────────────────────────
   PERIODIC TABLE OF MY STACK (INTERACTIVE & FILTERING)
───────────────────────────────────────── */

/* ─────────────────────────────────────────
   FILTER BARS SLIDING ACTIVE PILLS (MATCHING NAVBAR DOCK)
───────────────────────────────────────── */
function updateStackActivePill(targetBtn) {
    const bar = document.querySelector('.stack-filter-bar');
    const pill = document.getElementById('stackActivePill');
    if (!bar || !pill) return;
    const active = targetBtn || bar.querySelector('.stack-filter-btn.active') || bar.querySelector('.stack-filter-btn');
    if (active && active.offsetParent) {
        pill.style.transform = `translateX(${active.offsetLeft}px)`;
        pill.style.width = `${active.offsetWidth}px`;
        pill.style.opacity = '1';
    } else {
        pill.style.opacity = '0';
    }
}

function updateProjectActivePill(targetBtn) {
    const list = document.querySelector('.filter-list');
    const pill = document.getElementById('projectActivePill');
    if (!list || !pill) return;
    const active = targetBtn || list.querySelector('.filter-btn.active') || list.querySelector('.filter-btn');
    if (active && active.offsetParent) {
        const item = active.closest('.filter-item') || active;
        pill.style.transform = `translateX(${item.offsetLeft}px)`;
        pill.style.width = `${item.offsetWidth}px`;
        pill.style.opacity = '1';
    } else {
        pill.style.opacity = '0';
    }
}

function initPeriodicStack() {
    const filterBtns = document.querySelectorAll('.stack-filter-bar .stack-filter-btn');
    const tiles = document.querySelectorAll('.periodic-grid .periodic-tile');
    if (!tiles.length) return;

    const periodicStackData = {
        '3d': { confidence: 58 },
        'ar': { confidence: 93 },
        'cp': { confidence: 97 },
        'cd': { confidence: 78 },
        'cv': { confidence: 93 },
        'ed': { confidence: 68 },
        'xa': { confidence: 87 },
        'fa': { confidence: 94 },
        'ga': { confidence: 82 },
        'gt': { confidence: 85 },
        'gc': { confidence: 80 },
        'gl': { confidence: 83 },
        'hc': { confidence: 89 },
        'lc': { confidence: 64 },
        'nx': { confidence: 72 },
        'nl': { confidence: 82 },
        'py': { confidence: 96 },
        'pt': { confidence: 86 },
        'rm': { confidence: 73 },
        'rc': { confidence: 70 },
        'ro': { confidence: 72 },
        'sk': { confidence: 85 },
        'sb': { confidence: 64 },
        'db': { confidence: 82 },
        'su': { confidence: 80 },
        'un': { confidence: 60 },
        'ue': { confidence: 40 },
        'rg': { confidence: 75 }
    };

    // Set micro-meter CSS variables for all tiles
    tiles.forEach(tile => {
        const id = tile.dataset.id;
        const d = periodicStackData[id];
        if (d) {
            tile.style.setProperty('--tile-pct', d.confidence + '%');
            tile.style.setProperty('--tile-conf', (d.confidence / 100).toFixed(2));
        }
    });

    // Diagonal wave reveal on grid entry
    const grid = document.getElementById('periodicGrid');
    if (grid && typeof IntersectionObserver === 'function') {
        const gridObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    tiles.forEach((tile, index) => {
                        const row = Math.floor(index / 7);
                        const col = index % 7;
                        tile.style.setProperty('--wave-delay', `${(row * 0.045 + col * 0.035).toFixed(3)}s`);
                        tile.classList.add('tile-entered');
                    });
                    gridObserver.disconnect();
                }
            });
        }, { threshold: 0.15 });
        gridObserver.observe(grid);
    } else {
        tiles.forEach((tile, index) => {
            const row = Math.floor(index / 7);
            const col = index % 7;
            tile.style.setProperty('--wave-delay', `${(row * 0.045 + col * 0.035).toFixed(3)}s`);
            tile.classList.add('tile-entered');
        });
    }

    // 3D cursor-relative keycap tilt & click toggle selection
    tiles.forEach(tile => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            tile.addEventListener('mousemove', (e) => {
                const rect = tile.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rx = ((y - rect.height / 2) / (rect.height / 2)) * -8;
                const ry = ((x - rect.width / 2) / (rect.width / 2)) * 8;
                tile.style.setProperty('--tile-rx', `${rx.toFixed(2)}deg`);
                tile.style.setProperty('--tile-ry', `${ry.toFixed(2)}deg`);
            });
            tile.addEventListener('mouseleave', () => {
                tile.style.setProperty('--tile-rx', '0deg');
                tile.style.setProperty('--tile-ry', '0deg');
            });
        }
    });

    // Category Filter Bar Actions
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');
            if (typeof updateStackActivePill === 'function') updateStackActivePill(this);

            const filterCat = this.dataset.stackFilter;

            tiles.forEach(tile => {
                const tileCat = tile.dataset.category;
                if (filterCat === 'all' || tileCat === filterCat) {
                    tile.classList.remove('filtered-out');
                    tile.classList.add('visible');
                    tile.classList.remove('tile-pulse');
                    void tile.offsetWidth; // force reflow
                    tile.classList.add('tile-pulse');
                    setTimeout(() => tile.classList.remove('tile-pulse'), 600);
                } else {
                    tile.classList.add('filtered-out');
                    tile.classList.remove('visible');
                }
            });

            // Mobile Category Boxes Filtering (8 Boxes on Mobile)
            const mobileBoxes = document.querySelectorAll('.mobile-cat-box');
            mobileBoxes.forEach(box => {
                const boxCat = box.dataset.category;
                if (filterCat === 'all' || boxCat === filterCat) {
                    box.style.display = '';
                    box.classList.remove('filtered-out');
                } else {
                    box.style.display = 'none';
                    box.classList.add('filtered-out');
                }
            });
        });

        btn.addEventListener('mouseenter', () => {
            if (window.innerWidth > 991 && typeof updateStackActivePill === 'function') updateStackActivePill(btn);
        });
    });

    const stackBar = document.querySelector('.stack-filter-bar');
    if (stackBar) {
        stackBar.addEventListener('mouseleave', () => {
            if (window.innerWidth > 991 && typeof updateStackActivePill === 'function') updateStackActivePill();
        });
    }

    if (typeof updateStackActivePill === 'function') {
        requestAnimationFrame(() => updateStackActivePill());
    }
}

/* ─────────────────────────────────────────
   PROJECT FILTER
───────────────────────────────────────── */
function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-list .filter-btn');
    const projectItems = document.querySelectorAll('.project-grid .project-item-no-img');
    if (!filterBtns.length || !projectItems.length) return;

    const projectsSection = document.getElementById('projects');
    const tier1Header = document.querySelector('.project-tier-header:not(.tier-2-header)');
    const tier1Grid = document.getElementById('featured-projects');
    const tier2Header = document.querySelector('.project-tier-header.tier-2-header');
    const tier2Grid = document.getElementById('compact-projects');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');
            if (typeof updateProjectActivePill === 'function') updateProjectActivePill(this);

            const filterValue = this.dataset.filter;
            if (projectsSection) {
                projectsSection.classList.toggle('is-filtered', filterValue !== 'all');
            }

            let tier1Count = 0;
            let tier2Count = 0;

            const toExit = [];
            const toEnter = [];

            projectItems.forEach(item => {
                const itemCategories = (item.dataset.category || '').toLowerCase().split(/\s+/).filter(Boolean);
                const matches = filterValue === 'all' || itemCategories.includes(filterValue);
                if (matches) {
                    toEnter.push(item);
                    if (tier1Grid && tier1Grid.contains(item)) tier1Count++;
                    if (tier2Grid && tier2Grid.contains(item)) tier2Count++;
                } else {
                    toExit.push(item);
                }
            });

            // Stage 1: Add .filter-exiting to non-matching cards
            toExit.forEach(item => {
                item.classList.remove('filter-entering');
                item.classList.add('filter-exiting');
            });

            // Stage 2: After 200ms, hide exiting cards and spring in matching cards
            setTimeout(() => {
                toExit.forEach(item => {
                    item.classList.add('hidden');
                    item.classList.remove('filter-exiting');
                    item.style.display = 'none';
                });

                toEnter.forEach((item, index) => {
                    item.style.display = 'flex';
                    item.classList.remove('hidden');
                    item.classList.remove('filter-exiting');
                    item.classList.remove('filter-entering');
                    setTimeout(() => {
                        item.classList.add('filter-entering');
                    }, index * 50);
                });

                // Cleanly toggle Tier headers and grids so empty tier containers are hidden
                if (tier1Header) {
                    tier1Header.style.display = (filterValue === 'all' || tier1Count > 0) ? '' : 'none';
                }
                if (tier1Grid) {
                    tier1Grid.style.display = (filterValue === 'all' || tier1Count > 0) ? 'grid' : 'none';
                }

                if (tier2Header) {
                    tier2Header.style.display = (filterValue === 'all' || tier2Count > 0) ? '' : 'none';
                }
                if (tier2Grid) {
                    tier2Grid.style.display = (filterValue === 'all' || tier2Count > 0) ? 'grid' : 'none';
                }
            }, 200);
        });

        btn.addEventListener('mouseenter', () => {
            if (window.innerWidth > 991 && typeof updateProjectActivePill === 'function') updateProjectActivePill(btn);
        });
    });

    const projList = document.querySelector('.filter-list');
    if (projList) {
        projList.addEventListener('mouseleave', () => {
            if (window.innerWidth > 991 && typeof updateProjectActivePill === 'function') updateProjectActivePill();
        });
    }

    if (typeof updateProjectActivePill === 'function') {
        requestAnimationFrame(() => updateProjectActivePill());
    }
}



/* ─────────────────────────────────────────
   CONTACT FORM (Getform)
───────────────────────────────────────── */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const action = form.getAttribute('action');
        if (!action || action.includes('YOUR_FORM_ID')) {
            showContactPopup('Please configure your Getform endpoint first.', 'error');
            return;
        }

        // Validate all fields before submitting
        const nameVal = (form.querySelector('#contact-name') || {}).value || '';
        const emailVal = (form.querySelector('#contact-email') || {}).value || '';
        const subjectVal = (form.querySelector('#contact-subject') || {}).value || '';
        const messageVal = (form.querySelector('#contact-message') || {}).value || '';

        if (!nameVal.trim() || !emailVal.trim() || !subjectVal.trim() || !messageVal.trim()) {
            showContactPopup('Please fill in all required fields with a valid email address.', 'error');
            const firstEmpty = [form.querySelector('#contact-name'), form.querySelector('#contact-email'), form.querySelector('#contact-subject'), form.querySelector('#contact-message')].find(el => el && !el.value.trim());
            if (firstEmpty) firstEmpty.focus();
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal.trim())) {
            showContactPopup('Please fill in all required fields with a valid email address.', 'error');
            const emailEl = form.querySelector('#contact-email');
            if (emailEl) emailEl.focus();
            return;
        }

        const btn = form.querySelector('.form-submit');
        const originalHTML = btn ? btn.innerHTML : '';

        if (btn) {
            btn.innerHTML = '<ion-icon name="hourglass-outline"></ion-icon><span>Sending…</span>';
            btn.disabled = true;
        }

        try {
            const response = await fetch(action, {
                method: 'POST',
                body: new FormData(form),
                headers: {
                    Accept: 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Form submission failed');
            }

            form.reset();
            showContactPopup('Message sent successfully. I’ll get back to you soon.', 'success');
        } catch (error) {
            showContactPopup('Unable to send message right now. Please try again.', 'error');
        } finally {
            if (btn) {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            }
        }
    });
}

function showContactPopup(message, type = 'success') {
    const existing = document.querySelector('.contact-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.className = `contact-popup contact-popup-${type}`;
    popup.setAttribute('role', 'status');
    popup.setAttribute('aria-live', 'polite');
    popup.innerHTML = `
        <div class="contact-popup-icon-wrap" aria-hidden="true">
            <ion-icon name="${type === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline'}"></ion-icon>
        </div>
        <div class="contact-popup-copy">
            <span class="contact-popup-title">${type === 'success' ? 'Message sent' : 'Submission issue'}</span>
            <span class="contact-popup-message">${message}</span>
        </div>
        <div class="contact-popup-bar" aria-hidden="true"></div>
    `;

    document.body.appendChild(popup);

    requestAnimationFrame(() => popup.classList.add('show'));

    setTimeout(() => {
        popup.classList.remove('show');
        setTimeout(() => popup.remove(), 260);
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
   AI CANVAS BACKGROUND — ARCHITECTURAL COORDINATE GRID & NEURAL CONNECTOME
───────────────────────────────────────── */
function initAIBg() {
    const canvas = document.getElementById('ai-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0, dpr = 1, rafId = null;
    let smoothMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    let targetMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    let mouseActive = false;

    // Background Mode State: Architectural Coordinate Grid
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Interactive radar click waves
    const radarWaves = [];

    // Neural Connectome Nodes
    const isMobile = window.innerWidth < 768;
    const CONNECTOME_NODE_COUNT = isMobile ? 36 : 64;
    const connectomeNodes = [];

    function initConnectomeNodes() {
        connectomeNodes.length = 0;
        for (let i = 0; i < CONNECTOME_NODE_COUNT; i++) {
            connectomeNodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                radius: 1.4 + Math.random() * 1.4
            });
        }
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!connectomeNodes.length) {
            initConnectomeNodes();
        }
    }

    // Track cursor with smooth lerping
    window.addEventListener('mousemove', (e) => {
        targetMouse.x = e.clientX;
        targetMouse.y = e.clientY;
        mouseActive = true;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            targetMouse.x = e.touches[0].clientX;
            targetMouse.y = e.touches[0].clientY;
            mouseActive = true;
        }
    }, { passive: true });

    // Click produces an architectural radar wave
    window.addEventListener('click', (e) => {
        const assistantPanel = document.getElementById('assistantPanel');
        if (assistantPanel && assistantPanel.contains(e.target)) return;
        if (e.target.closest && (e.target.closest('button') || e.target.closest('a'))) return;

        radarWaves.push({
            x: e.clientX,
            y: e.clientY,
            radius: 8,
            maxRadius: Math.min(width, height) * 0.45,
            speed: 5.5,
            alpha: 1.0
        });
    }, { passive: true });

    // Regulate canvas animation loop to 60 FPS across all displays
    const TARGET_FPS = 60;
    const FRAME_DURATION = 1000 / TARGET_FPS;
    let lastFrameTime = 0;
    window.TARGET_FPS = TARGET_FPS;

    function draw(timestamp) {
        if (!prefersReducedMotion) {
            rafId = requestAnimationFrame(draw);
        }

        if (!timestamp) timestamp = performance.now();
        const elapsed = timestamp - lastFrameTime;
        if (elapsed < FRAME_DURATION - 1.0) {
            return; // Skip excess frames on >60Hz monitors to lock to 60 FPS
        }
        lastFrameTime = timestamp - (elapsed % FRAME_DURATION);

        // Smooth mouse lerp
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.08;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.08;


        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // ══════════════════════════════════════════════════════════
        // 1. ARCHITECTURAL 2D COORDINATE GRID (LAYER 1: SUBTLE TECHNICAL FOUNDATION)
        // ══════════════════════════════════════════════════════════
        // Smooth mouse-tracking spotlight glow
        const spotGrad = ctx.createRadialGradient(smoothMouse.x, smoothMouse.y, 0, smoothMouse.x, smoothMouse.y, 380);
        spotGrad.addColorStop(0, 'rgba(249, 115, 22, 0.05)');
        spotGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, width, height);

        const gridSpacing = 28;
        const majorGridSpacing = 140;

        // Micro-grid lines (28px hair-lines)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
        ctx.lineWidth = 1;

        for (let x = 0; x <= width; x += gridSpacing) {
            if (x % majorGridSpacing === 0) continue;
            ctx.moveTo(x + 0.5, 0);
            ctx.lineTo(x + 0.5, height);
        }
        for (let y = 0; y <= height; y += gridSpacing) {
            if (y % majorGridSpacing === 0) continue;
            ctx.moveTo(0, y + 0.5);
            ctx.lineTo(width, y + 0.5);
        }
        ctx.stroke();

        // Major architectural grid lines (140px intervals)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= width; x += majorGridSpacing) {
            ctx.moveTo(x + 0.5, 0);
            ctx.lineTo(x + 0.5, height);
        }
        for (let y = 0; y <= height; y += majorGridSpacing) {
            ctx.moveTo(0, y + 0.5);
            ctx.lineTo(width, y + 0.5);
        }
        ctx.stroke();

        // Crosshair Intersections at major grid intersections
        const crossArm = 4;
        for (let x = 0; x <= width; x += majorGridSpacing) {
            for (let y = 0; y <= height; y += majorGridSpacing) {
                const dx = x - smoothMouse.x;
                const dy = y - smoothMouse.y;
                const dist = Math.hypot(dx, dy);

                ctx.beginPath();
                if (dist < 320) {
                    const spotIntensity = (1.0 - dist / 320);
                    ctx.strokeStyle = `rgba(249, 115, 22, ${0.12 + spotIntensity * 0.45})`;
                    ctx.lineWidth = 1.2;
                } else {
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
                    ctx.lineWidth = 1;
                }

                ctx.moveTo(x - crossArm + 0.5, y + 0.5);
                ctx.lineTo(x + crossArm + 0.5, y + 0.5);
                ctx.moveTo(x + 0.5, y - crossArm + 0.5);
                ctx.lineTo(x + 0.5, y + crossArm + 0.5);
                ctx.stroke();
            }
        }

        // ══════════════════════════════════════════════════════════
        // 2. NEURAL CONNECTOME MESH (LAYER 2: FLOATING DYNAMIC GRAPH)
        // ══════════════════════════════════════════════════════════
        const maxConnDist = 135;

        // Update & draw nodes
        for (let i = 0; i < connectomeNodes.length; i++) {
            const n = connectomeNodes[i];
            n.x += n.vx;
            n.y += n.vy;

            // Bounce or wrap gracefully
            if (n.x < -20) n.x = width + 20;
            else if (n.x > width + 20) n.x = -20;
            if (n.y < -20) n.y = height + 20;
            else if (n.y > height + 20) n.y = -20;

            // Cursor influence
            const mdx = smoothMouse.x - n.x;
            const mdy = smoothMouse.y - n.y;
            const mDist = Math.hypot(mdx, mdy);
            if (mDist < 160 && mDist > 0) {
                const pushFactor = (1.0 - mDist / 160) * 0.35;
                n.x -= (mdx / mDist) * pushFactor;
                n.y -= (mdy / mDist) * pushFactor;
            }
        }

        // Draw synaptic hairlines
        for (let i = 0; i < connectomeNodes.length; i++) {
            const n1 = connectomeNodes[i];
            for (let j = i + 1; j < connectomeNodes.length; j++) {
                const n2 = connectomeNodes[j];
                const dx = n1.x - n2.x;
                const dy = n1.y - n2.y;
                const dist = Math.hypot(dx, dy);

                if (dist < maxConnDist) {
                    const edgeAlpha = (1.0 - dist / maxConnDist) * 0.22;
                    const midX = (n1.x + n2.x) * 0.5;
                    const midY = (n1.y + n2.y) * 0.5;
                    const distToMouse = Math.hypot(midX - smoothMouse.x, midY - smoothMouse.y);

                    ctx.beginPath();
                    ctx.moveTo(n1.x, n1.y);
                    ctx.lineTo(n2.x, n2.y);
                    ctx.lineWidth = 1;

                    if (distToMouse < 220) {
                        const boost = (1.0 - distToMouse / 220);
                        ctx.strokeStyle = `rgba(249, 115, 22, ${edgeAlpha + boost * 0.42})`;
                    } else {
                        ctx.strokeStyle = `rgba(148, 163, 184, ${edgeAlpha})`;
                    }
                    ctx.stroke();
                }
            }
        }

        // Draw synaptic nodes
        for (let i = 0; i < connectomeNodes.length; i++) {
            const n = connectomeNodes[i];
            const distToMouse = Math.hypot(n.x - smoothMouse.x, n.y - smoothMouse.y);
            const isNear = distToMouse < 200;

            ctx.beginPath();
            ctx.arc(n.x, n.y, isNear ? n.radius * 1.3 : n.radius, 0, Math.PI * 2);
            if (isNear) {
                ctx.fillStyle = 'rgba(249, 115, 22, 0.88)';
                ctx.shadowColor = '#F97316';
                ctx.shadowBlur = 8;
            } else {
                ctx.fillStyle = 'rgba(248, 250, 252, 0.38)';
                ctx.shadowBlur = 0;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // ══════════════════════════════════════════════════════════
        // 3. SMOOTH CURSOR-TRACKING RADIAL SPOTLIGHT (650px radius, rgba(249, 115, 22, 0.07))
        // ══════════════════════════════════════════════════════════
        if (mouseActive || smoothMouse.x > 0) {
            const spotlight = ctx.createRadialGradient(smoothMouse.x, smoothMouse.y, 0, smoothMouse.x, smoothMouse.y, 650);
            spotlight.addColorStop(0, 'rgba(249, 115, 22, 0.07)');
            spotlight.addColorStop(0.35, 'rgba(249, 115, 22, 0.035)');
            spotlight.addColorStop(0.7, 'rgba(249, 115, 22, 0.01)');
            spotlight.addColorStop(1, 'rgba(249, 115, 22, 0)');

            ctx.fillStyle = spotlight;
            ctx.fillRect(0, 0, width, height);
        }

        // ══════════════════════════════════════════════════════════
        // 4. ARCHITECTURAL RADAR EXPANSION WAVES (ON CLICK)
        // ══════════════════════════════════════════════════════════
        for (let i = radarWaves.length - 1; i >= 0; i--) {
            const wave = radarWaves[i];
            wave.radius += wave.speed;
            wave.alpha *= 0.96;

            if (wave.alpha < 0.015 || wave.radius > wave.maxRadius) {
                radarWaves.splice(i, 1);
                continue;
            }

            ctx.beginPath();
            ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(249, 115, 22, ${wave.alpha * 0.35})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Calibrated reticle ticks at cardinal points of wave
            const tickLen = 6;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(249, 115, 22, ${wave.alpha * 0.5})`;
            ctx.moveTo(wave.x, wave.y - wave.radius - tickLen);
            ctx.lineTo(wave.x, wave.y - wave.radius + tickLen);
            ctx.moveTo(wave.x, wave.y + wave.radius - tickLen);
            ctx.lineTo(wave.x, wave.y + wave.radius + tickLen);
            ctx.moveTo(wave.x - wave.radius - tickLen, wave.y);
            ctx.lineTo(wave.x - wave.radius + tickLen, wave.y);
            ctx.moveTo(wave.x + wave.radius - tickLen, wave.y);
            ctx.lineTo(wave.x + wave.radius + tickLen, wave.y);
            ctx.stroke();
        }
    }

    resize();
    if (prefersReducedMotion) {
        draw(); // single static frame only
    } else {
        rafId = requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        } else if (!rafId && !prefersReducedMotion) {
            lastFrameTime = performance.now();
            rafId = requestAnimationFrame(draw);
        }
    });

    window.addEventListener('resize', resize, { passive: true });
}

/* -----------------------------------------------------------------------------------------------------------------------
   AI PORTFOLIO ASSISTANT
------------------------------------------------------------------------------------------------------------------------- */
function initPortfolioAssistant() {
    const fabPrimary = document.getElementById('assistantFab');
    const fabMobile = document.getElementById('assistantFabMobile');
    const fabs = [fabPrimary, fabMobile].filter(Boolean);
    const panel = document.getElementById('assistantPanel');
    const closeBtn = document.getElementById('assistantCloseBtn');
    const resetBtn = document.getElementById('assistantResetBtn');
    const backdrop = document.getElementById('assistantBackdrop');
    const form = document.getElementById('assistantForm');
    const input = document.getElementById('assistantInput');
    const messages = document.getElementById('assistantMessages');
    const typing = document.getElementById('assistantTyping');
    const promptBtns = document.querySelectorAll('.assistant-prompt');

    if (!fabs.length || !panel) return;

    // Cache initial intro welcome message for reset functionality
    const initialIntroHtml = messages ? messages.innerHTML : '';

    // Conversation history for context-aware replies
    const conversationHistory = [];
    const KB = buildKnowledgeBase();
    const GLOSSARY = buildGlossary();

    const setFabExpanded = (val) => {
        fabs.forEach(f => f.setAttribute('aria-expanded', String(val)));
    };

    const openPanel = () => {
        panel.setAttribute('aria-hidden', 'false');
        setFabExpanded(true);
        if (backdrop) backdrop.removeAttribute('hidden');
        document.body.classList.add('assistant-active');
        if (window.globalLenis) window.globalLenis.stop();
        setTimeout(() => input && input.focus(), 400);
    };

    const closePanel = () => {
        panel.setAttribute('aria-hidden', 'true');
        setFabExpanded(false);
        if (backdrop) backdrop.setAttribute('hidden', '');
        document.body.classList.remove('assistant-active');
        if (window.globalLenis) window.globalLenis.start();
    };

    function scrollToSection(sectionId, closeOnMobile = true) {
        const target = document.getElementById(sectionId);
        if (!target) return;
        if (closeOnMobile && window.innerWidth <= 768) {
            closePanel();
        }
        setTimeout(() => {
            const navOffset = window.innerWidth < 768 ? 74 : 94;
            const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
            if (window.globalLenis) {
                window.globalLenis.scrollTo(top);
            } else {
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }, (closeOnMobile && window.innerWidth <= 768) ? 320 : 50);
    }

    fabs.forEach(f => f.addEventListener('click', () => {
        const isOpen = panel.getAttribute('aria-hidden') === 'false';
        isOpen ? closePanel() : openPanel();
    }));

    const sendBtn = form.querySelector('.assistant-send-btn');
    if (input && sendBtn) {
        input.addEventListener('input', () => {
            if (input.value.trim().length > 0) {
                sendBtn.classList.add('ready');
            } else {
                sendBtn.classList.remove('ready');
            }
        });
    }

    closeBtn && closeBtn.addEventListener('click', closePanel);
    backdrop && backdrop.addEventListener('click', closePanel);

    // Reset button: clear conversation history, restore initial welcome message, and reopen topics
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            conversationHistory.length = 0;
            messageQueue.length = 0;
            isProcessing = false;
            if (typing) typing.setAttribute('hidden', '');
            if (messages) {
                messages.innerHTML = initialIntroHtml;
            }
            if (input) {
                input.value = '';
                input.dispatchEvent(new Event('input'));
            }
            if (promptsToggle) {
                promptsToggle.setAttribute('aria-expanded', 'true');
            }
        });
    }

    // Delegated click handler on messages for internal section links (#about, #projects, etc.)
    if (messages) {
        messages.addEventListener('click', (e) => {
            const anchor = e.target.closest('a');
            if (anchor) {
                const href = anchor.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    scrollToSection(href.slice(1));
                }
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.getAttribute('aria-hidden') === 'false') closePanel();
    });

    const promptsToggle = document.getElementById('assistantPromptsToggle');
    if (promptsToggle) {
        promptsToggle.addEventListener('click', () => {
            const isExpanded = promptsToggle.getAttribute('aria-expanded') === 'true';
            promptsToggle.setAttribute('aria-expanded', !isExpanded);
        });
    }

    promptBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.dataset.assistantPrompt;
            if (prompt) {
                submitMessage(prompt);
            }
        });
    });

    form && form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input ? input.value.trim() : '';
        if (!text) return;
        submitMessage(text);
    });

    let messageQueue = [];
    let isProcessing = false;

    function submitMessage(text) {
        if (input) {
            input.value = '';
            input.dispatchEvent(new Event('input'));
        }

        // Auto-collapse suggested topics to maximize chat space
        if (promptsToggle && promptsToggle.getAttribute('aria-expanded') === 'true') {
            promptsToggle.setAttribute('aria-expanded', 'false');
        }

        messageQueue.push(text);
        if (!isProcessing) {
            processQueue();
        }
    }

    function processQueue() {
        if (messageQueue.length === 0) {
            isProcessing = false;
            return;
        }

        isProcessing = true;
        const text = messageQueue.shift();

        addMessage(text, 'user');
        conversationHistory.push({ role: 'user', text });
        if (typing) typing.removeAttribute('hidden');
        if (messages) {
            messages.scrollTo({
                top: messages.scrollHeight,
                behavior: 'smooth'
            });
        }

        const delay = 700 + Math.random() * 500;
        setTimeout(() => {
            if (typing) typing.setAttribute('hidden', '');
            const result = generateReply(text, conversationHistory);
            conversationHistory.push({ role: 'bot', text: result.reply });
            addMessage(result.reply, 'bot', result.followUps || []);

            // Wait slightly before processing the next item in queue for visual pacing
            setTimeout(processQueue, 500);
        }, delay);
    }

    function addMessage(text, role, followUps) {
        followUps = followUps || [];
        if (!messages) return;
        const article = document.createElement('article');
        article.className = 'assistant-message assistant-message-' + (role === 'user' ? 'user' : 'bot');

        const badge = document.createElement('div');
        badge.className = 'assistant-message-badge';
        badge.textContent = role === 'user' ? 'You' : 'AI';

        const body = document.createElement('div');
        body.className = 'assistant-message-body';

        // Render marked HTML inside a block-level container for valid semantic layout
        const contentDiv = document.createElement('div');
        contentDiv.className = 'assistant-markdown-content';
        if (role === 'user') {
            contentDiv.textContent = text;
        } else if (typeof marked !== 'undefined') {
            contentDiv.innerHTML = marked.parse(text);
        } else {
            contentDiv.textContent = text;
        }
        body.appendChild(contentDiv);

        // Add follow-up suggestion chips after bot messages
        if (role === 'bot' && followUps.length > 0) {
            const chipsWrap = document.createElement('div');
            chipsWrap.className = 'assistant-followup-chips';
            followUps.forEach(function (fu) {
                const chip = document.createElement('button');
                chip.className = 'assistant-followup-chip';
                chip.textContent = fu;
                chip.type = 'button';
                chip.addEventListener('click', function () {
                    submitMessage(fu);
                    chipsWrap.style.opacity = '0';
                    setTimeout(function () { chipsWrap.remove(); }, 300);

                    // Check if follow-up action references an in-page section
                    const lower = fu.toLowerCase();
                    if (lower.includes('contact')) scrollToSection('contact', false);
                    else if (lower.includes('project')) scrollToSection('projects', false);
                    else if (lower.includes('experience')) scrollToSection('experience', false);
                    else if (lower.includes('skill') || lower.includes('stack')) scrollToSection('my-stack', false);
                    else if (lower.includes('publication') || lower.includes('ieee') || lower.includes('cert')) scrollToSection('certifications', false);
                    else if (lower.includes('education')) scrollToSection('education', false);
                    else if (lower.includes('about')) scrollToSection('about', false);
                });
                chipsWrap.appendChild(chip);
            });
            body.appendChild(chipsWrap);
        }

        article.appendChild(badge);
        article.appendChild(body);
        messages.appendChild(article);

        requestAnimationFrame(function () {
            article.classList.add('is-visible');
            messages.scrollTo({
                top: messages.scrollHeight,
                behavior: 'smooth'
            });
        });
    }

    function generateReply(query, history) {
        const q = query.toLowerCase().trim();
        const lastBotEntries = history.filter(function (h) { return h.role === 'bot'; });
        const lastBotReply = lastBotEntries.length > 0 ? lastBotEntries[lastBotEntries.length - 1].text : '';

        // 1. Smalltalk / Meta
        if (/^(hello|hi|hey|greetings|good (morning|afternoon|evening)|howdy|yo\b)/i.test(q)) {
            return {
                reply: "Hello! I am Ashvin's **AI Portfolio Assistant**. I can tell you about:\n\n- Research projects (MAGMF-Net, XAI-JackNet, Health-Mind-AI)\n- Work experience & teaching roles (ASIET, Mastermine)\n- Education & achievements (IndiaAI Fellowship)\n- Technical skills & Periodic Stack (28 skills across 6 domains)\n- Developer tools (Git, Supabase, RabbitMQ)\n- Publications & certifications\n\nWhat would you like to know?",
                followUps: ["Tell me about Ashvin", "What are his research interests?", "Show me his projects"]
            };
        }
        if (/^(thanks?|thank you|great|awesome|perfect|cool|nice|wonderful|brilliant)/i.test(q)) {
            return {
                reply: "You're welcome! Feel free to ask me anything else about Ashvin's research, projects, or background.",
                followUps: ["What is his most impressive project?", "Tell me about his publications", "How can I contact Ashvin?"]
            };
        }
        if (/(who are you|what are you|your name|are you (an? )?ai|are you (a )?bot)/i.test(q)) {
            return {
                reply: "I'm an **AI Portfolio Assistant** built for Ashvin Manoj's portfolio. I have detailed knowledge of his research, projects, experience, and skills. Ask me anything about him!",
                followUps: ["Tell me about Ashvin", "What projects has he built?", "What are his skills?"]
            };
        }
        if (/(how are you|how's it going|how do you do)/i.test(q)) {
            return {
                reply: "I'm running at full capacity! Ready to answer your questions about Ashvin's AI research, engineering projects, or academic background. What would you like to explore?",
                followUps: ["Tell me about his research", "Show me NLP projects", "What is his experience?"]
            };
        }
        if (/^(bye|goodbye|see you|cya|later|farewell)/i.test(q)) {
            return {
                reply: "Goodbye! Thanks for visiting Ashvin's portfolio. If you'd like to collaborate or get in touch, reach him at **ashvinmanojk@gmail.com** or use the Contact form below. Have a great day!",
                followUps: []
            };
        }

        // 2. Score all KB entries
        let bestKbItem = null;
        let maxKbScore = 0;
        const scoredItems = [];

        for (let i = 0; i < KB.length; i++) {
            const item = KB[i];
            let score = 0;

            const topicEscaped = item.topic.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            if (new RegExp('\\b' + topicEscaped + '(s|es|ing)?\\b', 'i').test(q)) score += 5;

            for (let j = 0; j < item.keywords.length; j++) {
                const kw = item.keywords[j];
                const kwEscaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const endBoundary = /\w$/.test(kw) ? '(s|es|ing)?\\b' : '(?![\\w+])';
                const startBoundary = /^\w/.test(kw) ? '\\b' : '(?<![\\w+])';
                const kwRegex = new RegExp(startBoundary + kwEscaped + endBoundary, 'i');
                if (kwRegex.test(q)) {
                    score += kw.length > 6 ? 4 : 3;
                } else if (q.indexOf(kw.toLowerCase()) !== -1 && kw.length > 3) {
                    score += 1;
                }
            }

            // Context boost - only apply if we already have some match (score > 0)
            if (lastBotReply && score > 0) {
                for (let k = 0; k < item.keywords.length; k++) {
                    if (lastBotReply.toLowerCase().indexOf(item.keywords[k].toLowerCase()) !== -1) {
                        score += 1.5;
                        break;
                    }
                }
            }

            scoredItems.push({ item: item, score: score });
            if (score > maxKbScore) {
                maxKbScore = score;
                bestKbItem = item;
            }
        }

        if (maxKbScore >= 4 && bestKbItem) {
            return { reply: bestKbItem.answer, followUps: bestKbItem.followUps || [] };
        }

        // 3. Technical Glossary
        for (let i = 0; i < GLOSSARY.length; i++) {
            const entry = GLOSSARY[i];
            let matched = false;
            for (let j = 0; j < entry.keywords.length; j++) {
                const kw = entry.keywords[j];
                const kwEscaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const endBoundary = /\w$/.test(kw) ? '(s|es|ing)?\\b' : '(?![\\w+])';
                const startBoundary = /^\w/.test(kw) ? '\\b' : '(?<![\\w+])';
                if (new RegExp(startBoundary + kwEscaped + endBoundary, 'i').test(q)) {
                    matched = true;
                    break;
                }
            }
            if (matched) return { reply: entry.answer, followUps: entry.followUps || [] };
        }

        // 4. Moderate KB match
        if (maxKbScore >= 2 && bestKbItem) {
            return { reply: bestKbItem.answer, followUps: bestKbItem.followUps || [] };
        }

        // 5. DOM search
        const domResult = searchPortfolioDOM(query);
        if (domResult) {
            return {
                reply: domResult,
                followUps: ["Tell me more about this", "What are his other projects?", "What skills does he use?"]
            };
        }

        // 6. Soft match
        for (let i = 0; i < scoredItems.length; i++) {
            if (scoredItems[i].score >= 1) {
                return { reply: scoredItems[i].item.answer, followUps: scoredItems[i].item.followUps || [] };
            }
        }

        // 7. Fallback
        return {
            reply: "I did not find a specific answer for \"" + escapeHtml(query) + "\". Here is what I can help with:\n\n**Research:** MAGMF-Net (Alzheimer's AI), XAI-JackNet, IndiaAI Fellowship\n**Projects:** Health-Mind-AI, PDF Query App, Multilingual Translator, Weed Robot\n**Experience:** Assistant Professor (ASIET), Software Developer (Mastermine)\n**Education:** M.Tech AI/ML (CGPA 9.71), B.Tech Robotics (CGPA 9.54)\n**Skills & Stack:** 28 Periodic Stack skills across Core AI & ML, Web Dev, Robotics, NLP & LLMs, Tools (Git, Supabase, RabbitMQ), Game Dev\n\nTry rephrasing, or pick a suggested topic above!",
            followUps: ["Tell me about MAGMF-Net", "What projects has he built?", "How can I contact Ashvin?"]
        };
    }

    function searchPortfolioDOM(query) {
        const words = query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(function (w) { return w.length > 2; });
        if (!words.length) return null;

        const selectors = '.edu-body, .exp-item, .project-item-no-img, .pub-feature, .hero-bio, .about-text p, .cert-card';
        const elements = document.querySelectorAll(selectors);
        let bestMatch = null;
        let highestScore = 0;

        elements.forEach(function (el) {
            const text = el.textContent.toLowerCase();
            let score = 0;
            words.forEach(function (w) {
                const escaped = w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const wordRegex = new RegExp('\\b' + escaped + '\\b', 'i');
                if (wordRegex.test(text)) score += 2;
                else if (text.indexOf(w) !== -1) score += 0.5;

                const titleEl = el.querySelector('h3, h4, .project-title, .edu-degree, .exp-title, .ach-title, .cert-title');
                if (titleEl && wordRegex.test(titleEl.textContent.toLowerCase())) score += 4;
            });

            if (score > highestScore) {
                highestScore = score;
                bestMatch = el;
            }
        });

        if (highestScore >= 2 && bestMatch) {
            let text = bestMatch.textContent.replace(/\s+/g, ' ').trim();
            if (text.length > 400) text = text.substring(0, 400) + '...';
            return 'Here is what I found in Ashvin\'s portfolio:\n\n> ' + escapeHtml(text);
        }
        return null;
    }
}

function buildKnowledgeBase() {
    return [
        {
            topic: 'introduction',
            keywords: ['who is ashvin', 'about ashvin', 'introduce', 'yourself', 'bio', 'profile', 'background', 'tell me about yourself', 'tell me about ashvin', 'ashvin manoj'],
            answer: "**Ashvin Manoj** is an **AI/ML Engineer, Researcher, and Assistant Professor** based in Kerala, India.\n\n**Currently:**\n- Assistant Professor at ASIET (June 2026 - Present)\n- AI/ML Researcher focused on multimodal systems, graph learning, and medical AI\n\n**Academic Excellence:**\n- M.Tech CSE (AI/ML) - CGPA **9.71** | First Rank, Merit Topper\n- B.Tech Robotics and Automation (Honours) - CGPA **9.54** | University Rank Holder\n\n**Recognition:** IndiaAI Fellowship recipient (Government of India, 2026)",
            followUps: ["What are his research interests?", "Tell me about his projects", "What experience does he have?"]
        },
        {
            topic: 'research interests',
            keywords: ['research', 'interest', 'focus area', 'research topic', 'study', 'working on', 'specialization'],
            answer: "Ashvin's research interests span multiple cutting-edge AI domains:\n\n- **Graph Neural Networks and Graph Transformers** - modelling complex relational data\n- **Medical AI and Neuroimaging** - MRI/DTI-based disease classification\n- **Multimodal Learning** - fusing imaging, genomic, and structured data\n- **NLP and LLMs** - RAG pipelines, multilingual systems, prompt engineering\n- **Computer Vision and Explainable AI (XAI)** - interpretable deep learning\n- **Robotics and Intelligent Automation** - ROS-based autonomous systems",
            followUps: ["Tell me about MAGMF-Net", "What are his NLP projects?", "Explain XAI-JackNet"]
        },
        {
            topic: 'MAGMF-Net',
            keywords: ['magmf', 'magmf-net', 'alzheimer', 'alzheimers', 'multimodal graph', 'neuroimaging', 'mri', 'dti', 'snp', 'brain connectivity', 'modality fusion', 'neurological', 'disease prediction'],
            answer: "**MAGMF-Net: Multimodal Attention-Guided Modality Fusion Network** (Aug 2025 - May 2026)\n\nThis is Ashvin's **primary M.Tech research project** for early Alzheimer's Disease classification.\n\n**What it does:**\n- Fuses **structural MRI**, **Diffusion Tensor Imaging (DTI)**, and **SNP genomic biomarkers**\n- Uses **Graph Neural Network-based** representation learning\n- Applies **attention-guided modality fusion** for explainable disease modeling\n- Analyses brain connectivity and network topology\n- Classifies patients across CN (Cognitively Normal), MCI, and AD stages\n\n**Tech Stack:** PyTorch, Graph Neural Networks, Graph Transformers, Medical image analysis, Explainable AI, Multimodal learning\n\nBacked by the **IndiaAI Fellowship** from the Government of India.",
            followUps: ["What is the IndiaAI Fellowship?", "What are GNNs?", "What other research has he done?"]
        },
        {
            topic: 'XAI-JackNet',
            keywords: ['xai-jacknet', 'jacknet', 'jackfruit', 'maturity', 'agricultural ai', 'agri', 'grad-cam', 'explainable vision', 'resnet', 'efficientnet', 'swin', 'convnext', 'crop', 'harvest'],
            answer: "**XAI-JackNet: Explainable Deep Learning for Jackfruit Maturity Classification** (Jan 2026 - Present)\n\nA research-oriented deep learning framework for **automated jackfruit maturity classification** using explainable AI - targeting manual assessment problems in harvesting, quality control, and supply-chain management.\n\n**Key Highlights:**\n- Dataset: **15,000 jackfruit images** across 5 maturity classes (W12, W34, W56, W78, W910)\n- **XAI-JackNet V3** achieved **91.62% accuracy** with Grad-CAM-based interpretability\n- Compared baseline models: **ResNet50, EfficientNetV2-S, Swin Transformer, ConvNeXt**\n- Explored attention mechanisms, feature fusion, and XAI for real-world agriculture\n\n**Tech Stack:** PyTorch, Computer Vision, Explainable AI, Attention Mechanisms, Feature Fusion",
            followUps: ["Tell me about his other projects", "What is Explainable AI?", "What is Grad-CAM?"]
        },
        {
            topic: 'Health-Mind-AI',
            keywords: ['health mind', 'healthmind', 'health-mind', 'healthcare platform', 'medical app', 'electron', 'healthcare ecosystem', 'diagnostic ai', 'xray', 'dermatology', 'retinal', 'dental'],
            answer: "**Health-Mind-AI: A Next-Generation AI Healthcare Ecosystem** (Oct 2025 - Present)\n\nA holistic healthcare platform leveraging state-of-the-art ML to assist doctors in diagnostics and empower patients - available as both a **web app** and a **native desktop application**.\n\n**Key Features:**\n- **Multi-Specialty AI Screening** - analyzes medical imaging across X-Rays, dermatology, dental, and retinal disciplines\n- **Explainable AI (XAI)** - diagnostic transparency for clinicians\n- **Smart Patient Dashboard** - AI health companion, medication tracking, Longitudinal Lab Tracker\n- **Cross-Platform** - packaged with Electron for desktop and web access\n\n**Tech Stack:** Next.js, Electron, React, Tailwind CSS, Python (FastAPI), Supabase, Vector RAG, LLMs",
            followUps: ["What other full-stack projects has he built?", "What is RAG?", "Tell me about his other AI/ML projects"]
        },
        {
            topic: 'NLP projects',
            keywords: ['nlp projects', 'nlp project', 'nlp research', 'natural language processing', 'nlp', 'natural language', 'translation', 'speech', 'multilingual', 'audio translator', 'pdf query', 'query application', 'wav2vec', 'mbart', 'translator', 'document'],
            answer: "Ashvin has built multiple **NLP and Speech AI** projects:\n\n1. **Multilingual News Audio Translator (Flask UI)** (Jan-Apr 2025)\n   - End-to-end Flask UI converting spoken news to translated audio\n   - Wav2Vec 2.0 (ASR) + mBART with RL (NMT) + FastSpeech 2 (TTS)\n\n2. **PDF Query Application** (Jan-Jun 2024)\n   - Chat with PDF documents using LLMs\n   - FAISS vector store + LangChain + Google Gemini Pro\n\n3. **Language Translator** (Jan 2025)\n   - Hugging Face MarianMT models + Google Translate fallback\n\n4. **Multilingual Audio Translator (Training and Deployment)** (Apr 2025)\n   - Reproducible training notebooks for Wav2Vec 2.0 + mBART",
            followUps: ["What is RAG?", "Tell me about the PDF Query App", "What NLP tools does he use?"]
        },
        {
            topic: 'projects',
            keywords: ['projects', 'project', 'portfolio', 'built', 'created', 'developed', 'what has he made', 'github', 'show me'],
            answer: "Here is an overview of Ashvin's **key projects**:\n\n**Featured Research:**\n- MAGMF-Net (Alzheimer's AI, M.Tech thesis)\n- XAI-JackNet (Explainable Agricultural AI)\n- Health-Mind-AI (Healthcare Ecosystem)\n\n**NLP and Speech:**\n- Multilingual News Audio Translator\n- PDF Query Application (RAG + Gemini)\n- Language Translator\n\n**Robotics:**\n- Weed Detection Robot (ROS + Transformer vision)\n- 4-Legged Emoji Bot (Quadrobot, Arduino)\n\n**Data Science:**\n- Fraudulent Transaction Detection (Random Forest)\n- Simple Google PageRank Algorithm",
            followUps: ["Tell me about MAGMF-Net", "Explain the Weed Detection Robot", "What NLP projects has he built?"]
        },
        {
            topic: 'skills',
            keywords: ['skill', 'skills', 'technical skills', 'stack', 'tech stack', 'technologies', 'knows', 'proficient', 'what can he do', 'competencies', 'languages', 'programming languages'],
            answer: "**Ashvin's Technical Skills (Periodic Table of My Stack - 28 Skills):**\n\n**1. Core AI & ML (8 skills):**\n- Python (96% • Mastery)\n- Computer Vision (93% • Mastery)\n- Explainable AI / XAI (87% • Advanced)\n- PyTorch (86% • Advanced)\n- Scikit-Learn (85% • Advanced)\n- Graph Learning / GNNs (83% • Advanced)\n- Grad-CAM Saliency (80% • Advanced)\n- NetworkX (72% • Proficient)\n\n**2. Web Development (5 skills):**\n- FastAPI (94% • Mastery)\n- HTML · CSS · JavaScript (89% • Advanced)\n- SQL & Databases (82% • Advanced)\n- React & Next.js (70% • Proficient)\n- Spring Boot (64% • Novice)\n\n**3. Robotics & Systems (4 skills):**\n- C & C++ (97% • Mastery)\n- Arduino & Firmware (93% • Mastery)\n- ROS (72% • Proficient)\n- Edge AI (68% • Novice)\n\n**4. NLP & LLMs (4 skills):**\n- NLP (82% • Advanced)\n- ChromaDB (78% • Proficient)\n- Vector RAG (75% • Proficient)\n- LangChain (64% • Novice)\n\n**5. Game Development (4 skills):**\n- Game AI (82% • Advanced)\n- Unity & C# (60% • Novice)\n- 3D Math & Shaders (58% • Novice)\n- Unreal Engine & C++ (40% • Novice)\n\n**6. Tool (3 skills):**\n- Git (85% • Advanced)\n- Supabase (80% • Advanced)\n- RabbitMQ (73% • Proficient)",
            followUps: ["Tell me about the Periodic Table", "What tools does he use?", "Tell me about his game dev skills"]
        },
        {
            topic: 'periodic table',
            keywords: ['periodic table', 'periodic stack', 'my stack', 'atomic', 'confidence level', 'confidence levels', 'confidence percentage', 'confidence', 'proficiency', 'skill tiers', 'skill ratings', 'mastery tier', 'tier', 'tiers', 'mastery'],
            answer: "**The Periodic Table of My Stack** organizes Ashvin's **28 core competencies** into 6 scientific domains and 4 proficiency tiers:\n\n**Proficiency Tiers:**\n- **Mastery (90%+):** C & C++ (97%), Python (96%), FastAPI (94%), Computer Vision (93%), Arduino & Firmware (93%)\n- **Advanced (80–89%):** HTML · CSS · JS (89%), Explainable AI (87%), PyTorch (86%), Scikit-Learn (85%), Git (85%), Graph Learning (83%), Game AI (82%), NLP (82%), SQL & Databases (82%), Supabase (80%), Grad-CAM (80%)\n- **Proficient (70–79%):** ChromaDB (78%), Vector RAG (75%), RabbitMQ (73%), ROS (72%), NetworkX (72%), React & Next.js (70%)\n- **Novice (<70%):** Edge AI (68%), LangChain (64%), Spring Boot (64%), Unity & C# (60%), 3D Math & Shaders (58%), Unreal Engine & C++ (40%)\n\nExplore the interactive table and filter by category directly in the Skills section of this portfolio!",
            followUps: ["What are his Core AI skills?", "What tools does he use?", "Tell me about Game AI"]
        },
        {
            topic: 'tools',
            keywords: ['tool', 'tools', 'dev tools', 'developer tools', 'version control', 'message broker', 'cloud database', 'tool stack'],
            answer: "**Ashvin's Developer Tools & Infrastructure:**\n\n- **Git (85% • Advanced):** Distributed version control, branching strategies, collaborative PR workflows, Git CLI, and GitHub integration.\n- **Supabase (80% • Advanced):** Cloud PostgreSQL database backend, authentication, Row Level Security (RLS), and vector extensions in **Health-Mind-AI**.\n- **RabbitMQ (73% • Proficient):** Distributed message broker enabling asynchronous queues, worker decoupling, and event pipelines at **Mastermine Technologies**.\n- **Additional Utilities:** Docker, Linux / Bash, Streamlit, Electron, Postman, VS Code.",
            followUps: ["Tell me about Git", "Tell me about Supabase", "Tell me about RabbitMQ"]
        },
        {
            topic: 'robotics',
            keywords: ['robotics skills', 'robotics skill', 'robotics and systems', 'robotics', 'robot', 'robots', 'autonomous systems', 'embedded', 'firmware', 'quadrobot', 'weed robot'],
            answer: "**Ashvin's Robotics & Embedded Systems Expertise:**\n\nAshvin graduated with a **B.Tech (Honours) in Robotics and Automation** from ASIET (CGPA **9.54**, University Rank Holder).\n\n**Core Skills:**\n- **C & C++ (97% • Mastery):** High-performance embedded firmware, algorithm implementation, and systems programming.\n- **Arduino & Firmware (93% • Mastery):** Microcontrollers, sensor integration, hardware-software interfacing, and actuator drivers.\n- **ROS (72% • Proficient):** Robot Operating System nodes, publishers/subscribers, navigation stacks, and sensor fusion.\n- **Edge AI (68% • Novice):** Deploying lightweight computer vision and deep learning models onto embedded hardware (Raspberry Pi).\n\n**Key Projects:**\n- **Weed Detection Robot:** Autonomous ROS robot with precision herbicide sprayer (IEEE published).\n- **4-Legged Emoji Bot (Quadrobot):** Arduino Nano quadruped with OLED emotions and Bluetooth app.",
            followUps: ["Tell me about the Weed Detection Robot", "Tell me about the Quadrobot", "What are his other skills?"]
        },
        {
            topic: 'web development',
            keywords: ['web dev skills', 'web dev skill', 'web skills', 'web skill', 'web development skills', 'web', 'web dev', 'web development', 'frontend', 'backend', 'fullstack', 'react', 'next.js', 'fastapi', 'spring boot', 'html', 'css', 'javascript', 'sql', 'postgresql', 'rest api'],
            answer: "**Ashvin's Web & Full-Stack Development Expertise:**\n\n- **FastAPI (94% • Mastery):** High-throughput asynchronous Python microservices, REST APIs, and ML model serving.\n- **HTML · CSS · JavaScript (89% • Advanced):** Modern responsive web interfaces, ES6+, animations, and glassmorphic UI design.\n- **SQL & Databases (82% • Advanced):** Relational schema design, PostgreSQL, SQLite, Supabase, and ChromaDB vector store.\n- **React & Next.js (70% • Proficient):** Modern component-based web applications and server-side rendering.\n- **Spring Boot (64% • Novice):** Enterprise Java microservices, scheduling, and RabbitMQ message broker pipelines at **Mastermine Technologies**.\n- **Desktop:** Cross-platform desktop apps built with Electron (**Health-Mind-AI**).",
            followUps: ["Tell me about Health-Mind-AI", "What tools does he use?", "Show me his projects"]
        },
        {
            topic: 'game development',
            keywords: ['game dev skills', 'game dev skill', 'game skills', 'game skill', 'game development skills', 'game', 'games', 'game development', 'game dev', 'game developer', 'unity', 'unreal', 'godot', 'c#', 'gameplay', 'game engine', 'shader', 'shaders', 'pathfinding', 'behavior tree', 'hlsl', '3d math'],
            answer: "**Ashvin's Game Development & Game AI Expertise:**\n\n- **Game AI (82% • Advanced):** Autonomous decision-making, NavMesh pathfinding, A* search, hierarchical Behavior Trees, Finite State Machines (FSMs), and NPC perception systems.\n- **Unity & C# (60% • Novice):** Component-based architecture, physics simulation, collision detection, and gameplay scripting.\n- **3D Math & Shaders (58% • Novice):** 3D vector transformations, quaternion rotations, custom HLSL surface shaders, and Unity Shader Graph.\n- **Unreal Engine & C++ (40% • Novice):** Gameplay framework, Blueprints, C++ integration, and real-time rendering pipelines.",
            followUps: ["What are his other skills?", "Tell me about his robotics background", "Show me his projects"]
        },
        {
            topic: 'experience',
            keywords: ['experience', 'job', 'work', 'employment', 'career', 'intern', 'internship', 'company', 'mastermine', 'asiet', 'rset', 'sunlux', 'smec', 'sinro', 'professor', 'teaching assistant', 'role', 'position'],
            answer: "**Ashvin's Work Experience:**\n\n**Assistant Professor** at ASIET (June 2026 - Present)\nTeaching CS, AI and Data Science; Placement Coordinator; Seminar Coordinator\n\n**Software Developer** at Mastermine Technologies (Aug 2025 - June 2026)\nJava Spring Boot, React.js, Electron, RabbitMQ; built async photo-matching pipeline and multi-agent LLM assistant\n\n**Teaching Assistant** at RSET (Dec 2025 - Mar 2026)\nConducted AI/ML labs for engineering undergrads; viva evaluation and mentoring\n\n**Hardware Systems Intern** at Sunlux Technovations (Feb-Apr 2024)\nAssembly language, microprocessor programs, hardware-software co-design\n\n**Automation Intern** at SMEC Automation (May 2023, 5 days)\nPLCs, HMI, SCADA, process control training\n\n**Robotics Intern** at Sinro Robotics (Nov 2022, 5 days)\nArduino robotics: line-following, obstacle-avoidance",
            followUps: ["Tell me about his teaching role", "What did he do at Mastermine?", "What is his academic background?"]
        },
        {
            topic: 'teaching',
            keywords: ['teaching', 'teach', 'course', 'courses', 'subject', 'classroom', 'student', 'students', 'mentoring', 'mentorship', 'asiet', 'professor', 'semester', 'placement coordinator', 'seminar', 'lab'],
            answer: "Ashvin is an **Assistant Professor at ASIET** (since June 2026), teaching and mentoring at the undergraduate and honours level.\n\n**2026-27 Academic Year Courses:**\n- Algorithmic Thinking with Python - S1 Mechanical Engineering\n- Placement Training - S1 Data Science, S3 AI, S7 Data Science, S7 AI\n- Seminar Coordination - student presentations and reviews\n\n**Roles:**\n- Placement Coordinator for Data Science students\n- Student Mentorship: **50+ students** mentored\n- Implements Outcome-Based Education (OBE) principles\n- Supervises honours-level research programs",
            followUps: ["Tell me about his experience at Mastermine", "Tell me about the IndiaAI Fellowship", "What is his education?"]
        },
        {
            topic: 'education',
            keywords: ['education', 'degree', 'university', 'college', 'cgpa', 'grade', 'mtech', 'btech', 'rajagiri', 'rset', 'adi shankara', 'qualified', 'graduated', 'school'],
            answer: "**Ashvin's Educational Background:**\n\n**M.Tech CSE (AI and ML)** - Rajagiri School of Engineering and Technology\n- CGPA: **9.71** | 2024-2026\n- Merit Topper (First Rank)\n\n**B.Tech (Honours) Robotics and Automation** - Adi Shankara Institute of Engineering and Technology\n- CGPA: **9.54** | 2020-2024\n- University Rank Holder with Honours\n\n**Higher Secondary (12th)** - St. Mary's Public School, Thamarachal\n- Score: **92.6%** | 2020 | Computer/Maths\n\n**High School (10th)** - St. Mary's Public School, Thamarachal\n- Score: **90.6%** | 2018",
            followUps: ["What achievements has he earned?", "Tell me about the IndiaAI Fellowship", "What did he study in M.Tech?"]
        },
        {
            topic: 'achievements',
            keywords: ['achievement', 'award', 'recognition', 'honour', 'honor', 'rank', 'topper', 'merit', 'accolade', 'distinction', 'fellowship'],
            answer: "**Ashvin's Key Achievements:**\n\n**IndiaAI Fellowship** - IndiaAI Mission, Government of India (May 2026)\nSelected for research on Multimodal Graph Learning for Early Alzheimer's Disease Classification\n\n**M.Tech First Rank (Merit Topper)** - RSET (May 2026)\nCGPA: **9.71** in M.Tech CSE (AI and ML)\n\n**B.Tech University Rank Holder with Honours** - ASIET (June 2024)\nCGPA: **9.54** in B.Tech Robotics and Automation",
            followUps: ["Tell me about the IndiaAI Fellowship", "What research did he do for M.Tech?", "Tell me about his education"]
        },
        {
            topic: 'IndiaAI Fellowship',
            keywords: ['indiaai', 'india ai', 'fellowship', 'government of india', 'govt', 'ministry', 'prestigious'],
            answer: "**IndiaAI Fellowship** (May 2026)\n\nAshvin was **selected for the prestigious IndiaAI Fellowship** by the **IndiaAI Mission, Government of India** - one of the most competitive AI research fellowships in the country.\n\n**Research Topic:** Multimodal Graph Learning for Early Alzheimer's Disease Classification\n\nThis fellowship recognizes his work on the **MAGMF-Net** project, which fuses MRI, DTI, and genomic data using Graph Neural Networks to classify Alzheimer's progression stages (CN to MCI to AD).",
            followUps: ["Tell me more about MAGMF-Net", "What other achievements does he have?", "Tell me about his education"]
        },
        {
            topic: 'publication',
            keywords: ['publication', 'publications', 'published', 'paper', 'papers', 'ieee', 'journal', 'conference', 'weed detection', 'hybrid transformer', 'access conference', 'doi', 'research paper', 'author', 'halluchain', 'hallucination', 'icimrbe', 'multi-agent'],
            answer: "**Ashvin's IEEE Research Publications:**\n\n1. **HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines** (IEEE · ICIMRBE 2026)\n   - **Authors:** Amrutah Muralidharan Nair, Sharon Susan Jacob, Anusha P S, Aswathy Jayakrishnan, **Ashvin Manoj**, and Shreya V Nathan\n   - **Published at:** In 2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE), Ernakulam, India, August 4–6, 2026. IEEE.\n   - **DOI:** [10.1109/ICIMRBE70745.2026.11709899](https://doi.org/10.1109/ICIMRBE70745.2026.11709899)\n   - [IEEE Xplore Record](https://ieeexplore.ieee.org/document/11709899)\n\n2. **A Hybrid Transformer Model Approach for Precision Weed Detection** (IEEE ACCESS 2025)\n   - **Authors:** S. Krishnan, M. Karuppasamypandiyan, and **A. Manoj**\n   - **Published at:** 2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS), Ernakulam, India, 2025, pp. 1-7\n   - **DOI:** [10.1109/ACCESS65134.2025.11135583](https://doi.org/10.1109/ACCESS65134.2025.11135583)\n   - Connected Project: **Weed Detection Robot**",
            followUps: ["Tell me about HalluChain", "Tell me about the Weed Detection Robot", "What other projects has he built?"]
        },
        {
            topic: 'HalluChain',
            keywords: ['halluchain', 'hallucination', 'cascade hallucination', 'multi-agent', 'multi agent', 'agent pipeline', 'icimrbe', 'llm pipeline', 'agentic llm'],
            answer: "**HalluChain: Measuring and Controlling Cascade Hallucination Propagation in Multi-Agent LLM Pipelines** (IEEE · ICIMRBE 2026)\n\nAn IEEE-published research paper introducing empirical measurement and control frameworks for mitigating cascading hallucination propagation across multi-agent LLM reasoning chains.\n\n**Authors:** Amrutah Muralidharan Nair, Sharon Susan Jacob, Anusha P S, Aswathy Jayakrishnan, **Ashvin Manoj**, and Shreya V Nathan\n\n**Conference:** 2026 2nd International Conference on Innovations in Mechanical, Robotics, Computing and Biomedical Engineering (ICIMRBE), Ernakulam, India, August 4–6, 2026. IEEE.\n\n**DOI:** [10.1109/ICIMRBE70745.2026.11709899](https://doi.org/10.1109/ICIMRBE70745.2026.11709899)\n**IEEE Xplore:** [ieeexplore.ieee.org/document/11709899](https://ieeexplore.ieee.org/document/11709899)",
            followUps: ["Tell me about his other publications", "Tell me about his LLM experience", "What are his research interests?"]
        },
        {
            topic: 'Weed Detection Robot',
            keywords: ['weed', 'weed robot', 'weed detection', 'agriculture', 'agricultural robot', 'herbicide', 'sprayer', 'ros', 'precision', 'field', 'crop', 'farming'],
            answer: "**Weed Detection Robot** (Apr 2025)\n\nAn autonomous ROS-based robot combining transformer-based vision models and ROS perception/control nodes to detect weeds and trigger a precision herbicide sprayer for field-scale automation.\n\n**Key Highlights:**\n- Transformer-based vision model for real-time weed detection\n- ROS nodes for perception, navigation, and actuator control\n- Herbicide sprayer integration for precision application\n- Designed for edge deployment on Raspberry Pi/embedded hardware\n\n**IEEE Published:** A Hybrid Transformer Model Approach for Precision Weed Detection (2025 ACCESS Conference)\n\n[GitHub](https://github.com/ashvinmanojk289/Weed-Detection-Robot)",
            followUps: ["Tell me about his IEEE publication", "What other robotics projects has he built?", "What is ROS?"]
        },
        {
            topic: 'Quadrobot',
            keywords: ['quadrobot', 'emoji bot', 'quadruped', 'four legged', '4 legged', 'arduino', 'bluetooth', 'servo', 'locomotion', 'oled', 'hc-05'],
            answer: "**4-Legged Emoji Bot (Quadrobot)** (Jan 2025)\n\nAn interactive Arduino Nano quadruped robot that displays emojis on an OLED screen and is controlled via a Bluetooth mobile app.\n\n**Key Highlights:**\n- Arduino Nano firmware with servo-based quadruped locomotion\n- OLED emoji display (facial expressions)\n- Bluetooth (HC-05) wireless mobile app control\n- Assembly guides, circuit diagrams, and customization notes\n\n[GitHub](https://github.com/ashvinmanojk289/Quadrobot)",
            followUps: ["Tell me about his other robotics projects", "What is his robotics background?", "Tell me about his B.Tech degree"]
        },
        {
            topic: 'Fraudulent Transaction Detection',
            keywords: ['fraud', 'fraudulent', 'transaction', 'anomaly detection', 'random forest', 'finance', 'flask app', 'csv', 'class imbalance'],
            answer: "**Fraudulent Transaction Detection** (Mar 2026)\n\nA Flask web app and ML pipeline for fraudulent transaction detection.\n\n**Key Highlights:**\n- Random Forest model with class imbalance handling\n- Evaluation metrics: ROC, precision/recall\n- Flask UI for uploading CSVs and viewing prediction results\n- Training pipeline with data preprocessing\n\n[GitHub](https://github.com/ashvinmanojk289/Fraudulent-Transaction-Detection)",
            followUps: ["Tell me about his other data science projects", "What ML skills does he have?", "Show me all projects"]
        },
        {
            topic: 'PageRank',
            keywords: ['pagerank', 'page rank', 'google algorithm', 'graph algorithm', 'ranking algorithm', 'node authority'],
            answer: "**Simple Google PageRank Algorithm** (Jan 2025)\n\nA Python implementation of the classic PageRank algorithm using NetworkX, with interactive visualization.\n\n**Key Highlights:**\n- PageRank computation with configurable damping and convergence criteria\n- Graph visualization using Matplotlib with node sizes proportional to rank\n- Demonstrates iterative convergence and graph-based ranking\n\n[GitHub](https://github.com/ashvinmanojk289/Simple-Google-PageRank-Algorithm)",
            followUps: ["Tell me about his graph learning research", "What are GNNs?", "Show me all his projects"]
        },
        {
            topic: 'certifications',
            keywords: ['certification', 'certificate', 'certifications', 'course', 'mooc', 'nptel', 'coursera', 'google', 'credential', 'online'],
            answer: "**Ashvin's Certifications:**\n\n**AI/ML:**\n- AI-based Predictive Analysis for Disease Diagnosis - FDP, RSET (Mar 2026)\n- Introduction to LLMs - NPTEL, IIT Madras (Oct 2025)\n- Generative AI Learning Path - Coursera, Google Cloud (Apr 2025)\n- GenAI for UX Designers - Coursera (Apr 2025)\n- Prompt Engineering - Infosys Springboard (Apr 2025)\n\n**Data and Software:**\n- Google Data Analytics - Google Career Certificates (Jul 2025)\n- Introduction to Software Engineering - Coursera, IBM (Oct 2025)\n- Programming, Data Structures and Algorithms Using Python - NPTEL, IIT Madras (Sep 2021)\n\n**Robotics:**\n- Wheeled Mobile Robots - NPTEL, IIT Madras (Mar 2024)\n- Automation in Production Systems - NPTEL, IIT Kharagpur (Oct 2023)",
            followUps: ["Tell me about his LLM experience", "What NLP skills does he have?", "Tell me about his education"]
        },
        {
            topic: 'contact',
            keywords: ['contact', 'email', 'phone', 'linkedin', 'github', 'reach', 'hire', 'collaborate', 'social', 'get in touch', 'message', 'connect'],
            answer: "You can reach Ashvin through multiple channels:\n\n**Email:** ashvinmanojk@gmail.com\n**LinkedIn:** [ashvinmanojk289](https://www.linkedin.com/in/ashvinmanojk289)\n**GitHub:** [ashvinmanojk289](https://github.com/ashvinmanojk289)\n\nOr use the **Contact Form** at the bottom of this page to send him a direct message! He is open to:\n- Research collaborations\n- AI/ML engineering projects\n- Academic opportunities",
            followUps: ["Download his resume", "What is he currently working on?", "Tell me about his experience"]
        },
        {
            topic: 'resume',
            keywords: ['resume', 'cv', 'curriculum vitae', 'download', 'pdf', 'download resume'],
            answer: "You can **[download Ashvin's Resume (PDF)](assets/Ashvin%20Manoj%20Resume.pdf)** directly.\n\nThe resume covers his:\n- AI/ML research and projects\n- Work experience (Professor, Software Developer, Internships)\n- Education (M.Tech CGPA 9.71, B.Tech CGPA 9.54)\n- Technical skills and certifications\n- IEEE publications (HalluChain & Weed Detection)",
            followUps: ["Tell me about his experience", "What projects has he built?", "How can I contact Ashvin?"]
        },
        {
            topic: 'Mastermine',
            keywords: ['mastermine', 'mastermine technologies', 'software developer', 'spring', 'springboot', 'multi-agent', 'llm assistant', 'photo management'],
            answer: "**Software Developer at Mastermine Technologies** (Aug 2025 - June 2026)\n\nEngineered backend services, frontend workflows, and desktop packaging for a cross-platform product stack.\n\n**Key Contributions:**\n- Implemented asynchronous photo-matching pipeline using Spring Scheduler, RabbitMQ, and Python workers\n- Developed a **multi-agent LLM analytics assistant** for automated insight generation and decision support\n- Implemented safe cascading deletion and database integrity controls\n- Improved application performance and UX for large-scale photo management workflows\n\n**Tech Stack:** Java Spring Boot, React.js, Electron, RabbitMQ, Python, Multi-Agent LLMs",
            followUps: ["Tell me about his teaching role", "What other work experience does he have?", "What LLM skills does he have?"]
        }
    ];
}

function buildGlossary() {
    return [
        {
            keywords: ['graph neural network', 'gnn', 'graph transformer', 'graph learning', 'gnns'],
            answer: "**Graph Neural Networks (GNNs)** are deep learning models that operate on graph-structured data (nodes and edges). They learn representations by aggregating information from neighboring nodes.\n\n**Ashvin's GNN applications:**\n- Brain connectivity graphs for Alzheimer's classification (MAGMF-Net, IndiaAI Fellowship)\n- PageRank algorithm exploration with NetworkX\n- Graph Transformers with attention-guided fusion for multimodal medical data\n\nConfidence: **83% (Advanced)** in Graph Learning.",
            followUps: ["Tell me about MAGMF-Net", "What are his research interests?", "What is NetworkX?"]
        },
        {
            keywords: ['transformer', 'attention mechanism', 'self-attention', 'mbart', 'wav2vec', 'bert'],
            answer: "**Transformers** use self-attention mechanisms to model relationships in sequences/graphs without recurrence. Ashvin applies them across domains:\n\n- **Wav2Vec 2.0** - Speech recognition (ASR) in his Audio Translator\n- **mBART** - Neural machine translation\n- **Hybrid Transformer** - Weed detection vision model (IEEE published)\n- **Graph Transformers** - Attention-guided fusion in MAGMF-Net",
            followUps: ["Tell me about the Audio Translator project", "What is MAGMF-Net?", "Tell me about the Weed Detection Robot"]
        },
        {
            keywords: ['rag', 'retrieval augmented generation', 'vector database', 'chromadb', 'faiss', 'vector rag', 'document retrieval'],
            answer: "**Retrieval-Augmented Generation (RAG)** combines LLMs with a vector database to answer questions using specific knowledge sources without hallucination.\n\n**Ashvin's RAG applications:**\n- **PDF Query Application** - FAISS + LangChain + Google Gemini Pro for document Q&A\n- **Health-Mind-AI** - Vector RAG for local, secure health knowledge\n- **ChromaDB** used as vector store in the health platform\n\nConfidence: **75% (Vector RAG)**, **78% (ChromaDB)**.",
            followUps: ["Tell me about the PDF Query App", "Tell me about Health-Mind-AI", "Tell me about LangChain"]
        },
        {
            keywords: ['explainable ai', 'xai', 'grad-cam', 'interpretability', 'interpretable', 'explainability'],
            answer: "**Explainable AI (XAI)** makes model predictions transparent and interpretable - critical for medical and high-stakes applications.\n\n**Ashvin's XAI work:**\n- **XAI-JackNet** - Grad-CAM based interpretability for jackfruit maturity classification (91.62% accuracy)\n- **Health-Mind-AI** - XAI layer ensures diagnostic transparency for doctors\n- **MAGMF-Net** - Brain connectivity analysis for explainable neurological disease modeling\n\nConfidence: **87% (Explainable AI)**, **80% (Grad-CAM)**.",
            followUps: ["Tell me about XAI-JackNet", "Tell me about MAGMF-Net", "What is Computer Vision?"]
        },
        {
            keywords: ['ros', 'robot operating system', 'autonomous robot', 'navigation', 'actuator', 'sensor'],
            answer: "**ROS (Robot Operating System)** is a flexible framework for writing robot software (72% confidence • Proficient):\n\n- ROS perception nodes for real-time weed detection\n- Navigation and actuator control nodes\n- Herbicide sprayer actuation integration\n- Edge deployment on Raspberry Pi in the **Weed Detection Robot** project\n\nAshvin also holds a B.Tech (Hons) in Robotics and Automation.",
            followUps: ["Tell me about the Weed Detection Robot", "What are his robotics skills?", "Tell me about Edge AI"]
        },
        {
            keywords: ['llm', 'large language model', 'gpt', 'gemini', 'chatgpt', 'fine-tuning', 'generative ai'],
            answer: "**Large Language Models (LLMs)** are Ashvin's active area of expertise:\n\n- Built a **multi-agent LLM analytics assistant** at Mastermine Technologies\n- Used **Google Gemini Pro** in the PDF Query Application (LangChain integration)\n- LLMs power the AI health companion in **Health-Mind-AI**\n- Certified: Introduction to LLMs (NPTEL, IIT Madras)\n- Teaches LLM concepts as part of his courses at ASIET",
            followUps: ["Tell me about Mastermine Technologies", "Tell me about the PDF Query App", "Tell me about LangChain"]
        },
        {
            keywords: ['game ai', 'game development', 'unity', 'unreal engine', 'pathfinding', 'behavior trees', 'behavior tree', 'game developer', 'a* search', 'navmesh'],
            answer: "**Game AI & Game Development** (Game AI: **82% • Advanced**):\n\n- **Game AI:** NavMesh navigation, A* search algorithms, hierarchical Behavior Trees, Finite State Machines (FSMs), and sensory decision-making for autonomous NPCs.\n- **Unity & C# (60% • Novice):** Gameplay systems, physics interactions, and custom component architectures.\n- **Unreal Engine & C++ (40% • Novice):** High-fidelity rendering, Blueprint integration, and optimized performance.\n- **3D Mathematics & Shaders (58% • Novice):** Vector transformations, quaternions, and custom HLSL surface shaders.",
            followUps: ["What are Ashvin's technical skills?", "Tell me about his robotics background", "Show me his projects"]
        },
        {
            keywords: ['git', 'github', 'version control', 'git cli', 'branching'],
            answer: "**Git** is Ashvin's primary version control system (**85% confidence • Advanced**):\n\n- Production source control, semantic branching, conflict resolution, and PR review workflows.\n- All research and engineering repositories maintained on GitHub ([@ashvinmanojk289](https://github.com/ashvinmanojk289)).\n- Teaches Git and collaborative coding best practices to undergraduate engineering students.",
            followUps: ["What tools does he use?", "Tell me about Supabase", "Tell me about RabbitMQ"]
        },
        {
            keywords: ['supabase', 'baas', 'postgresql backend', 'row level security', 'rls'],
            answer: "**Supabase** is an open-source Backend-as-a-Service built on PostgreSQL (**80% confidence • Advanced**):\n\n- Used as the primary backend database and authentication system in **Health-Mind-AI**.\n- Leveraged for Row Level Security (RLS), real-time database subscriptions, and vector similarity search for clinical data.",
            followUps: ["Tell me about Health-Mind-AI", "What tools does he use?", "What are his web dev skills?"]
        },
        {
            keywords: ['rabbitmq', 'message broker', 'amqp', 'task queue', 'message queue'],
            answer: "**RabbitMQ** is a distributed message broker (**73% confidence • Proficient**):\n\n- Utilized in production at **Mastermine Technologies**.\n- Engineered asynchronous photo-matching queues that decoupled the Java Spring Boot backend from heavy background Python processing workers.\n- Ensured high throughput, fault tolerance, and message durability under heavy payloads.",
            followUps: ["Tell me about Mastermine Technologies", "What tools does he use?", "What are his backend skills?"]
        },
        {
            keywords: ['langchain', 'lang chain', 'llm framework', 'prompt chains'],
            answer: "**LangChain** is an orchestration framework for developing applications powered by LLMs (**64% confidence • Novice**):\n\n- Utilized in Ashvin's **PDF Query Application** to orchestrate retrieval chains with FAISS vector store and Google Gemini Pro.\n- Implements prompt templates, document chunking, embeddings extraction, and conversational memory.",
            followUps: ["Tell me about the PDF Query App", "What is RAG?", "What are his NLP projects?"]
        },
        {
            keywords: ['computer vision', 'cv', 'object detection', 'deep features', 'image classification', 'vision model'],
            answer: "**Computer Vision** is one of Ashvin's core mastery domains (**93% confidence • Mastery**):\n\n- **XAI-JackNet:** Multi-class maturity classification using ResNet, EfficientNet, Swin, and ConvNeXt with 91.62% accuracy.\n- **Weed Detection Robot:** Precision agricultural vision with hybrid transformers (IEEE published).\n- **Health-Mind-AI:** Multi-specialty medical imaging diagnostics across dermatology, dental, retinal, and X-ray modalities.",
            followUps: ["Tell me about XAI-JackNet", "Tell me about the Weed Detection Robot", "What is Explainable AI?"]
        },
        {
            keywords: ['edge ai', 'embedded ai', 'raspberry pi', 'jetson', 'tinyml', 'tiny ml'],
            answer: "**Edge AI** involves deploying lightweight deep learning models directly on edge devices (**68% confidence • Novice**):\n\n- Deployed real-time transformer and CNN vision models onto embedded hardware (Raspberry Pi) for the **Weed Detection Robot**.\n- Optimizes model latency, memory footprint, and low-power inference for autonomous agricultural robotics.",
            followUps: ["Tell me about the Weed Detection Robot", "What are his robotics skills?", "Show me his projects"]
        },
        {
            keywords: ['networkx', 'graph analysis', 'graph algorithms', 'pagerank algorithm'],
            answer: "**NetworkX** is a Python library for studying the structure, dynamics, and functions of complex networks (**72% confidence • Proficient**):\n\n- Used in Ashvin's **Simple Google PageRank Algorithm** implementation for graph generation, damping iteration, and node authority visualization.\n- Complements his research in Graph Neural Networks (GNNs) and topological brain network analysis in **MAGMF-Net**.",
            followUps: ["Tell me about the PageRank project", "Tell me about MAGMF-Net", "What are GNNs?"]
        },
        {
            keywords: ['python', 'python3', 'python programming'],
            answer: "**Python** is Ashvin's primary AI/ML and scientific programming language (**96% confidence • Mastery**):\n\n- Used daily for deep learning architecture development (**PyTorch**), classical ML (**Scikit-Learn**), asynchronous backend APIs (**FastAPI**), and graph intelligence (**NetworkX**).\n- Core language for his IndiaAI Fellowship research project (**MAGMF-Net**) and agricultural AI (**XAI-JackNet**).\n- Certified in *Programming, Data Structures and Algorithms Using Python* (NPTEL, IIT Madras).",
            followUps: ["What are his Core AI skills?", "Tell me about MAGMF-Net", "Tell me about PyTorch"]
        },
        {
            keywords: ['c++', 'c & c++', 'cpp', 'c language'],
            answer: "**C & C++** is Ashvin's highest proficiency systems language (**97% confidence • Mastery**):\n\n- Applied in high-performance embedded systems, robotics microcontrollers, and hardware-software co-design.\n- Used for real-time control algorithms, Arduino robotics firmware (**Quadrobot**), and Unreal Engine gameplay architectures.\n- B.Tech Honours background in Robotics and Automation.",
            followUps: ["What are his robotics skills?", "Tell me about the Quadrobot", "Tell me about Game AI"]
        },
        {
            keywords: ['fastapi', 'fast api'],
            answer: "**FastAPI** is Ashvin's go-to Python web framework for high-throughput APIs (**94% confidence • Mastery**):\n\n- Powers the backend microservices and real-time ML diagnostic inference in **Health-Mind-AI**.\n- Implements asynchronous endpoints, Pydantic data schemas, automated OpenAPI documentation, and fast JSON serialization.",
            followUps: ["Tell me about Health-Mind-AI", "What are his web dev skills?", "What tools does he use?"]
        },
        {
            keywords: ['pytorch', 'torch'],
            answer: "**PyTorch** is Ashvin's primary deep learning framework (**86% confidence • Advanced**):\n\n- Implemented multimodal attention networks, Graph Neural Networks (GNNs), and Graph Transformers in **MAGMF-Net**.\n- Built explainable computer vision models (ResNet, EfficientNet, Swin, ConvNeXt) in **XAI-JackNet**.\n- Utilizes GPU acceleration (CUDA), custom loss functions, and reproducible PyTorch workflows.",
            followUps: ["Tell me about MAGMF-Net", "Tell me about XAI-JackNet", "What is Explainable AI?"]
        },
        {
            keywords: ['scikit-learn', 'scikit learn', 'sklearn'],
            answer: "**Scikit-Learn** is Ashvin's classical machine learning library (**85% confidence • Advanced**):\n\n- Applied in feature engineering, cross-validation, hyperparameter tuning, and ensemble modeling.\n- Built financial anomaly and fraud detection models using Random Forest in his **Fraudulent Transaction Detection** pipeline.",
            followUps: ["Tell me about Fraudulent Transaction Detection", "What are his Core AI skills?", "Show me his projects"]
        }
    ];
}

/* ─────────────────────────────────────────
   EXPERIENCE DETAIL EXPANDABLES
───────────────────────────────────────── */
function initExperienceExpandables() {
    const expandBtns = document.querySelectorAll('.exp-expand-btn');
    expandBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const panel = btn.nextElementSibling;
            if (!panel) return;
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            const shouldExpand = !isExpanded;

            btn.setAttribute('aria-expanded', String(shouldExpand));
            const span = btn.querySelector('span');
            if (span) {
                span.textContent = shouldExpand ? 'Hide Details' : 'Show Details';
            }

            if (shouldExpand) {
                panel.classList.add('expanded');
                panel.style.overflow = 'hidden';
                panel.style.maxHeight = 'none';
                const targetH = panel.scrollHeight;
                panel.style.maxHeight = '0px';
                panel.offsetHeight; // Force reflow
                panel.style.maxHeight = `${targetH + 40}px`;

                const onExpandEnd = (e) => {
                    if (e.target !== panel) return;
                    panel.removeEventListener('transitionend', onExpandEnd);
                    if (panel.classList.contains('expanded')) {
                        panel.style.maxHeight = 'none';
                        panel.style.overflow = 'visible';
                    }
                };
                panel.addEventListener('transitionend', onExpandEnd);
                setTimeout(() => {
                    if (panel.classList.contains('expanded') && panel.style.maxHeight !== 'none') {
                        panel.style.maxHeight = 'none';
                        panel.style.overflow = 'visible';
                    }
                }, 450);
            } else {
                panel.classList.remove('expanded');
                panel.style.overflow = 'hidden';
                panel.style.maxHeight = `${panel.scrollHeight}px`;
                panel.offsetHeight; // Force reflow
                panel.style.maxHeight = '0px';
            }
        });
    });
}

/* ─────────────────────────────────────────
   TEACHING PORTFOLIO ACCORDIONS
───────────────────────────────────────── */
function initTeachingPortfolioAccordions() {
    const viewMoreBtns = document.querySelectorAll('.semester-view-more-btn');
    viewMoreBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.teaching-semester-card');
            const collapse = card ? card.querySelector('.semester-courses-collapse') : null;
            if (!collapse) return;

            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            const shouldExpand = !isExpanded;

            btn.setAttribute('aria-expanded', String(shouldExpand));
            btn.classList.toggle('expanded', shouldExpand);
            const span = btn.querySelector('span');
            if (span) {
                span.textContent = shouldExpand ? 'View Less' : 'View More';
            }

            // Ensure parent panel does not clip during course animation
            const parentPanel = btn.closest('.exp-details-panel');
            if (parentPanel) {
                parentPanel.style.maxHeight = 'none';
                parentPanel.style.overflow = 'visible';
            }

            if (shouldExpand) {
                collapse.classList.add('open');
                collapse.style.overflow = 'hidden';
                collapse.style.maxHeight = 'none';
                const targetH = collapse.scrollHeight;
                collapse.style.maxHeight = '0px';
                collapse.offsetHeight; // Force reflow
                collapse.style.maxHeight = `${targetH + 30}px`;

                const onCollapseEnd = (e) => {
                    if (e.target !== collapse) return;
                    collapse.removeEventListener('transitionend', onCollapseEnd);
                    if (collapse.classList.contains('open')) {
                        collapse.style.maxHeight = 'none';
                        collapse.style.overflow = 'visible';
                    }
                };
                collapse.addEventListener('transitionend', onCollapseEnd);
                setTimeout(() => {
                    if (collapse.classList.contains('open') && collapse.style.maxHeight !== 'none') {
                        collapse.style.maxHeight = 'none';
                        collapse.style.overflow = 'visible';
                    }
                }, 400);
            } else {
                collapse.classList.remove('open');
                collapse.style.overflow = 'hidden';
                collapse.style.maxHeight = `${collapse.scrollHeight}px`;
                collapse.offsetHeight; // Force reflow
                collapse.style.maxHeight = '0px';
            }
        });
    });
}

/* ─────────────────────────────────────────
   CIRCUIT TIMELINES SCROLL PROGRESS BEAM
───────────────────────────────────────── */
function initCircuitTimelines() {
    const expSection = document.getElementById('experience');
    const eduSection = document.getElementById('education');
    if (!expSection && !eduSection) return;

    let ticking = false;

    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const winH = window.innerHeight;
            const triggerLine = winH * 0.68;

            if (expSection) {
                const rect = expSection.getBoundingClientRect();
                const totalH = rect.height;
                const progress = Math.min(Math.max((triggerLine - rect.top) / totalH, 0), 1);
                const percent = Math.round(progress * 100);
                const fillEl = document.getElementById('expCircuitFill');
                const countEl = document.getElementById('exp-telemetry-val');
                if (fillEl) fillEl.style.width = `${percent}%`;
                if (countEl) {
                    const step = Math.min(Math.floor(progress * 6) + 1, 6);
                    countEl.textContent = `0${step} / 06`;
                }
                expSection.style.setProperty('--circuit-fill', `${percent}%`);

                const expTimeline = expSection.querySelector('.exp-timeline');
                if (expTimeline) {
                    expTimeline.style.setProperty('--timeline-progress', `${percent}%`);
                }
                const expItems = expSection.querySelectorAll('.exp-item');
                expItems.forEach(item => {
                    const itemTop = item.getBoundingClientRect().top;
                    item.classList.toggle('node-lit', itemTop <= triggerLine);
                });
            }

            if (eduSection) {
                const rect = eduSection.getBoundingClientRect();
                const totalH = rect.height;
                const progress = Math.min(Math.max((triggerLine - rect.top) / totalH, 0), 1);
                const percent = Math.round(progress * 100);
                const fillEl = document.getElementById('eduCircuitFill');
                const countEl = document.getElementById('edu-telemetry-val');
                if (fillEl) fillEl.style.width = `${percent}%`;
                if (countEl) {
                    const step = Math.min(Math.floor(progress * 4) + 1, 4);
                    countEl.textContent = `0${step} / 04`;
                }
                eduSection.style.setProperty('--circuit-fill', `${percent}%`);

                const eduTimeline = eduSection.querySelector('.edu-timeline');
                if (eduTimeline) {
                    eduTimeline.style.setProperty('--timeline-progress', `${percent}%`);
                }
                const eduItems = eduSection.querySelectorAll('.edu-item');
                eduItems.forEach(item => {
                    const itemTop = item.getBoundingClientRect().top;
                    item.classList.toggle('node-lit', itemTop <= triggerLine);
                });
            }

            ticking = false;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* ─────────────────────────────────────────
   LENIS SMOOTH SCROLL
   ───────────────────────────────────────── */
function initLenis() {
    if (typeof window.Lenis === 'undefined') return;
    const lenis = new window.Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
    });

    // Store globally so panels can pause/resume scrolling
    window.globalLenis = lenis;

    const TARGET_FPS = 60;
    const FRAME_DURATION = 1000 / TARGET_FPS;
    let lastLenisTime = 0;

    function raf(time) {
        requestAnimationFrame(raf);
        if (!time) time = performance.now();
        const elapsed = time - lastLenisTime;
        if (elapsed < FRAME_DURATION - 1.0) return;
        lastLenisTime = time - (elapsed % FRAME_DURATION);
        lenis.raf(time);
    }
    requestAnimationFrame(raf);
}

/* ─────────────────────────────────────────
   MOUSE SPOTLIGHT GLOW
   ───────────────────────────────────────── */
function initMouseSpotlight() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const cards = Array.from(document.querySelectorAll('.project-item-no-img, .about-highlight-card, .cert-card, .pub-feature, .course-card, .exp-body, .edu-body, .assistant-message-body'));
    let rafPending = false;
    let lastX = 0, lastY = 0;
    const TARGET_FPS = 60;
    const FRAME_DURATION = 1000 / TARGET_FPS;
    let lastSpotlightTime = 0;

    document.addEventListener('mousemove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame((now) => {
            rafPending = false;
            if (!now) now = performance.now();
            if (now - lastSpotlightTime < FRAME_DURATION - 1.0) return;
            lastSpotlightTime = now;
            const viewH = window.innerHeight;
            for (const card of cards) {
                const rect = card.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > viewH) continue;
                card.style.setProperty('--mouse-x', `${lastX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${lastY - rect.top}px`);
            }
        });
    }, { passive: true });
}

/* ─────────────────────────────────────────
   CURTAIN WIPE TRANSITION
   ───────────────────────────────────────── */
function initCurtainWipe() {
    const overlay = document.getElementById('curtainOverlay');
    if (!overlay) return;

    window.addEventListener('pageshow', () => overlay.classList.remove('active'));

    // Remove active state on load to reveal page
    setTimeout(() => {
        overlay.classList.remove('active');
    }, 100);

    // Apply curtain wipe on internal navigation links
    const links = document.querySelectorAll('a[href^="/"], a[href^="demos/"], a[href^="http"]:not([target="_blank"])');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) return; // ignore anchor links
            e.preventDefault();
            overlay.classList.add('active');
            setTimeout(() => {
                window.location.href = href;
            }, 800);
        });
    });
}
// ─── DISABLE TEXT SELECTION ──────────────────────────────────
document.addEventListener('copy', (e) => {
  if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && !e.target.isContentEditable) {
    e.preventDefault();
  }
});

document.addEventListener('selectstart', (e) => {
  if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && !e.target.isContentEditable) {
    e.preventDefault();
  }
});

window.addEventListener('load', () => {
    if (typeof updateNavActivePill === 'function') updateNavActivePill();
    if (typeof updateStackActivePill === 'function') updateStackActivePill();
    if (typeof updateProjectActivePill === 'function') updateProjectActivePill();
});

/* ─────────────────────────────────────────
   MULTI-AGENT PORTFOLIO INTRO
───────────────────────────────────────── */
function initPortfolioIntro() {
    if (sessionStorage.getItem('introPlayed')) return;
    sessionStorage.setItem('introPlayed', '1');

    const AGENTS = [
        { id: 'AGENT_01', role: 'UI_RENDERER',    pos: 'tl', t1: 'Booting neural canvas...',   t2: '\u2713 Hero interface ready'  },
        { id: 'AGENT_02', role: 'CONTENT_PARSER',  pos: 'tr', t1: 'Parsing project matrix...',  t2: '\u2713 28 projects loaded'    },
        { id: 'AGENT_03', role: 'DATA_ENGINE',     pos: 'bl', t1: 'Compiling timeline data...', t2: '\u2713 Experience synced'     },
        { id: 'AGENT_04', role: 'DEPLOY_AGENT',    pos: 'br', t1: 'Deploying to production...', t2: '\u2713 System online'         }
    ];
    const STATUSES = [
        'INITIALIZING...', 'LOADING MODULES...', 'COMPILING ASSETS...', 'DEPLOYING...', 'SYSTEM ONLINE \u2713'
    ];

    /* Build overlay DOM */
    const intro = document.createElement('div');
    intro.id = 'portfolioIntro';
    intro.className = 'portfolio-intro';
    intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML =
        '<div class="intro-grid"></div>' +
        '<div class="intro-center">' +
          '<div style="position:relative;display:flex;align-items:center;justify-content:center;">' +
            '<div class="intro-scan-ring"></div>' +
            '<div class="intro-scan-ring"></div>' +
            '<div class="intro-scan-ring"></div>' +
            '<div class="intro-center-logo" id="introCenterLogo">' +
              '<span class="intro-logo-am">AM</span><span class="intro-logo-dot">.</span>' +
            '</div>' +
          '</div>' +
          '<div class="intro-status-text" id="introStatus">INITIALIZING...</div>' +
        '</div>' +
        AGENTS.map(a =>
          '<div class="intro-agent" data-pos="' + a.pos + '" id="ia_' + a.id + '">' +
            '<div class="agent-hdr">' +
              '<div class="agent-dot"></div>' +
              '<span class="agent-id">' + a.id + '</span>' +
              '<span class="agent-role">' + a.role + '</span>' +
            '</div>' +
            '<div class="agent-task" id="at_' + a.id + '"><span class="cur"></span></div>' +
            '<div class="agent-prog-bar"><div class="agent-prog-fill" id="ap_' + a.id + '"></div></div>' +
            '<div class="agent-done" id="ad_' + a.id + '">\u25CF TASK COMPLETE</div>' +
          '</div>'
        ).join('') +
        '<button class="intro-skip" id="introSkip">SKIP \u2192</button>';

    document.body.prepend(intro);
    document.body.style.overflow = 'hidden';

    let dismissed = false;
    const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        intro.classList.add('intro-dismiss');
        document.body.style.overflow = '';
        setTimeout(() => intro.classList.add('intro-hidden'), 850);
    };
    document.getElementById('introSkip').addEventListener('click', dismiss);

    /* Helpers */
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    function typeText(el, text, speed = 22) {
        return new Promise(resolve => {
            el.querySelectorAll('.cur').forEach(c => c.remove());
            let i = 0;
            const iv = setInterval(() => {
                if (i < text.length) { el.textContent += text[i++]; }
                else { clearInterval(iv); resolve(); }
            }, speed);
        });
    }

    function animProg(id, ms) {
        return new Promise(resolve => {
            const fill = document.getElementById('ap_' + id);
            if (!fill) return resolve();
            const steps = 50, step = ms / steps;
            let p = 0;
            const iv = setInterval(() => {
                p = Math.min(100, p + 2);
                fill.style.width = p + '%';
                if (p >= 100) { clearInterval(iv); resolve(); }
            }, step);
        });
    }

    async function runAgent(a, delay) {
        await sleep(delay);
        const panel  = document.getElementById('ia_' + a.id);
        const taskEl = document.getElementById('at_' + a.id);
        const doneEl = document.getElementById('ad_' + a.id);
        if (!panel) return;
        panel.classList.add('agent-enter-' + a.pos);
        await sleep(280);
        taskEl.innerHTML = '<span class="cur"></span>';
        await typeText(taskEl, a.t1, 22);
        await Promise.all([animProg(a.id, 480), sleep(480)]);
        taskEl.textContent = '';
        taskEl.innerHTML = '<span class="cur"></span>';
        await typeText(taskEl, a.t2, 18);
        if (doneEl) doneEl.classList.add('show');
    }

    async function runIntro() {
        const statusEl = document.getElementById('introStatus');
        const agentPromises = AGENTS.map((a, i) => runAgent(a, i * 280));

        for (let i = 0; i < STATUSES.length; i++) {
            await sleep(i === 0 ? 300 : 480);
            if (statusEl) statusEl.textContent = STATUSES[i];
        }

        await Promise.all(agentPromises);
        await sleep(350);

        AGENTS.forEach((a, i) => {
            setTimeout(() => {
                const p = document.getElementById('ia_' + a.id);
                if (p) p.classList.add('agent-exit');
            }, i * 70);
        });

        await sleep(450);
        const cl = document.getElementById('introCenterLogo');
        if (cl) cl.classList.add('logo-exit');
        await sleep(300);
        dismiss();
    }

    runIntro();
}
