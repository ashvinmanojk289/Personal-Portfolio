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
    initPeriodicStack();
    initProjectFilter();
    initMoreCertsToggle();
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

    const statMap = {
        'stat-projects': 15,
        'stat-pubs': 1,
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
function initPeriodicStack() {
    const filterBtns = document.querySelectorAll('.stack-filter-bar .stack-filter-btn');
    const tiles = document.querySelectorAll('.periodic-grid .periodic-tile');
    const inspector = document.getElementById('periodicInspector');
    if (!tiles.length || !inspector) return;

    const periodicStackData = {
        'pt': {
            num: '01', symbol: 'Pt', name: 'PyTorch', cat: 'core-ai', catName: 'Core AI & ML',
            confidence: 96, tier: 'Expert Level • Production & Research Proven',
            desc: 'Primary deep learning framework for training GNNs, multimodal fusion networks, and medical vision backbones.',
            projects: ['MAGMF-Net', 'XAI-JackNet', 'Weed Detection Robot']
        },
        'py': {
            num: '02', symbol: 'Py', name: 'Python', cat: 'core-ai', catName: 'Core AI & ML',
            confidence: 98, tier: 'Mastery • Core Research & Engineering Language',
            desc: 'Core language powering reproducible research, algorithmic graph pipelines, and backend AI services.',
            projects: ['Health-Mind-AI', 'Mastermine Assistant', 'Research Tooling']
        },
        'sk': {
            num: '03', symbol: 'Sk', name: 'Scikit-Learn', cat: 'core-ai', catName: 'Core AI & ML',
            confidence: 92, tier: 'Advanced • Statistical ML & Baseline Evaluation',
            desc: 'Classical machine learning toolkit for feature extraction, baselines, cross-validation, and metrics.',
            projects: ['Fraudulent Transaction Detection', 'Benchmark Baselines']
        },
        'xa': {
            num: '04', symbol: 'Xa', name: 'Explainable AI', cat: 'core-ai', catName: 'Core AI & ML',
            confidence: 91, tier: 'Specialist • Model Interpretability & Attribution',
            desc: 'Interpretability methods including Grad-CAM, integrated gradients, and attention map attribution.',
            projects: ['XAI-JackNet', 'MAGMF-Net Neuroimaging']
        },
        'gn': {
            num: '05', symbol: 'Gn', name: 'Graph Neural Nets', cat: 'graph-ml', catName: 'Graph & Multimodal',
            confidence: 95, tier: 'Expert Level • Topological Deep Learning',
            desc: 'Topological graph learning with GCN, GAT, and GraphSAGE architectures for relational representations.',
            projects: ['MAGMF-Net', 'Brain Connectivity Graphs']
        },
        'gt': {
            num: '06', symbol: 'Gt', name: 'Graph Transformers', cat: 'graph-ml', catName: 'Graph & Multimodal',
            confidence: 92, tier: 'Advanced • Relational Attention Models',
            desc: 'Relational self-attention capturing long-range node dependencies across brain networks and graphs.',
            projects: ['MAGMF-Net', 'Multimodal Fusion Pipeline']
        },
        'mm': {
            num: '07', symbol: 'Mm', name: 'Multimodal Fusion', cat: 'graph-ml', catName: 'Graph & Multimodal',
            confidence: 94, tier: 'Specialist • Cross-Modal Representation',
            desc: 'Attention-guided cross-modal architectures uniting sMRI, DTI, genomic SNPs, and clinical tabular data.',
            projects: ['MAGMF-Net (sMRI + DTI + SNP)']
        },
        'nx': {
            num: '08', symbol: 'Nx', name: 'NetworkX', cat: 'graph-ml', catName: 'Graph & Multimodal',
            confidence: 89, tier: 'Proficient • Graph Theory & Topology Analysis',
            desc: 'Graph theory algorithm implementation, network topology metrics, and structural connectivity analysis.',
            projects: ['PageRank Algorithm', 'Neuroimaging Topologies']
        },
        'tr': {
            num: '09', symbol: 'Tr', name: 'Transformers', cat: 'nlp-llm', catName: 'NLP & LLMs',
            confidence: 94, tier: 'Advanced • Self-Attention Architectures',
            desc: 'Self-attention models and HuggingFace pipelines for generative NLP, sequence classification, and vision.',
            projects: ['Hybrid Transformer Vision', 'Mastermine Agent']
        },
        'rg': {
            num: '10', symbol: 'Rg', name: 'Vector RAG', cat: 'nlp-llm', catName: 'NLP & LLMs',
            confidence: 93, tier: 'Advanced • Retrieval-Augmented Generation',
            desc: 'Retrieval-Augmented Generation architectures with dense embeddings, semantic reranking, and citation synthesis.',
            projects: ['Health-Mind-AI Knowledge Core', 'AI Portfolio Assistant']
        },
        'cd': {
            num: '11', symbol: 'Cd', name: 'ChromaDB / FAISS', cat: 'nlp-llm', catName: 'NLP & LLMs',
            confidence: 90, tier: 'Proficient • High-Dimensional Vector Search',
            desc: 'Vector databases and indexing algorithms for low-latency similarity search over high-dimensional vector spaces.',
            projects: ['RAG Document Search', 'Conversational Engine']
        },
        'mb': {
            num: '12', symbol: 'Mb', name: 'mBART & Audio', cat: 'nlp-llm', catName: 'NLP & LLMs',
            confidence: 88, tier: 'Proficient • Multilingual Sequence-to-Sequence',
            desc: 'Multilingual sequence-to-sequence translation paired with Wav2Vec 2.0 ASR and FastSpeech 2 TTS.',
            projects: ['Multilingual News Audio Translator']
        },
        'cv': {
            num: '13', symbol: 'Cv', name: 'Computer Vision', cat: 'vision-med', catName: 'Vision & Medical',
            confidence: 93, tier: 'Advanced • Deep Feature Extraction & Detection',
            desc: 'Deep convolutional backbones, object detection, image classification, and transfer learning workflows.',
            projects: ['XAI-JackNet', 'Precision Weed Detection']
        },
        'mi': {
            num: '14', symbol: 'Mi', name: 'Medical Imaging', cat: 'vision-med', catName: 'Vision & Medical',
            confidence: 92, tier: 'Specialist • Neuroinformatics & Clinical AI',
            desc: 'Neuroimaging preprocessing and classification across structural MRI, DTI tractography, and clinical scans.',
            projects: ['MAGMF-Net', 'Health-Mind-AI Multi-Specialty']
        },
        'gc': {
            num: '15', symbol: 'Gc', name: 'Grad-CAM', cat: 'vision-med', catName: 'Vision & Medical',
            confidence: 91, tier: 'Advanced • Visual Saliency & Verification',
            desc: 'Visual explanation algorithms generating class-discriminative saliency heatmaps for deep networks.',
            projects: ['XAI-JackNet V3 Interpretability']
        },
        'gp': {
            num: '16', symbol: 'Gp', name: 'Genomic SNPs', cat: 'vision-med', catName: 'Vision & Medical',
            confidence: 87, tier: 'Specialist • Bioinformatics & Variant Analysis',
            desc: 'Single Nucleotide Polymorphism feature extraction and genomic biomarker representation for neurodegeneration.',
            projects: ['MAGMF-Net Alzheimer\'s Classifier']
        },
        'fa': {
            num: '17', symbol: 'Fa', name: 'FastAPI', cat: 'systems-robotics', catName: 'Robotics & Systems',
            confidence: 95, tier: 'Expert Level • High-Throughput Async Backend',
            desc: 'High-performance asynchronous Python REST APIs for machine learning model serving and microservices.',
            projects: ['Health-Mind-AI Backend', 'ML Inference Endpoints']
        },
        'ro': {
            num: '18', symbol: 'Ro', name: 'ROS / Robotics', cat: 'systems-robotics', catName: 'Robotics & Systems',
            confidence: 89, tier: 'Proficient • Autonomous Robotics Middleware',
            desc: 'Robot Operating System nodes for perception, actuator control, sensor fusion, and autonomous mobile robots.',
            projects: ['Weed Detection Robot', 'Quadrobot']
        },
        'rc': {
            num: '19', symbol: 'Rc', name: 'React & Next.js', cat: 'systems-robotics', catName: 'Robotics & Systems',
            confidence: 91, tier: 'Advanced • Modern Component Architecture',
            desc: 'Modern reactive frontends, SSR architectures, component-driven UIs, and interactive dashboard systems.',
            projects: ['Health-Mind-AI Web & Desktop', 'Interactive Tools']
        },
        'sb': {
            num: '20', symbol: 'Sb', name: 'Spring Boot', cat: 'systems-robotics', catName: 'Robotics & Systems',
            confidence: 88, tier: 'Proficient • Enterprise Microservices & Queues',
            desc: 'Enterprise Java backend services with RabbitMQ async message queues, RESTful controllers, and microservices.',
            projects: ['Mastermine Technologies Platform']
        }
    };

    const inspSymbol = document.getElementById('inspSymbol');
    const inspNum = document.getElementById('inspNum');
    const inspCategory = document.getElementById('inspCategory');
    const inspName = document.getElementById('inspName');
    const inspDesc = document.getElementById('inspDesc');
    const inspConfidenceVal = document.getElementById('inspConfidenceVal');
    const inspConfidenceBar = document.getElementById('inspConfidenceBar');
    const inspTier = document.getElementById('inspTier');
    const inspProjects = document.getElementById('inspProjects');

    let currentSelectedId = 'pt';

    function updateInspector(id) {
        const data = periodicStackData[id];
        if (!data) return;

        if (inspSymbol) {
            inspSymbol.textContent = data.symbol;
            inspSymbol.className = 'inspector-symbol-badge';
        }
        if (inspNum) inspNum.textContent = 'Atomic No. ' + data.num;
        if (inspCategory) {
            inspCategory.textContent = data.catName;
            inspCategory.className = 'inspector-category-pill';
        }
        if (inspName) inspName.textContent = data.name;
        if (inspDesc) inspDesc.textContent = data.desc;
        if (inspConfidenceVal) inspConfidenceVal.textContent = data.confidence + '%';
        if (inspConfidenceBar) {
            inspConfidenceBar.style.width = data.confidence + '%';
            inspConfidenceBar.className = 'confidence-bar-fill';
        }
        if (inspTier) inspTier.textContent = data.tier;
        if (inspProjects) {
            inspProjects.textContent = data.projects.join(', ');
        }
    }

    function selectTile(tile) {
        tiles.forEach(t => t.classList.remove('selected'));
        tile.classList.add('selected');
        currentSelectedId = tile.dataset.id;
        updateInspector(currentSelectedId);
    }

    tiles.forEach(tile => {
        tile.addEventListener('click', () => {
            selectTile(tile);
        });

        tile.addEventListener('mouseenter', () => {
            updateInspector(tile.dataset.id);
        });

        tile.addEventListener('mouseleave', () => {
            updateInspector(currentSelectedId);
        });
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');

            const filterCat = this.dataset.stackFilter;
            let firstVisibleTile = null;

            tiles.forEach(tile => {
                const tileCat = tile.dataset.category;
                if (filterCat === 'all' || tileCat === filterCat) {
                    tile.classList.remove('filtered-out');
                    tile.classList.add('visible');
                    if (!firstVisibleTile) firstVisibleTile = tile;
                } else {
                    tile.classList.add('filtered-out');
                    tile.classList.remove('visible');
                }
            });

            // If current tile is hidden under filter, switch selection to first visible tile
            const currentTile = document.querySelector(`.periodic-tile[data-id="${currentSelectedId}"]`);
            if (!currentTile || currentTile.classList.contains('filtered-out')) {
                if (firstVisibleTile) {
                    selectTile(firstVisibleTile);
                }
            } else {
                updateInspector(currentSelectedId);
            }
        });
    });

    // Initial load state
    updateInspector('pt');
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

