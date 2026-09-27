'use strict';

document.addEventListener('DOMContentLoaded', () => {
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
    initProjectFilter();
    initMoreCertsToggle();
    initMoreProjectsToggle();
    initPortfolioAssistant();
    initAIBg();
    initContactForm();
    fetchGitHubStats();
    initExperienceExpandables();
    initTeachingPortfolioAccordions();
    disableRightClickAndSelection();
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
   SMOOTH SCROLL NAVIGATION
───────────────────────────────────────── */
function initScrollNavigation() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const navbarEl = document.getElementById('navbar');
    const navbarH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h') || '70', 10);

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

            const offset = target.getBoundingClientRect().top + window.scrollY - navbarH;
            window.scrollTo({ top: offset, behavior: 'smooth' });
        });
    });

    // Navbar scroll state
    const updateNavbar = () => {
        if (navbarEl) {
            navbarEl.classList.toggle('scrolled', window.scrollY > 20);
        }
    };

    let navScrollFrame = 0;
    window.addEventListener('scroll', () => {
        if (navScrollFrame) return;
        navScrollFrame = requestAnimationFrame(() => {
            updateNavbar();
            navScrollFrame = 0;
        });
    }, { passive: true });

    updateNavbar();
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
   SCROLL SPY — highlight active nav link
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

    const navbarH = 80;

    const setActive = (id) => {
        navLinks.forEach(link => {
            const linkTarget = link.getAttribute('href')?.slice(1);
            link.classList.toggle('active', linkTarget === id);
        });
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
   AVATAR INTERACTION (mouse tilt / parallax)
───────────────────────────────────────── */
function initAvatarInteraction() {
    const scene = document.querySelector('.avatar-scene');
    if (!scene) return;

    // Only activate for fine pointer devices that support hover
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const frame = scene.querySelector('.avatar-frame');
    const ring = scene.querySelector('.avatar-ring');
    const glow = scene.querySelector('.avatar-glow');
    if (!frame) return;

    let rafId = null;

    const reset = () => {
        frame.style.transform = '';
        if (ring) ring.style.transform = '';
        if (glow) { glow.style.transform = ''; glow.style.opacity = ''; }
        scene.classList.remove('is-hover');
    };

    const onMove = (e) => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            const rect = scene.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = (e.clientX - cx) / (rect.width / 2); // -1..1
            const dy = (e.clientY - cy) / (rect.height / 2); // -1..1

            const rotateY = Math.max(-12, Math.min(12, dx * 12));
            const rotateX = Math.max(-10, Math.min(10, -dy * 10));
            const translateX = Math.max(-6, Math.min(6, dx * 6));
            const translateY = Math.max(-6, Math.min(6, dy * 6));

            frame.style.transform = `translate3d(${translateX}px, ${translateY}px, 16px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            if (ring) ring.style.transform = `rotate(${dx * 8}deg) translateZ(0)`;
            if (glow) { glow.style.transform = `translate3d(${translateX / 2}px, ${translateY / 2}px, 0)`; glow.style.opacity = 0.95; }
            scene.classList.add('is-hover');
        });
    };

    const onEnter = (e) => {
        scene.addEventListener('mousemove', onMove, { passive: true });
    };

    const onLeave = () => {
        scene.removeEventListener('mousemove', onMove);
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        reset();
    };

    scene.addEventListener('mouseenter', onEnter);
    scene.addEventListener('mouseleave', onLeave);

    // Safety: remove listeners when page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) onLeave();
    });
}

/* ─────────────────────────────────────────
   TYPING EFFECT
───────────────────────────────────────── */
function initTypingEffect() {
    const target = document.querySelector('.typing-effect');
    if (!target) return;

    const words = [
        'AI/ML Researcher',
        'Assistant Professor',
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentWord = words[wordIndex];
        target.textContent = currentWord.substring(0, charIndex);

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
        if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

function initStatCounters() {
    const statsSection = document.querySelector('.stats-row');
    const academicSection = document.querySelector('.academic-grid');

    const statMap = {
        'stat-projects': 15,
        'stat-pubs': 1,
        'stat-exp': 2
    };

    const academicMap = {
        'stat-courses-guided': 4,
        'stat-students-guided': 50,
        'stat-papers-guided': 3,
        'stat-seminars-guided': 12,
        'stat-sessions-guided': 30
    };

    if (typeof IntersectionObserver !== 'function') {
        Object.entries(statMap).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        });
        Object.entries(academicMap).forEach(([id, val]) => {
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

    if (academicSection) {
        let triggered = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !triggered) {
                    triggered = true;
                    Object.entries(academicMap).forEach(([id, val]) => {
                        const el = document.getElementById(id);
                        if (el) animateCount(el, val);
                    });
                    observer.disconnect();
                }
            });
        }, { threshold: 0.2 });
        observer.observe(academicSection);
    }
}

/* ─────────────────────────────────────────
   PROJECT FILTER
───────────────────────────────────────── */
function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-list .filter-btn');
    const projectItems = document.querySelectorAll('.project-grid .project-item-no-img');
    if (!filterBtns.length || !projectItems.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');

            const filterValue = this.dataset.filter;
            projectItems.forEach(item => {
                const itemCategories = (item.dataset.category || '').split(/\s+/);
                if (filterValue === 'all' || itemCategories.includes(filterValue)) {
                    item.style.display = 'flex';
                    setTimeout(() => item.classList.remove('hidden'), 0);
                } else {
                    item.classList.add('hidden');
                    setTimeout(() => { item.style.display = 'none'; }, 300);
                }
            });
        });
    });
}

/* ─────────────────────────────────────────
   MORE CERTS TOGGLE
───────────────────────────────────────── */
function initMoreCertsToggle() {
    const btn = document.getElementById('more-certs-btn');
    const list = document.getElementById('additional-moocs');
    if (!btn || !list) return;

    btn.addEventListener('click', () => {
        const isHidden = list.classList.contains('hidden');
        const spanEl = btn.querySelector('span');

        if (isHidden) {
            list.classList.remove('hidden');
            btn.classList.add('expanded');
            if (spanEl) spanEl.textContent = 'Hide Additional MOOCs';
            list.setAttribute('aria-hidden', 'false');
            btn.setAttribute('aria-expanded', 'true');
        } else {
            list.classList.add('hidden');
            btn.classList.remove('expanded');
            if (spanEl) spanEl.textContent = 'Show Additional MOOCs';
            list.setAttribute('aria-hidden', 'true');
            btn.setAttribute('aria-expanded', 'false');
        }
    });
}

/* ─────────────────────────────────────────
   MORE PROJECTS TOGGLE
───────────────────────────────────────── */
function initMoreProjectsToggle() {
    const btn = document.getElementById('more-projects-btn');
    const list = document.getElementById('additional-projects');
    if (!btn || !list) return;

    btn.addEventListener('click', () => {
        const isHidden = list.classList.contains('hidden');
        const spanEl = btn.querySelector('span');

        if (isHidden) {
            list.classList.remove('hidden');
            btn.classList.add('expanded');
            if (spanEl) spanEl.textContent = 'Hide Additional Projects';
            list.setAttribute('aria-hidden', 'false');
            btn.setAttribute('aria-expanded', 'true');
            requestAnimationFrame(() => {
                list.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });
        } else {
            list.classList.add('hidden');
            btn.classList.remove('expanded');
            if (spanEl) spanEl.textContent = 'Show Additional Projects';
            list.setAttribute('aria-hidden', 'true');
            btn.setAttribute('aria-expanded', 'false');
        }
    });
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
   GITHUB STATS (fetch live)
───────────────────────────────────────── */
function fetchGitHubStats() {
    const username = 'ashvinmanojk289';
    const reposCountEl = document.getElementById('github-repos');
    const starsCountEl = document.getElementById('github-stars');
    const activityListEl = document.getElementById('github-activity');

    if (!reposCountEl && !starsCountEl && !activityListEl) return;

    if (reposCountEl) {
        fetch(`https://api.github.com/users/${username}`)
            .then(res => res.json())
            .then(data => {
                if (typeof data.public_repos === 'number') {
                    animateCount(reposCountEl, data.public_repos);
                }
            })
            .catch(() => { if (reposCountEl) reposCountEl.textContent = '15'; });
    }

    if (starsCountEl || activityListEl) {
        fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=5`)
            .then(res => res.json())
            .then(repos => {
                if (!Array.isArray(repos)) return;
                const stars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
                if (starsCountEl) animateCount(starsCountEl, stars);

                if (activityListEl) {
                    activityListEl.innerHTML = '';
                    repos.slice(0, 3).forEach(repo => {
                        const li = document.createElement('li');
                        const date = repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString() : '–';
                        li.innerHTML = `<strong>${repo.name}</strong><span>Updated on ${date}</span>`;
                        activityListEl.appendChild(li);
                    });
                }
            })
            .catch(() => { if (starsCountEl) starsCountEl.textContent = '0'; });
    }
}

/* ─────────────────────────────────────────
   AI CANVAS BACKGROUND
───────────────────────────────────────── */
function initAIBg() {
    const canvas = document.getElementById('ai-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width, height, rafId, lastDraw = 0;
    const isMobile = window.innerWidth < 768;
    const FRAME_INTERVAL = isMobile ? (1000 / 30) : (1000 / 60); // 30fps mobile, 60fps desktop for optimal performance

    const fontSize = isMobile ? 12 : 16;
    let columns = [];
    let mousePos = { x: -9999, y: -9999 };
    let mouseMoveTimeout;

    // Matrix symbols (strictly binary 0 and 1)
    const chars = ['0', '1'];

    // Glitch ripples from click triggers
    const glitches = [];

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        // Reduce density of columns to dramatically lower draw calls
        const colSpacing = fontSize * (isMobile ? 2.8 : 1.8);
        const numCols = Math.min(isMobile ? 25 : 60, Math.ceil(width / colSpacing));
        const oldCols = [...columns];
        columns = [];

        for (let i = 0; i < numCols; i++) {
            if (oldCols[i]) {
                columns.push(oldCols[i]);
            } else {
                const col = {
                    x: i * colSpacing,
                    y: Math.random() * -height - 100,
                    speed: 1.8 + Math.random() * 2.8,
                    chars: []
                };

                // Shorter trail lengths for significantly better performance
                const length = isMobile ? (6 + Math.floor(Math.random() * 8)) : (8 + Math.floor(Math.random() * 12));
                for (let j = 0; j < length; j++) {
                    col.chars.push({
                        val: chars[Math.floor(Math.random() * chars.length)]
                    });
                }
                columns.push(col);
            }
        }
    }

    function draw() {
        const now = Date.now();
        if (now - lastDraw < FRAME_INTERVAL) { rafId = requestAnimationFrame(draw); return; }
        lastDraw = now;

        // Clear canvas with opacity for trailing fade effect
        ctx.fillStyle = 'rgba(10, 10, 13, 0.22)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = `600 ${fontSize}px monospace`;
        ctx.textAlign = 'center';

        // 1. Process click glitches
        const glitchCount = glitches.length;
        for (let gIndex = glitchCount - 1; gIndex >= 0; gIndex--) {
            const gl = glitches[gIndex];
            gl.radius += gl.speed;
            gl.alpha *= 0.94;
            if (gl.alpha < 0.02) {
                glitches.splice(gIndex, 1);
            }
        }

        // 2. Draw falling columns
        const colCount = columns.length;
        for (let c = 0; c < colCount; c++) {
            const col = columns[c];
            const distToMouse = Math.abs(col.x - mousePos.x);
            const isNearMouse = mousePos.x > -9000 && distToMouse < 90;
            const mouseFactor = isNearMouse ? (1 - distToMouse / 90) : 0;

            const speed = col.speed * (1.0 + mouseFactor * 1.6);
            col.y += speed;

            // Reset column when it goes off screen
            if (col.y > height + 150) {
                col.y = Math.random() * -180;
                col.speed = 1.8 + Math.random() * 2.8;
            }

            // Sporadically change column characters for active flickering
            const charCount = col.chars.length;
            for (let i = 0; i < charCount; i++) {
                if (Math.random() < 0.04) {
                    col.chars[i].val = chars[Math.floor(Math.random() * chars.length)];
                }
            }

            for (let i = 0; i < charCount; i++) {
                const charY = col.y - (i * fontSize * 1.15);
                if (charY < -20 || charY > height + 20) continue;

                // Base opacity based on how far back from the head the character is
                let opacity = (1.0 - (i / charCount)) * 0.45;

                // Amplify opacity if near mouse hover
                opacity += mouseFactor * 0.45;

                // Amplify/Glitch opacity if inside click glitch ripple
                if (glitches.length > 0) {
                    for (let g = 0; g < glitches.length; g++) {
                        const gl = glitches[g];
                        const dx = col.x - gl.x;
                        const dy = charY - gl.y;
                        const dist = Math.hypot(dx, dy);
                        const diff = Math.abs(dist - gl.radius);
                        if (diff < 60) {
                            opacity += (1.0 - diff / 60) * gl.alpha * 0.75;
                            if (Math.random() < 0.25) {
                                col.chars[i].val = Math.random() > 0.5 ? '1' : '0';
                            }
                        }
                    }
                }

                opacity = Math.max(0.04, Math.min(1.0, opacity));

                // Pre-calculated color interpolation steps to save layout/math updates in loop
                let charColor;
                if (i === 0) {
                    charColor = `rgba(255, 94, 54, ${opacity})`; // Orange head
                } else if (i === 1) {
                    charColor = `rgba(216, 93, 118, ${opacity})`; // Orange-violet transition
                } else if (i === 2) {
                    charColor = `rgba(177, 93, 182, ${opacity})`; // Violet-orange transition
                } else {
                    charColor = `rgba(139, 92, 246, ${opacity * 0.52})`; // Violet trail
                }

                ctx.fillStyle = charColor;
                ctx.fillText(col.chars[i].val, col.x, charY);
            }
        }

        rafId = requestAnimationFrame(draw);
    }

    // Trigger digital glitch ripple
    window.addEventListener('click', (e) => {
        const assistantPanel = document.getElementById('assistantPanel');
        if (assistantPanel && assistantPanel.contains(e.target)) return;

        glitches.push({
            x: e.clientX,
            y: e.clientY,
            radius: 0,
            speed: 13.0,
            alpha: 1.0
        });
    }, { passive: true });

    resize();
    rafId = requestAnimationFrame(draw);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
        else if (!rafId) { rafId = requestAnimationFrame(draw); }
    });

    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener('mousemove', (e) => {
        if (mouseMoveTimeout) return;
        mouseMoveTimeout = setTimeout(() => {
            mousePos.x = e.clientX;
            mousePos.y = e.clientY;
            mouseMoveTimeout = null;
        }, 16);
    }, { passive: true });
}

/* ─────────────────────────────────────────
   AI PORTFOLIO ASSISTANT
───────────────────────────────────────── */
function initPortfolioAssistant() {
    const fabPrimary = document.getElementById('assistantFab');
    const fabMobile = document.getElementById('assistantFabMobile');
    const fabs = [fabPrimary, fabMobile].filter(Boolean);
    const panel = document.getElementById('assistantPanel');
    const closeBtn = document.getElementById('assistantCloseBtn');
    const backdrop = document.getElementById('assistantBackdrop');
    const form = document.getElementById('assistantForm');
    const input = document.getElementById('assistantInput');
    const messages = document.getElementById('assistantMessages');
    const typing = document.getElementById('assistantTyping');
    const promptBtns = document.querySelectorAll('.assistant-prompt');

    if (!fabs.length || !panel) return;

    const setFabExpanded = (val) => {
        fabs.forEach(f => f.setAttribute('aria-expanded', String(val)));
    };

    const openPanel = () => {
        panel.setAttribute('aria-hidden', 'false');
        setFabExpanded(true);
        if (backdrop) backdrop.removeAttribute('hidden');
        document.body.classList.add('assistant-active');
        setTimeout(() => input && input.focus(), 400);
    };

    const closePanel = () => {
        panel.setAttribute('aria-hidden', 'true');
        setFabExpanded(false);
        if (backdrop) backdrop.setAttribute('hidden', '');
        document.body.classList.remove('assistant-active');
    };

    fabs.forEach(f => f.addEventListener('click', () => {
        const isOpen = panel.getAttribute('aria-hidden') === 'false';
        isOpen ? closePanel() : openPanel();
    }));

    closeBtn && closeBtn.addEventListener('click', closePanel);
    backdrop && backdrop.addEventListener('click', closePanel);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.getAttribute('aria-hidden') === 'false') closePanel();
    });

    promptBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.dataset.assistantPrompt;
            if (prompt && input) {
                input.value = prompt;
                submitMessage(prompt);
            }
        });
    });

    form && form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input ? input.value.trim() : '';
        if (!text) return;
        input.value = '';
        submitMessage(text);
    });

    function submitMessage(text) {
        addMessage(text, 'user');
        if (typing) typing.removeAttribute('hidden');
        if (messages) messages.scrollTop = messages.scrollHeight;

        setTimeout(() => {
            if (typing) typing.setAttribute('hidden', '');
            const reply = generateReply(text);
            addMessage(reply, 'bot');
        }, 900 + Math.random() * 600);
    }

    function addMessage(text, role) {
        if (!messages) return;
        const article = document.createElement('article');
        article.className = `assistant-message assistant-message-${role === 'user' ? 'user' : 'bot'}`;
        const badge = document.createElement('div');
        badge.className = 'assistant-message-badge';
        badge.textContent = role === 'user' ? 'You' : 'AI';
        const body = document.createElement('div');
        body.className = 'assistant-message-body';
        const p = document.createElement('p');
        if (typeof marked !== 'undefined') {
            p.innerHTML = marked.parse(text);
        } else {
            p.textContent = text;
        }
        body.appendChild(p);
        article.appendChild(badge);
        article.appendChild(body);
        messages.appendChild(article);

        requestAnimationFrame(() => {
            article.classList.add('is-visible');
            messages.scrollTop = messages.scrollHeight;
        });
    }

    const KB = buildKnowledgeBase();

    const TECHNICAL_GLOSSARY = [
        {
            keywords: ['graph neural network', 'gnn', 'graph transformer', 'graph learning'],
            answer: "**Graph Neural Networks (GNNs)** process data structured as graphs (nodes and connections). Ashvin uses GNNs and Graph Transformers in his research for medical AI, specifically mapping brain networks (MRI/DTI) to classify early stages of Alzheimer's Disease (fusing connectivity graphs with genomic data)."
        },
        {
            keywords: ['transformer', 'attention mechanism', 'mbart', 'wav2vec'],
            answer: "**Transformers** rely on self-attention mechanisms to model relationships in sequential data. Ashvin uses transformer architectures extensively: **Wav2Vec 2.0 + mBART** in his Multilingual Audio Translator project, and attention-guided modality fusion in his medical AI research."
        },
        {
            keywords: ['rag', 'retrieval augmented generation', 'document intelligence', 'vector database', 'chromadb'],
            answer: "**Retrieval-Augmented Generation (RAG)** fuzes LLMs with external knowledge stores (vector databases). Ashvin utilizes RAG and vector databases (like **ChromaDB**) in his **PDF Query Application** and **Health Mind AI** platform to enable secure, local, context-aware document answering."
        },
        {
            keywords: ['medical ai', 'neuroimaging', 'mri', 'dti', 'alzheimer'],
            answer: "**Medical AI** is a primary research area for Ashvin. In his M.Tech research (**MAGMF-Net**), he works with structural MRI, Diffusion Tensor Imaging (DTI) tractography, and Single Nucleotide Polymorphism (SNP) genetic data for early prediction and classification of neurodegenerative diseases."
        },
        {
            keywords: ['robotics', 'ros', 'robot', 'arduino', 'smec', 'sinro'],
            answer: "**Robotics & Automation** is Ashvin's B.Tech field of study (Hons). He has worked on **ROS (Robot Operating System)**, built a precision weed detection agricultural robot, and completed robotics prototypes integrating sensors and microcontrollers during his automation and robotic internships."
        }
    ];

    function searchPortfolioDOM(query) {
        const words = query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
        if (!words.length) return null;

        const elements = document.querySelectorAll('.achievement-card, .edu-body, .exp-item, .project-card, .pub-feature, .section-bio, .hero-bio, .about-card, .skill-group');
        let bestMatch = null;
        let highestScore = 0;

        elements.forEach(el => {
            const text = el.textContent.toLowerCase();
            let score = 0;
            words.forEach(w => {
                const escaped = w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const wordRegex = new RegExp('\\b' + escaped + '\\b', 'i');
                if (wordRegex.test(text)) {
                    score += 2; // Matches exact word
                } else if (text.includes(w)) {
                    score += 0.5; // Matches substring
                }

                const titleEl = el.querySelector('h3, h4, .section-heading, .project-title, .edu-degree, .exp-role');
                if (titleEl) {
                    const titleText = titleEl.textContent.toLowerCase();
                    if (wordRegex.test(titleText)) {
                        score += 4; // High weight for exact title matches
                    }
                }
            });

            if (score > highestScore) {
                highestScore = score;
                bestMatch = el;
            }
        });

        const threshold = 1.8;
        if (highestScore >= threshold && bestMatch) {
            let text = bestMatch.textContent.replace(/\s+/g, ' ').trim();
            if (text.length > 350) {
                text = text.substring(0, 350) + '...';
            }
            return `Based on Ashvin's portfolio content:\n\n> "${text}"`;
        }
        return null;
    }

    function generateReply(query) {
        const q = query.toLowerCase().trim();

        // 1. Check Smalltalk / Greetings
        if (/(hello|hi|hey|greetings|good morning|good afternoon|yo\b)/i.test(q)) {
            return "Hello! I am Ashvin's AI Assistant. How can I help you today? You can ask me about his academic background, Python/NLP projects, publications, or technical skillset.";
        }
        if (/(thank|thanks|great|awesome|perfect|cool)/i.test(q)) {
            return "You're welcome! Let me know if there's anything else you'd like to query about Ashvin's profile or projects.";
        }
        if (/(who are you|your name|what are you)/i.test(q)) {
            return "I am Ashvin's AI Portfolio Assistant, trained on his research projects, skills, and academic profile. I can answer queries about his experience, publications, or technical background.";
        }
        if (/(how are you|how's it going)/i.test(q)) {
            return "I'm running optimally! Ready to help you query anything about Ashvin's work and research.";
        }
        if (/(bye|goodbye|see you)/i.test(q)) {
            return "Goodbye! Thanks for visiting Ashvin's portfolio. Feel free to reach out to him via the contact form below.";
        }

        // 2. Pre-calculate Knowledge Base match score
        let bestKbItem = null;
        let maxKbScore = 0;

        for (const item of KB) {
            let score = 0;
            item.keywords.forEach(kw => {
                const escaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const regex = new RegExp('\\b' + escaped + '(s|es)?\\b', 'i');
                if (regex.test(q)) {
                    score += 3; // Word boundary match
                } else if (q.includes(kw.toLowerCase()) && kw.length > 3) {
                    score += 0.6; // Substring fallback for longer keywords
                }
            });

            // Check topic matches
            const topicEscaped = item.topic.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            if (new RegExp('\\b' + topicEscaped + '(s|es)?\\b', 'i').test(q)) {
                score += 4;
            }

            if (score > maxKbScore) {
                maxKbScore = score;
                bestKbItem = item;
            }
        }

        // 3. If we have a strong KB match (e.g., matching topic or multiple keywords), use it first
        if (maxKbScore >= 5.0 && bestKbItem) {
            return bestKbItem.answer;
        }

        // 4. Check technical concepts glossary (with strict word boundaries + optional plural suffix)
        for (const entry of TECHNICAL_GLOSSARY) {
            if (entry.keywords.some(kw => new RegExp('\\b' + kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '(s|es)?\\b', 'i').test(q))) {
                return entry.answer;
            }
        }

        // 5. Fall back to moderate KB matches if glossary didn't intercept
        if (maxKbScore >= 2.5 && bestKbItem) {
            return bestKbItem.answer;
        }

        // 6. Try live DOM search of the page content
        const domResult = searchPortfolioDOM(query);
        if (domResult) return domResult;

        // 7. Generic intelligent fallback
        return `I couldn't find a direct answer to "${query}" in my knowledge base. However, you can ask about:
- **Research:** IndiaAI Fellowship, MAGMF-Net, neuroimaging.
- **Projects:** news audio translator, PDF querying, Health Mind AI.
- **Experience:** Mastermine software engineering, Teaching Assistant.
- **Skills:** Python, PyTorch, RAG, GNNs, ROS.

Or you can use the **Contact Me** form below to send Ashvin a direct message!`;
    }
}