/* -----------------------------------------------------------------------------------------------------------------------
   AI PORTFOLIO ASSISTANT
------------------------------------------------------------------------------------------------------------------------- */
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

        const p = document.createElement('p');
        if (typeof marked !== 'undefined') {
            p.innerHTML = marked.parse(text);
        } else {
            p.textContent = text;
        }
        body.appendChild(p);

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
                reply: "Hello! I am Ashvin's **AI Portfolio Assistant**. I can tell you about:\n\n- Research projects (MAGMF-Net, XAI-JackNet, Health-Mind-AI)\n- Work experience & teaching roles\n- Education & achievements\n- Technical skills & tools\n- Publications & certifications\n\nWhat would you like to know?",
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
                const kwRegex = new RegExp('\\b' + kwEscaped + '(s|es|ing)?\\b', 'i');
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
                if (new RegExp('\\b' + kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '(s|es|ing)?\\b', 'i').test(q)) {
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
            reply: "I did not find a specific answer for \"" + query + "\". Here is what I can help with:\n\n**Research:** MAGMF-Net (Alzheimer's AI), XAI-JackNet, IndiaAI Fellowship\n**Projects:** Health-Mind-AI, PDF Query App, Multilingual Translator, Weed Robot\n**Experience:** Assistant Professor (ASIET), Software Developer (Mastermine)\n**Education:** M.Tech AI/ML (CGPA 9.71), B.Tech Robotics (CGPA 9.54)\n**Skills:** PyTorch, GNNs, RAG, LLMs, ROS, FastAPI, React\n\nTry rephrasing, or pick a topic above!",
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
            return 'Here is what I found in Ashvin\'s portfolio:\n\n> ' + text;
        }
        return null;
    }
}

function buildKnowledgeBase() {
    return [
        {
            topic: 'introduction',
            keywords: ['who is ashvin', 'about ashvin', 'introduce', 'yourself', 'bio', 'profile', 'background', 'tell me about', 'ashvin manoj'],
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
            keywords: ['nlp', 'natural language', 'translation', 'speech', 'multilingual', 'audio translator', 'pdf query', 'query application', 'wav2vec', 'mbart', 'translator', 'document'],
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
            keywords: ['skill', 'skills', 'technology', 'tech stack', 'tools', 'python', 'pytorch', 'framework', 'technologies', 'knows', 'proficient', 'what can he do'],
            answer: "**Ashvin's Technical Skills:**\n\n**AI/ML:** PyTorch, TensorFlow, HuggingFace, Scikit-Learn, GNNs, Transformers, CNNs\n**NLP/LLMs:** RAG, LangChain, ChromaDB, FAISS, Prompt Engineering, mBART, Wav2Vec\n**Computer Vision:** Object Detection, Medical Imaging, Grad-CAM, XAI\n**Backend:** Python, FastAPI, Java Spring Boot, RabbitMQ\n**Frontend:** React.js, Next.js, Electron, HTML/CSS\n**Robotics:** ROS, Arduino, Sensor Fusion, Embedded Systems\n**Data:** SQL, R, Pandas, NumPy, Matplotlib\n**Tools:** Git, Supabase, Streamlit, Flask",
            followUps: ["What projects use these skills?", "Tell me about his NLP experience", "What is his robotics background?"]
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
            keywords: ['publication', 'published', 'paper', 'ieee', 'journal', 'conference', 'weed detection', 'hybrid transformer', 'access conference', 'doi', 'research paper', 'author'],
            answer: "**IEEE Research Publication:**\n\n*A Hybrid Transformer Model Approach for Precision Weed Detection*\n\n**Authors:** S. Krishnan, M. Karuppasamypandiyan, and **A. Manoj**\n\n**Published at:** 2025 4th International Conference on Advances in Computing, Communication, Embedded and Secure Systems (ACCESS), Ernakulam, India, 2025, pp. 1-7\n\n**DOI:** [10.1109/ACCESS65134.2025.11135583](https://doi.org/10.1109/ACCESS65134.2025.11135583)\n\nThis paper describes the transformer-based vision model developed for the **Weed Detection Robot** project.",
            followUps: ["Tell me about the Weed Detection Robot", "What other projects has he built?", "What are his research interests?"]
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
            keywords: ['pagerank', 'page rank', 'google algorithm', 'networkx', 'graph algorithm', 'ranking algorithm', 'node authority'],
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
            answer: "You can reach Ashvin through multiple channels:\n\n**Email:** ashvinmanojk@gmail.com\n**Phone:** (+91) 88482 36253\n**LinkedIn:** [ashvinmanojk289](https://www.linkedin.com/in/ashvinmanojk289)\n**GitHub:** [ashvinmanojk289](https://github.com/ashvinmanojk289)\n\nOr use the **Contact Form** at the bottom of this page to send him a direct message! He is open to:\n- Research collaborations\n- AI/ML engineering projects\n- Academic opportunities",
            followUps: ["Download his resume", "What is he currently working on?", "Tell me about his experience"]
        },
        {
            topic: 'resume',
            keywords: ['resume', 'cv', 'curriculum vitae', 'download', 'pdf', 'download resume'],
            answer: "You can **[download Ashvin's Resume (PDF)](assets/Ashvin%20Manoj%20Resume.pdf)** directly.\n\nThe resume covers his:\n- AI/ML research and projects\n- Work experience (Professor, Software Developer, Internships)\n- Education (M.Tech CGPA 9.71, B.Tech CGPA 9.54)\n- Technical skills and certifications\n- IEEE publication",
            followUps: ["Tell me about his experience", "What projects has he built?", "How can I contact Ashvin?"]
        },
        {
            topic: 'Mastermine',
            keywords: ['mastermine', 'mastermine technologies', 'software developer', 'spring', 'springboot', 'react', 'rabbitmq', 'multi-agent', 'llm assistant', 'photo management'],
            answer: "**Software Developer at Mastermine Technologies** (Aug 2025 - June 2026)\n\nEngineered backend services, frontend workflows, and desktop packaging for a cross-platform product stack.\n\n**Key Contributions:**\n- Implemented asynchronous photo-matching pipeline using Spring Scheduler, RabbitMQ, and Python workers\n- Developed a **multi-agent LLM analytics assistant** for automated insight generation and decision support\n- Implemented safe cascading deletion and database integrity controls\n- Improved application performance and UX for large-scale photo management workflows\n\n**Tech Stack:** Java Spring Boot, React.js, Electron, RabbitMQ, Python, Multi-Agent LLMs",
            followUps: ["Tell me about his teaching role", "What other work experience does he have?", "What LLM skills does he have?"]
        }
    ];
}