function buildKnowledgeBase() {
    return [
        {
            topic: 'introduction',
            keywords: ['who', 'about', 'ashvin', 'introduce', 'yourself', 'bio', 'profile', 'background'],
            answer: "**Ashvin Manoj** is an Assistant Professor at Adi Shankara Institute of Engineering and Technology (ASIET) and an AI/ML researcher who completed M.Tech in AI & ML at Rajagiri School of Engineering and Technology (CGPA: 9.71). He focuses on multimodal intelligent systems, graph learning, medical AI, and NLP/LLMs."
        },
        {
            topic: 'research interests',
            keywords: ['research', 'interest', 'focus', 'topic', 'study', 'studies'],
            answer: "Ashvin's research interests include:\n- **Graph Neural Networks & Graph Transformers**\n- **Multimodal Learning** (MRI, DTI, genomic data)\n- **Medical AI** (neuroimaging, clinical prediction)\n- **NLP Systems** (RAG, LLMs, multilingual pipelines)\n- **Explainable AI (XAI)**"
        },
        {
            topic: 'alzheimer project',
            keywords: ['alzheimer', 'alzheimers', 'magmf', 'magmf-net', 'multimodal graph', 'mri', 'dti', 'snp', 'neuroimaging', 'disease', 'prediction'],
            answer: "**Multimodal Graph Learning for Early Alzheimer's Disease Prediction** is Ashvin's primary research project (Aug 2025 – May 2026). It fuses structural MRI, DTI tractography, and SNP genetic data using **Graph Neural Networks**, **Graph Transformers**, and attention-guided modality fusion for early AD classification. This work is backed by the **IndiaAI Fellowship 2025**."
        },
        {
            topic: 'indiaai fellowship',
            keywords: ['indiaai', 'fellowship', 'government', 'award', 'achievement', 'recognition', 'india ai'],
            answer: "Ashvin was **selected for the IndiaAI Fellowship 2025** by the IndiaAI Mission, Government of India (May 2026). The fellowship recognises his research on Multimodal Graph Learning for Early Alzheimer's Disease Classification — one of his top achievements."
        },
        {
            topic: 'nlp projects',
            keywords: ['nlp', 'language', 'translation', 'speech', 'multilingual', 'audio', 'pdf', 'query', 'nlp project', 'translator'],
            answer: "Ashvin's NLP/speech projects include:\n- **Multilingual News Audio Translator (Flask UI)** — Wav2Vec 2.0 + mBART pipeline\n- **PDF Query Application** — natural language document intelligence\n- **Language Translator** — multilingual GUI tool\n- **Multilingual Audio Translator (Training & Deployment)** — end-to-end model training to inference"
        },
        {
            topic: 'skills',
            keywords: ['skill', 'technology', 'tech', 'stack', 'tool', 'python', 'pytorch', 'framework', 'technologies', 'skillset'],
            answer: "**Core Technical Skills:**\n- **AI/ML:** PyTorch, HuggingFace, Scikit-Learn, GNNs, Transformers\n- **NLP:** RAG, LLMs, multilingual pipelines, prompt engineering\n- **Computer Vision:** CNNs, object detection, medical imaging\n- **Backend:** FastAPI, Java Spring, Python\n- **Frontend:** React.js, Next.js\n- **Robotics:** ROS, Arduino, sensor fusion\n- **Data:** SQL, ChromaDB, R"
        },
        {
            topic: 'experience',
            keywords: ['experience', 'job', 'work', 'intern', 'company', 'companies', 'mastermine', 'teaching', 'smec', 'sunlux', 'sinro', 'automation', 'internship', 'employment', 'career', 'role', 'asiet', 'professor'],
            answer: "**Work Experience:**\n- **Assistant Professor** @ Adi Shankara Institute of Engineering and Technology (ASIET) (June 2026 – Present) — Teaching CS, AI, and Data Science, outcome-based education\n- **Software Developer Intern** @ Mastermine Technologies (Aug 2025 – May 2026) — Spring, React, RabbitMQ, multi-agent LLM assistant\n- **Teaching Assistant** @ RSET (Dec 2025 – Mar 2026) — AI/ML labs, mentoring\n- **Hardware Systems Intern** @ Sunlux Technovations (Feb–Apr 2024)\n- **Automation Intern** @ SMEC Automation (May 2023)\n- **Robotics Intern** @ Sinro Robotics (Nov 2022)"
        },
        {
            topic: 'teaching portfolio',
            keywords: ['teaching', 'teach', 'course', 'courses', 'subject', 'subjects', 'classroom', 'student', 'students', 'mentoring', 'mentorship', 'academic', 'asiet', 'professor', 'semester'],
            answer: "Ashvin is an **Assistant Professor at ASIET** (since June 2026). His **Teaching Portfolio** includes:\n- **Semester 1 (2026):**\n  1. *Algorithmic Thinking with Python* (S1 Mechanical Engineering)\n  2. *Natural Language Processing* (S5 Honours)\n  3. *Placement Training* (S1 Data Science, S3 Artificial Intelligence, S7 Data Science)\n  4. *Placement Coordinator* (S7 Data Science)\n  5. *Seminar Coordination*\n- **Future Semesters:** Planned modules in Graph Neural Networks, Advanced AI, and LLMs.\n- **Academic Activities:** He actively guides student mentorship, research pipelines, seminar coordination, and outcome-based academic advising."
        },
        {
            topic: 'education',
            keywords: ['education', 'degree', 'university', 'college', 'cgpa', 'grade', 'mtech', 'btech', 'studies', 'study'],
            answer: "**Education:**\n- **M.Tech CSE (AI/ML)** — Rajagiri School of Engineering & Technology | CGPA: **9.71** | 2024–2026 *(Merit Topper)*\n- **B.Tech (Hons) Robotics & Automation** — Adi Shankara Institute | CGPA: **9.54** | 2020–2024 *(University Rank Holder)*"
        },
        {
            topic: 'publication',
            keywords: ['publication', 'paper', 'ieee', 'journal', 'conference', 'weed', 'access'],
            answer: "**IEEE Publication:**\n*A Hybrid Transformer Model Approach for Precision Weed Detection*\nBy S. Krishnan, M. Karuppasamypandiyan, and **A. Manoj**\nPublished at the 2025 ACCESS Conference, Ernakulam, India.\nDOI: [10.1109/ACCESS65134.2025.11135583](https://doi.org/10.1109/ACCESS65134.2025.11135583)"
        },
        {
            topic: 'contact',
            keywords: ['contact', 'email', 'phone', 'linkedin', 'github', 'reach', 'hire', 'collaborate', 'social'],
            answer: "You can reach Ashvin via:\n- **Email:** ashvinmanojk@gmail.com\n- **Phone:** (+91) 88482 36253\n- **LinkedIn:** [ashvinmanojk289](https://www.linkedin.com/in/ashvinmanojk289)\n- **GitHub:** [ashvinmanojk289](https://github.com/ashvinmanojk289)\n\nOr use the **Contact form** on this page!"
        },
        {
            topic: 'resume',
            keywords: ['resume', 'cv', 'download', 'pdf'],
            answer: "You can **[download Ashvin's resume](assets/Ashvin%20Manoj%20Resume.pdf)** directly from the Contact section or the hero area of the portfolio."
        },
        {
            topic: 'health mind ai',
            keywords: ['health mind', 'healthmind', 'health ai', 'wellness', 'privacy', 'medical app'],
            answer: "**Health Mind AI** is a privacy-first health intelligence platform (Dec 2025 – Present). It uses on-device inference, OCR/NLP for medication workflows, and a local AI assistant — built with Next.js 16, FastAPI, PyTorch, HuggingFace, and ChromaDB. Currently 50% complete."
        },
        {
            topic: 'certifications',
            keywords: ['certification', 'certificate', 'course', 'mooc', 'nptel', 'coursera', 'google'],
            answer: "**Notable Certifications:**\n- Introduction to LLMs — NPTEL (IIT Madras)\n- Generative AI Learning Path — Coursera (Google Cloud)\n- Prompt Engineering — Infosys Springboard\n- Google Data Analytics — Google Career Certificates\n- GenAI for UX Designers — Coursera\n- Industrial Robots — Siemens CoE (NIT Trichy)\n- Wheeled Mobile Robots — NPTEL (IIT Madras)"
        },
        {
            topic: 'weed detection robot',
            keywords: ['weed', 'robot', 'agriculture', 'detection', 'precision', 'sprayer', 'hybrid transformer', 'access'],
            answer: "**Precision Weed Detection Robot** is an autonomous ROS-based robot project (Apr 2025). It combines transformer-based vision models and ROS perception/control nodes to detect weeds and trigger a precision herbicide sprayer. Ashvin published a paper on this topic: *A Hybrid Transformer Model Approach for Precision Weed Detection* at the 2025 IEEE ACCESS Conference."
        },
        {
            topic: 'fraudulent transaction detection',
            keywords: ['fraud', 'transaction', 'detection', 'anomaly', 'random forest', 'finance', 'flask app'],
            answer: "**Fraudulent Transaction Detection** is an applied AI/ML project (Mar 2026). It features a Python ML pipeline using Random Forest (handling class imbalance via SMOTE and evaluating on ROC, precision/recall metrics) and serves real-time predictions via a Flask web dashboard that supports CSV uploads."
        },
        {
            topic: 'quadrobot',
            keywords: ['quadrobot', 'emoji bot', 'quadruped', 'arduino', 'bluetooth', 'servo', 'locomotion'],
            answer: "**4-Legged Emoji Bot (Quadrobot)** is an interactive robotics project (Jan 2025). Built with an Arduino Nano, it features servo-based quadruped locomotion and displays emojis on an OLED screen. It can be controlled wirelessly via a custom Bluetooth mobile application."
        },
        {
            topic: 'pagerank',
            keywords: ['pagerank', 'page rank', 'google', 'networkx', 'graph algorithm', 'ranking'],
            answer: "**Simple Google PageRank Algorithm** is a graph analytics data science project (Jan 2025). It is a Python implementation of the classic PageRank algorithm using NetworkX and Matplotlib to calculate and visualize node authority scores and convergence in directed graphs."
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
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            const shouldExpand = !isExpanded;

            // Toggle current
            btn.setAttribute('aria-expanded', shouldExpand);
            panel.classList.toggle('expanded', shouldExpand);

            if (shouldExpand) {
                panel.style.maxHeight = `${panel.scrollHeight + 24}px`;
            } else {
                panel.style.maxHeight = '0px';
            }

            // Update button text
            const span = btn.querySelector('span');
            if (span) {
                span.textContent = isExpanded ? 'Show Details' : 'Hide Details';
            }
        });
    });
}