function buildGlossary() {
    return [
        {
            keywords: ['graph neural network', 'gnn', 'graph transformer', 'graph learning', 'gnns'],
            answer: "**Graph Neural Networks (GNNs)** are deep learning models that operate on graph-structured data (nodes and edges). They learn representations by aggregating information from neighboring nodes.\n\n**Ashvin's GNN applications:**\n- Brain connectivity graphs for Alzheimer's classification (MAGMF-Net)\n- PageRank algorithm exploration\n- Graph Transformers with attention-guided fusion for multimodal medical data\n\nGNNs are one of his primary research specializations.",
            followUps: ["Tell me about MAGMF-Net", "What are his research interests?", "Tell me about his M.Tech research"]
        },
        {
            keywords: ['transformer', 'attention mechanism', 'self-attention', 'mbart', 'wav2vec', 'bert'],
            answer: "**Transformers** use self-attention mechanisms to model relationships in sequences/graphs without recurrence. Ashvin applies them across domains:\n\n- **Wav2Vec 2.0** - Speech recognition (ASR) in his Audio Translator\n- **mBART** - Neural machine translation\n- **Hybrid Transformer** - Weed detection vision model (IEEE published)\n- **Graph Transformers** - Attention-guided fusion in MAGMF-Net",
            followUps: ["Tell me about the Audio Translator project", "What is MAGMF-Net?", "Tell me about the Weed Detection Robot"]
        },
        {
            keywords: ['rag', 'retrieval augmented generation', 'vector database', 'chromadb', 'faiss', 'langchain', 'document retrieval'],
            answer: "**Retrieval-Augmented Generation (RAG)** combines LLMs with a vector database to answer questions using specific knowledge sources without hallucination.\n\n**Ashvin's RAG applications:**\n- **PDF Query Application** - FAISS + LangChain + Google Gemini Pro for document Q&A\n- **Health-Mind-AI** - Vector RAG for local, secure health knowledge\n- **ChromaDB** used as vector store in the health platform",
            followUps: ["Tell me about the PDF Query App", "Tell me about Health-Mind-AI", "What LLM tools does he use?"]
        },
        {
            keywords: ['explainable ai', 'xai', 'grad-cam', 'interpretability', 'interpretable', 'explainability'],
            answer: "**Explainable AI (XAI)** makes model predictions transparent and interpretable - critical for medical and high-stakes applications.\n\n**Ashvin's XAI work:**\n- **XAI-JackNet** - Grad-CAM based interpretability for jackfruit maturity classification (91.62% accuracy)\n- **Health-Mind-AI** - XAI layer ensures diagnostic transparency for doctors\n- **MAGMF-Net** - Brain connectivity analysis for explainable neurological disease modeling",
            followUps: ["Tell me about XAI-JackNet", "Tell me about MAGMF-Net", "What is Grad-CAM?"]
        },
        {
            keywords: ['ros', 'robot operating system', 'robotics', 'autonomous robot', 'navigation', 'actuator', 'sensor'],
            answer: "**ROS (Robot Operating System)** is a flexible framework for writing robot software. Ashvin used it in his **Weed Detection Robot** project:\n\n- ROS perception nodes for real-time weed detection\n- Navigation and actuator control nodes\n- Herbicide sprayer actuation integration\n- Edge deployment on Raspberry Pi\n\nHe also holds a B.Tech (Hons) in Robotics and Automation and completed internships at Sinro Robotics and SMEC Automation.",
            followUps: ["Tell me about the Weed Detection Robot", "What is his robotics background?", "Tell me about his B.Tech degree"]
        },
        {
            keywords: ['llm', 'large language model', 'gpt', 'gemini', 'chatgpt', 'fine-tuning', 'generative ai'],
            answer: "**Large Language Models (LLMs)** are Ashvin's active area of expertise:\n\n- Built a **multi-agent LLM analytics assistant** at Mastermine Technologies\n- Used **Google Gemini Pro** in the PDF Query Application (LangChain integration)\n- LLMs power the AI health companion in **Health-Mind-AI**\n- Certified: Introduction to LLMs (NPTEL, IIT Madras)\n- Teaches LLM concepts as part of his courses at ASIET",
            followUps: ["Tell me about his experience at Mastermine", "Tell me about the PDF Query App", "What certifications does he have?"]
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
    
    // Store globally so panels can pause/resume scrolling
    window.globalLenis = lenis;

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
        const cards = document.querySelectorAll('.project-item-no-img, .periodic-inspector-card, .about-highlight-card, .cert-card, .pub-feature, .course-card, .exp-body, .edu-body, .assistant-message-body');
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

/* ─────────────────────────────────────────
   PREVENT TEXT SELECTION & COPYING ON MOUSE CURSOR
   ───────────────────────────────────────── */
document.addEventListener('selectstart', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) {
        return;
    }
    e.preventDefault();
});

document.addEventListener('copy', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) {
        return;
    }
    e.preventDefault();
});