/* ─────────────────────────────────────────
   TEACHING PORTFOLIO ACCORDIONS
───────────────────────────────────────── */
function initTeachingPortfolioAccordions() {
    const triggers = document.querySelectorAll('.teaching-accordion-trigger');
    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const content = trigger.nextElementSibling;
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

            trigger.setAttribute('aria-expanded', !isExpanded);
            content.classList.toggle('open', !isExpanded);
        });
    });
}

/* ─────────────────────────────────────────
   SECURITY / PREVENT COPY
   ───────────────────────────────────────── */
function disableRightClickAndSelection() {
    // Disable right click context menu
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    }, false);

    // Disable selectstart event to prevent text highlighting via drag
    document.addEventListener('selectstart', (e) => {
        if (!e.target.closest('input, textarea, [contenteditable]')) {
            e.preventDefault();
        }
    }, false);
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

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
}

/* ─────────────────────────────────────────
   MOUSE SPOTLIGHT GLOW
   ───────────────────────────────────────── */
function initMouseSpotlight() {
    document.addEventListener('mousemove', (e) => {
        const cards = document.querySelectorAll('.reveal-card, .project-item-no-img, .service-card, .focus-card, .exp-item');
        for (const card of cards) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        }
    });
}

/* ─────────────────────────────────────────
   CURTAIN WIPE TRANSITION
   ───────────────────────────────────────── */
function initCurtainWipe() {
    const overlay = document.getElementById('curtainOverlay');
    if (!overlay) return;

    // Remove active state on load to reveal page
    setTimeout(() => {
        overlay.classList.remove('active');
    }, 100);

    // Apply curtain wipe on internal navigation links
    const links = document.querySelectorAll('a[href^="/"], a[href^="http"]:not([target="_blank"])');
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
