(function () {
  'use strict';

  const ORDER = window.WALKTHROUGH_ORDER || [];
  const PROJECTS = window.WALKTHROUGH_PROJECTS || {};

  // ─── Theme Sync ────────────────────────────────────────
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.getElementById('themeColorMeta');

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (themeMeta) themeMeta.setAttribute('content', next === 'dark' ? '#161918' : '#fbfaf6');
    if (themeToggle) {
      const label = next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  }

  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) applyTheme(e.newValue);
  });

  // ─── State ─────────────────────────────────────────────
  const params = new URLSearchParams(window.location.search);
  const initialSlug = params.get('project');
  let activeSlug = PROJECTS[initialSlug] ? initialSlug : (ORDER[0] || 'magmf-net');
  let activeStage = 0; // 0..3
  const widgetState = {};

  // ─── DOM Refs ──────────────────────────────────────────
  const switcher = document.getElementById('projectSwitcher');
  const contextLinks = document.getElementById('wtContextLinks');
  const projectDomain = document.getElementById('projectDomain');
  const projectDate = document.getElementById('projectDate');
  const projectTitle = document.getElementById('projectTitle');
  const projectThesis = document.getElementById('projectThesis');
  const projectBadges = document.getElementById('projectBadges');
  const projectTags = document.getElementById('projectTags');
  const stepperRail = document.getElementById('stepperRail');
  const tutorialCard = document.getElementById('wtTutorialCard');
  const labCard = document.getElementById('wtLabCard');
  const stageKicker = document.getElementById('stageKicker');
  const stageTitle = document.getElementById('stageTitle');
  const stageDesc = document.getElementById('stageDesc');
  const stageSpecs = document.getElementById('stageSpecs');
  const stageRationale = document.getElementById('stageRationale');
  const labBody = document.getElementById('labBody');
  const labModeLabel = document.getElementById('labModeLabel');
  const btnPrev = document.getElementById('btnPrevStage');
  const btnNext = document.getElementById('btnNextStage');
  const stepDots = document.getElementById('stepDots');

  // Populate switcher
  ORDER.forEach((slug) => {
    const p = PROJECTS[slug];
    if (!p) return;
    const opt = document.createElement('option');
    opt.value = slug;
    opt.textContent = p.shortTitle;
    switcher.appendChild(opt);
  });

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function updateUrl(slug) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('project', slug);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      // Safe fallback on file:// origins where replaceState may be restricted
    }
  }

  const REDUCED_MOTION_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FINE_POINTER_MQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  let skeletonTimer = null;
  let skeletonGeneration = 0;
  let renderedSlug = null;
  let stepperGlider = null;

  function updateStepperGlider(instant = false) {
    if (!stepperRail) return;
    if (!stepperGlider) {
      stepperGlider = document.createElement('span');
      stepperGlider.className = 'pill-glider';
      stepperGlider.setAttribute('aria-hidden', 'true');
      stepperRail.prepend(stepperGlider);
    }
    stepperRail.classList.add('has-glider');
    const activeBtn = stepperRail.querySelector('.wt-step-btn.is-active');
    const hostLi = activeBtn ? activeBtn.closest('li') : null;
    if (!hostLi || hostLi.offsetWidth === 0 || window.innerWidth <= 900) {
      stepperGlider.style.opacity = '0';
      return;
    }
    if (instant) {
      const prev = stepperGlider.style.transition;
      stepperGlider.style.transition = 'none';
      stepperGlider.style.width = `${hostLi.offsetWidth}px`;
      stepperGlider.style.height = `${hostLi.offsetHeight}px`;
      stepperGlider.style.transform = `translate3d(${hostLi.offsetLeft}px, ${hostLi.offsetTop}px, 0)`;
      stepperGlider.style.opacity = '1';
      void stepperGlider.offsetWidth;
      stepperGlider.style.transition = prev;
    } else {
      stepperGlider.style.width = `${hostLi.offsetWidth}px`;
      stepperGlider.style.height = `${hostLi.offsetHeight}px`;
      stepperGlider.style.transform = `translate3d(${hostLi.offsetLeft}px, ${hostLi.offsetTop}px, 0)`;
      stepperGlider.style.opacity = '1';
    }
  }

  function withSkeletonHandoff(renderFn) {
    const generation = ++skeletonGeneration;
    if (skeletonTimer) {
      clearTimeout(skeletonTimer);
      skeletonTimer = null;
    }
    if (REDUCED_MOTION_MQ.matches || !tutorialCard || !labCard) {
      if (tutorialCard) tutorialCard.classList.remove('is-skeleton');
      if (labCard) labCard.classList.remove('is-skeleton');
      renderFn();
      return;
    }
    tutorialCard.classList.add('is-skeleton');
    labCard.classList.add('is-skeleton');
    skeletonTimer = setTimeout(() => {
      if (generation !== skeletonGeneration) return;
      skeletonTimer = null;
      renderFn();
      requestAnimationFrame(() => {
        if (generation !== skeletonGeneration) return;
        tutorialCard.classList.remove('is-skeleton');
        labCard.classList.remove('is-skeleton');
      });
    }, 160);
  }

  function renderCurrent() {
    if (renderedSlug !== activeSlug) renderProjectHeader();
    renderStage();
  }

  function setProject(slug, resetStage = true) {
    if (!PROJECTS[slug]) return;
    activeSlug = slug;
    if (resetStage) activeStage = 0;
    if (switcher) switcher.value = slug;
    updateUrl(slug);
    withSkeletonHandoff(renderCurrent);
  }

  function setStage(idx) {
    const next = Math.max(0, Math.min(3, idx));
    if (next === activeStage) return;
    activeStage = next;
    withSkeletonHandoff(renderCurrent);
  }

  function renderProjectHeader() {
    const p = PROJECTS[activeSlug];
    document.title = `${p.shortTitle} — Architecture Walkthrough`;
    projectDomain.textContent = p.domain;
    projectDate.textContent = p.date;
    projectTitle.textContent = p.title;
    projectThesis.textContent = p.thesis;

    projectBadges.innerHTML = p.badges
      .map((b) => {
        const cls = b.tone === 'award' ? 'badge badge-award'
          : b.tone === 'accent' ? 'badge badge-accent'
            : b.tone === 'live' ? 'badge badge-live'
              : 'badge';
        return `<span class="${cls}">${esc(b.label)}</span>`;
      })
      .join('');

    projectTags.innerHTML = p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('');

    contextLinks.innerHTML = (p.links || [])
      .map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer" class="wt-ext-link${l.accent ? ' wt-ext-accent' : ''}">${esc(l.label)}</a>`)
      .join('');
    renderedSlug = activeSlug;
  }

  function renderStage() {
    const p = PROJECTS[activeSlug];
    const st = p.stages[activeStage];

    // Stepper rail (preserve glider element cleanly across stage updates)
    const itemsHtml = p.stages.map((item, i) => {
      const cls = i === activeStage ? 'wt-step-btn is-active' : (i < activeStage ? 'wt-step-btn is-done' : 'wt-step-btn');
      return `<li><button type="button" class="${cls}" data-stage-idx="${i}" aria-current="${i === activeStage ? 'step' : 'false'}">
        <span class="wt-step-num">${item.num}</span>
        <span class="wt-step-label">${esc(item.short)}</span>
      </button></li>`;
    }).join('');
    stepperRail.querySelectorAll('li').forEach((li) => li.remove());
    stepperRail.insertAdjacentHTML('beforeend', itemsHtml);
    stepperRail.querySelectorAll('[data-stage-idx]').forEach((btn) => {
      btn.addEventListener('click', () => setStage(Number(btn.getAttribute('data-stage-idx'))));
    });
    updateStepperGlider();

    // Left tutorial column
    stageKicker.textContent = `Stage ${st.num} of 04`;
    stageTitle.textContent = st.title;
    stageDesc.textContent = st.desc;
    stageSpecs.innerHTML = `
      <div class="wt-spec-row"><dt>Input</dt><dd>${esc(st.specs.input)}</dd></div>
      <div class="wt-spec-row"><dt>Core Mechanism</dt><dd>${esc(st.specs.mechanism)}</dd></div>
      <div class="wt-spec-row"><dt>Output</dt><dd>${esc(st.specs.output)}</dd></div>
    `;
    stageRationale.textContent = st.rationale;

    // Interactive widget
    labModeLabel.textContent = activeSlug === 'docuquery-ai' && activeStage >= 2
      ? 'Live Client-Side TF-IDF Engine'
      : 'Interactive Conceptual Model';
    labBody.innerHTML = '';
    const renderer = WIDGETS[activeSlug];
    if (renderer) renderer(activeStage, labBody);

    // Bottom controls
    btnPrev.disabled = activeStage === 0;
    const pIdx = ORDER.indexOf(activeSlug);
    const nextSlug = ORDER[(pIdx + 1) % ORDER.length];
    if (activeStage < 3) {
      btnNext.textContent = 'Next Stage →';
    } else {
      btnNext.textContent = `Next Project: ${PROJECTS[nextSlug].shortTitle} →`;
    }

    stepDots.innerHTML = p.stages.map((item, i) => {
      const cls = i === activeStage ? 'wt-dot is-active' : (i < activeStage ? 'wt-dot is-done' : 'wt-dot');
      return `<button type="button" class="${cls}" data-dot-idx="${i}" aria-label="Go to stage ${i + 1}: ${esc(item.short)}"></button>`;
    }).join('');
    stepDots.querySelectorAll('[data-dot-idx]').forEach((d) => {
      d.addEventListener('click', () => setStage(Number(d.getAttribute('data-dot-idx'))));
    });
  }

  // Controls & Keyboard
  if (switcher) switcher.addEventListener('change', (e) => setProject(e.target.value, true));
  btnPrev.addEventListener('click', () => { if (activeStage > 0) setStage(activeStage - 1); });
  btnNext.addEventListener('click', () => {
    if (activeStage < 3) setStage(activeStage + 1);
    else setProject(ORDER[(ORDER.indexOf(activeSlug) + 1) % ORDER.length], true);
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowRight' && activeStage < 3) setStage(activeStage + 1);
    if (e.key === 'ArrowLeft' && activeStage > 0) setStage(activeStage - 1);
  });

  // Resize glider sync
  let wtResizeRaf = 0;
  window.addEventListener('resize', () => {
    if (wtResizeRaf) cancelAnimationFrame(wtResizeRaf);
    wtResizeRaf = requestAnimationFrame(() => updateStepperGlider(true));
  });

  // Magnetic Next Stage button (desktop pointer: fine)
  if (btnNext && FINE_POINTER_MQ.matches && !REDUCED_MOTION_MQ.matches) {
    let nextRect = null;
    const resetMagnetic = () => {
      nextRect = null;
      btnNext.style.removeProperty('--magnetic-x');
      btnNext.style.removeProperty('--magnetic-y');
    };
    btnNext.addEventListener('pointerenter', () => {
      if (REDUCED_MOTION_MQ.matches) return;
      nextRect = btnNext.getBoundingClientRect();
    });
    btnNext.addEventListener('pointermove', (e) => {
      if (!nextRect || REDUCED_MOTION_MQ.matches) return;
      const relX = (e.clientX - (nextRect.left + nextRect.width / 2)) / (nextRect.width / 2);
      const relY = (e.clientY - (nextRect.top + nextRect.height / 2)) / (nextRect.height / 2);
      const dx = Math.max(-4, Math.min(4, relX * 4));
      const dy = Math.max(-4, Math.min(4, relY * 4));
      btnNext.style.setProperty('--magnetic-x', `${dx.toFixed(2)}px`);
      btnNext.style.setProperty('--magnetic-y', `${dy.toFixed(2)}px`);
    });
    btnNext.addEventListener('pointerleave', resetMagnetic);
    btnNext.addEventListener('pointercancel', resetMagnetic);
    window.addEventListener('blur', resetMagnetic);
  }

  // Liquid Heart appreciation widget
  const heartBtn = document.getElementById('liquidHeartBtn');
  if (heartBtn) {
    const heartLabel = heartBtn.querySelector('.liquid-heart-label');
    const applyHeart = (val) => {
      heartBtn.classList.toggle('is-appreciated', val);
      heartBtn.setAttribute('aria-pressed', String(val));
      if (heartLabel) heartLabel.textContent = val ? 'Appreciated' : 'Appreciate';
    };
    let appreciated = false;
    try { appreciated = localStorage.getItem('portfolio_appreciated') === 'true'; } catch (e) {}
    applyHeart(appreciated);
    heartBtn.addEventListener('click', () => {
      appreciated = !appreciated;
      applyHeart(appreciated);
      try { localStorage.setItem('portfolio_appreciated', String(appreciated)); } catch (e) {}
      heartBtn.classList.remove('is-popping');
      void heartBtn.offsetWidth;
      heartBtn.classList.add('is-popping');
      setTimeout(() => heartBtn.classList.remove('is-popping'), 260);
    });
  }

  // ═══════════════════════════════════════════════════════
  // INTERACTIVE WIDGETS FOR ALL 7 PROJECTS
  // ═══════════════════════════════════════════════════════

  // ── 1. MAGMF-Net ──
  function renderMagmfWidget(stage, container) {
    if (stage === 0) {
      const mods = {
        smri: { name: 'Structural MRI (sMRI)', signal: 'Cortical thickness, hippocampal & ventricular volume atrophy', rep: 'Regional anatomical ROI feature vectors', role: 'Captures macro-structural neurodegeneration across brain lobes' },
        dti: { name: 'Diffusion Tensor Imaging (DTI)', signal: 'White-matter fiber tract integrity & structural connectivity', rep: 'Weighted tractography adjacency matrix', role: 'Reveals early micro-structural disconnection before gross atrophy' },
        snp: { name: 'Genomic SNP Biomarkers', signal: 'Single-nucleotide polymorphism susceptibility alleles', rep: 'Encoded genomic risk-profile embedding', role: 'Provides patient-level hereditary predisposition context' }
      };
      let sel = widgetState.magmfMod || 'smri';
      const draw = () => {
        const m = mods[sel];
        container.innerHTML = `
          <div class="lab-tabs" role="tablist">
            ${Object.entries(mods).map(([k, v]) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-mod="${k}">${k === 'smri' ? 'Structural MRI' : (k === 'dti' ? 'DTI Tractography' : 'SNP Genomics')}</button>`).join('')}
          </div>
          <div class="lab-panel">
            <span class="lab-label">Modality Representation</span>
            <h3 class="lab-title">${esc(m.name)}</h3>
            <p class="lab-copy">${esc(m.role)}</p>
            <div class="lab-kv-grid">
              <div class="lab-kv"><span class="lab-kv-k">Biological Signal</span><span class="lab-kv-v">${esc(m.signal)}</span></div>
              <div class="lab-kv"><span class="lab-kv-k">Encoded Form</span><span class="lab-kv-v">${esc(m.rep)}</span></div>
            </div>
          </div>
          <p class="lab-note">ADNI Cohort multimodal fusion · IndiaAI Fellowship research.</p>`;
        container.querySelectorAll('[data-mod]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.magmfMod = b.dataset.mod; draw();
        }));
      };
      draw();
    } else if (stage === 1) {
      const nodes = [
        { id: 'hip', label: 'Hippocampus', x: 185, y: 125, info: 'Memory consolidation hub; early sMRI volume changes.' },
        { id: 'ent', label: 'Entorhinal', x: 120, y: 175, info: 'Gateway to hippocampus; early tau & connectivity loss.' },
        { id: 'pfc', label: 'Prefrontal', x: 105, y: 65, info: 'Executive control network coupled via DTI long tracts.' },
        { id: 'tmp', label: 'Temporal', x: 280, y: 170, info: 'Language & semantic memory cortex linked to hippocampus.' },
        { id: 'par', label: 'Parietal', x: 300, y: 75, info: 'Default-mode hub showing distributed AD disconnection.' },
        { id: 'pcc', label: 'PCC Hub', x: 205, y: 55, info: 'Posterior cingulate structural connector node.' }
      ];
      const edges = [['hip','ent'],['hip','tmp'],['hip','pcc'],['ent','pfc'],['pfc','pcc'],['pcc','par'],['par','tmp'],['hip','pfc']];
      let active = widgetState.magmfNode || 'hip';
      const draw = () => {
        const cur = nodes.find((n) => n.id === active);
        const edgeSvg = edges.map(([a, b]) => {
          const n1 = nodes.find((n) => n.id === a), n2 = nodes.find((n) => n.id === b);
          const lit = a === active || b === active;
          return `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${lit ? 'var(--accent)' : 'var(--border-strong)'}" stroke-width="${lit ? 2.5 : 1.2}" />`;
        }).join('');
        const nodeSvg = nodes.map((n) => {
          const lit = n.id === active;
          return `<g style="cursor:pointer" data-node="${n.id}">
            <circle cx="${n.x}" cy="${n.y}" r="${lit ? 15 : 12}" fill="${lit ? 'var(--accent)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="2" />
            <text x="${n.x}" y="${n.y + 27}" text-anchor="middle" fill="var(--text)" font-family="JetBrains Mono, monospace" font-size="10" font-weight="${lit ? '700' : '400'}">${esc(n.label)}</text>
          </g>`;
        }).join('');
        container.innerHTML = `
          <div class="lab-svg-box"><svg viewBox="0 0 410 220" xmlns="http://www.w3.org/2000/svg">${edgeSvg}${nodeSvg}</svg></div>
          <div class="lab-panel">
            <span class="lab-label">Selected Brain Region Node</span>
            <h3 class="lab-title">${esc(cur.label)}</h3>
            <p class="lab-copy">${esc(cur.info)}</p>
          </div>
          <p class="lab-note">Click any node above to highlight its anatomical message-passing neighborhood. (Conceptual connectome illustration.)</p>`;
        container.querySelectorAll('[data-node]').forEach((g) => g.addEventListener('click', () => {
          active = widgetState.magmfNode = g.dataset.node; draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      const profiles = {
        cn: { label: 'Cognitively Normal (CN)', w: [38, 34, 28], note: 'Balanced structural and white-matter cues with low pathological divergence across biomarkers.' },
        mci: { label: 'Mild Cognitive Impairment (MCI)', w: [36, 40, 24], note: 'DTI white-matter connectivity cues rise conceptually alongside early subtle sMRI shifts.' },
        ad: { label: "Alzheimer's Disease (AD)", w: [48, 32, 20], note: 'Pronounced sMRI regional atrophy receives primary fusion weight reinforced by DTI and SNP priors.' }
      };
      let sel = widgetState.magmfProf || 'mci';
      const draw = () => {
        const pr = profiles[sel];
        const names = ['sMRI Anatomy', 'DTI Connectome', 'SNP Genomics'];
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(profiles).map(([k, v]) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-prof="${k}">${k.toUpperCase()}</button>`).join('')}</div>
          <div class="lab-panel">
            <span class="lab-label">Conceptual Cross-Modal Attention Weights</span>
            <h3 class="lab-title">${esc(pr.label)}</h3>
            <div class="lab-bar-list">
              ${pr.w.map((val, i) => `<div class="lab-bar-row">
                <div class="lab-bar-meta"><span>${names[i]}</span><span>${val}%</span></div>
                <div class="lab-bar-track"><div class="lab-bar-fill${i === 1 ? ' lab-bar-fill-live' : (i === 2 ? ' lab-bar-fill-award' : '')}" style="width:${val}%"></div></div>
              </div>`).join('')}
            </div>
            <p class="lab-copy" style="margin-top:10px">${esc(pr.note)}</p>
          </div>
          <p class="lab-note">Interactive Conceptual Model — illustrates adaptive gating dynamics across CN / MCI / AD profiles (not raw ADNI run weights).</p>`;
        container.querySelectorAll('[data-prof]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.magmfProf = b.dataset.prof; draw();
        }));
      };
      draw();
    } else {
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Progression Stage Classification</span>
          <h3 class="lab-title">CN · MCI · AD Interpretability Readout</h3>
          <p class="lab-copy">Combines topology-aware graph embeddings with attention-weighted modality contributions to classify subjects across Cognitively Normal (CN), Mild Cognitive Impairment (MCI), and Alzheimer’s Disease (AD).</p>
          <div class="lab-kv-grid">
            <div class="lab-kv"><span class="lab-kv-k">Cohort</span><span class="lab-kv-v">ADNI Multimodal</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Fellowship</span><span class="lab-kv-v">IndiaAI Mission (2025)</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Backbone</span><span class="lab-kv-v">GNN + Graph Transformer</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Interpretability</span><span class="lab-kv-v">Attention Modality Attribution</span></div>
          </div>
        </div>
        <div class="lab-panel lab-panel-subtle">
          <span class="lab-label">Modality Attribution Checklist</span>
          <div class="lab-bar-list">
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>sMRI Structural Evidence</span><span>Auditable</span></div><div class="lab-bar-track"><div class="lab-bar-fill" style="width:82%"></div></div></div>
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>DTI Connectivity Evidence</span><span>Auditable</span></div><div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-live" style="width:74%"></div></div></div>
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>SNP Genomic Prior</span><span>Auditable</span></div><div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-award" style="width:58%"></div></div></div>
          </div>
        </div>`;
    }
  }

  // ── 2. Weed Detection Robot ──
  function renderWeedWidget(stage, container) {
    if (stage === 0) {
      const scenarios = {
        dense: { name: 'Dense Crop Row', desc: 'Overlapping crop foliage requiring fine boundary discrimination to avoid mis-spraying healthy plants.' },
        inter: { name: 'Inter-Row Broadleaf Weeds', desc: 'Distinct broadleaf clusters emerging between uniform soil furrows — prime target for precision valve bursts.' },
        shadow: { name: 'Mixed Shadowing', desc: 'Dappled sunlight and cloud transitions testing illumination robustness on the onboard camera stream.' }
      };
      let sel = widgetState.weedScen || 'inter';
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(scenarios).map(([k, v]) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-scen="${k}">${esc(v.name)}</button>`).join('')}</div>
          <div class="lab-panel">
            <span class="lab-label">Onboard Field Capture Condition</span>
            <h3 class="lab-title">${esc(scenarios[sel].name)}</h3>
            <p class="lab-copy">${esc(scenarios[sel].desc)}</p>
            <div class="lab-kv-grid">
              <div class="lab-kv"><span class="lab-kv-k">Verified Throughput</span><span class="lab-kv-v">34 FPS @ 15W</span></div>
              <div class="lab-kv"><span class="lab-kv-k">Transport</span><span class="lab-kv-v">ROS Image Topic</span></div>
            </div>
          </div>`;
        container.querySelectorAll('[data-scen]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.weedScen = b.dataset.scen; draw();
        }));
      };
      draw();
    } else if (stage === 1) {
      let showBoxes = widgetState.weedBoxes !== false;
      const draw = () => {
        const boxes = showBoxes ? `
          <rect x="44" y="42" width="66" height="58" rx="4" fill="none" stroke="var(--live)" stroke-width="2" />
          <text x="46" y="37" fill="var(--live)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">CROP</text>
          <rect x="176" y="88" width="58" height="48" rx="4" fill="none" stroke="var(--danger)" stroke-width="2" />
          <text x="178" y="83" fill="var(--danger)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">WEED · TARGET</text>
          <rect x="292" y="38" width="66" height="62" rx="4" fill="none" stroke="var(--live)" stroke-width="2" />
          <text x="294" y="33" fill="var(--live)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">CROP</text>
          <rect x="108" y="128" width="48" height="40" rx="4" fill="none" stroke="var(--danger)" stroke-width="2" />
          <text x="110" y="123" fill="var(--danger)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">WEED</text>` : '';
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="lab-tab${showBoxes ? ' is-active' : ''}" data-box="on">Show Bounding Boxes</button>
            <button type="button" class="lab-tab${!showBoxes ? ' is-active' : ''}" data-box="off">Raw Row View</button>
          </div>
          <div class="lab-svg-box">
            <svg viewBox="0 0 400 190" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="400" height="190" fill="var(--surface-subtle)" />
              <line x1="77" y1="0" x2="77" y2="190" stroke="var(--border)" stroke-width="24" stroke-dasharray="1 0" />
              <line x1="325" y1="0" x2="325" y2="190" stroke="var(--border)" stroke-width="24" />
              <circle cx="77" cy="70" r="22" fill="var(--live)" opacity="0.35" />
              <circle cx="325" cy="69" r="23" fill="var(--live)" opacity="0.35" />
              <circle cx="205" cy="112" r="16" fill="var(--award)" opacity="0.6" />
              <circle cx="132" cy="148" r="13" fill="var(--award)" opacity="0.6" />
              ${boxes}
            </svg>
          </div>
          <p class="lab-note">Hybrid Swin Transformer vision model · Verified benchmark: <strong>94.7% classification accuracy</strong>. (Conceptual bounding-box view.)</p>`;
        container.querySelectorAll('[data-box]').forEach((b) => b.addEventListener('click', () => {
          showBoxes = widgetState.weedBoxes = b.dataset.box === 'on'; draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      const nodes = [
        { id: 'cam', title: 'Camera Node', topic: '/camera/image_raw', detail: 'Publishes synchronized downward-facing crop-row frames into the ROS graph.' },
        { id: 'inf', title: 'Swin Transformer Inference', topic: '/vision/detections', detail: 'Runs onboard Jetson edge inference at 34 FPS within a 15W power envelope.' },
        { id: 'map', title: 'Spatial Mapper', topic: '/sprayer/targets', detail: 'Projects pixel weed centroids onto physical nozzle frame using robot speed.' },
        { id: 'act', title: 'Sprayer Actuation', topic: '/gpio/valve_cmd', detail: 'Fires precision solenoid valves only while passing directly over detected weeds.' }
      ];
      let sel = widgetState.rosNode || 'inf';
      const draw = () => {
        const cur = nodes.find((n) => n.id === sel);
        container.innerHTML = `
          <div class="lab-node-list">
            ${nodes.map((n) => `<button type="button" class="lab-node-btn${n.id === sel ? ' is-active' : ''}" data-rn="${n.id}">
              <strong>${esc(n.title)}</strong><span>${esc(n.topic)}</span>
            </button>`).join('')}
          </div>
          <div class="lab-panel">
            <span class="lab-label">ROS Node Inspector · ${esc(cur.topic)}</span>
            <h3 class="lab-title">${esc(cur.title)}</h3>
            <p class="lab-copy">${esc(cur.detail)}</p>
          </div>`;
        container.querySelectorAll('[data-rn]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.rosNode = b.dataset.rn; draw();
        }));
      };
      draw();
    } else {
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Verified Chemical Usage Comparison</span>
          <h3 class="lab-title">Uniform Broadcast vs. Targeted Precision Actuation</h3>
          <div class="lab-bar-list">
            <div class="lab-bar-row">
              <div class="lab-bar-meta"><span>Uniform Broadcast Baseline</span><span>100%</span></div>
              <div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-danger" style="width:100%"></div></div>
            </div>
            <div class="lab-bar-row">
              <div class="lab-bar-meta"><span>Targeted Precision Spraying</span><span>31.6% (-68.4%)</span></div>
              <div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-live" style="width:31.6%"></div></div>
            </div>
          </div>
          <div class="lab-kv-grid">
            <div class="lab-kv"><span class="lab-kv-k">Accuracy</span><span class="lab-kv-v">94.7%</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Edge Throughput</span><span class="lab-kv-v">34 FPS @ 15W</span></div>
          </div>
        </div>
        <div class="lab-panel lab-panel-subtle">
          <p class="lab-copy">Published at the <strong>2025 4th IEEE ACCESS Conference</strong> (pp. 1–7). Use the header links above to view the IEEE paper or GitHub repository.</p>
        </div>`;
    }
  }

  // ── 3. SpeakEasy AI ──
  function renderSpeakEasyWidget(stage, container) {
    const presets = {
      ai: {
        name: 'AI Frontier',
        en: 'Global researchers have unveiled a multi-agent artificial intelligence framework that reduces latency across distributed neural networks.',
        tr: {
          ml: 'വിതരണം ചെയ്ത ന്യൂറൽ നെറ്റ്‌വർക്കുകളിലെ ലേറ്റൻസി കുറയ്ക്കുന്ന മൾട്ടി-ഏജന്റ് നിർമ്മിത ബുദ്ധി ചട്ടക്കൂട് ആഗോള ഗവേഷകർ അനാച്ഛാദനം ചെയ്തു.',
          hi: 'वैश्विक शोधकर्ताओं ने एक मल्टी-एजेंट कृत्रिम बुद्धिमत्ता ढांचे का अनावरण किया है जो वितरित न्यूरल नेटवर्क में विलंबता को कम करता है।',
          ta: 'பரவலாக்கப்பட்ட நரம்பியல் நெட்வொர்க்குகளில் தாமதத்தை குறைக்கும் பல-முகவர் செயற்கை நுண்ணறிவு கட்டமைப்பை ஆராய்ச்சியாளர்கள் வெளியிட்டுள்ளனர்.',
          te: 'పంపిణీ చేయబడిన న్యూరల్ నెట్‌వర్క్‌లలో లేటెన్సీని తగ్గించే మల్టీ-ఏజెంట్ కృత్రిమ మేధస్సు ఫ్రేమ్‌వర్క్‌ను పరిశోధకులు ఆవిష్కరించారు.',
          fr: 'Des chercheurs internationaux ont dévoilé un cadre d’intelligence artificielle multi-agents réduisant la latence des réseaux neuronaux distribués.',
          es: 'Investigadores internacionales presentaron un marco de inteligencia artificial multiagente que reduce la latencia en redes neuronales distribuidas.'
        }
      },
      space: {
        name: 'Space Mission',
        en: 'The international lunar gateway mission confirmed autonomous orbital docking protocols during today’s engineering verification.',
        tr: {
          ml: 'ഇന്നത്തെ എഞ്ചിനീയറിംഗ് പരിശോധനയിൽ അന്താരാഷ്ട്ര ലൂണാർ ഗേറ്റ്‌വേ ദൗത്യം ഓട്ടോണമസ് ഓർബിറ്റൽ ഡോക്കിംഗ് പ്രോട്ടോക്കോളുകൾ സ്ഥിരീകരിച്ചു.',
          hi: 'अंतर्राष्ट्रीय लूनर गेटवे मिशन ने आज के इंजीनियरिंग सत्यापन के दौरान स्वायत्त कक्षीय डॉकिंग प्रोटोकॉल की पुष्टि की।',
          ta: 'சர்வதேச லூனார் கேட்வே பணி இன்றைய பொறியியல் சரிபார்ப்பின் போது தன்னியக்க சுற்றுப்பாதை இணைப்பு நெறிமுறைகளை உறுதிப்படுத்தியது.',
          te: 'అంతర్జాతీయ లూనార్ గేట్‌వే మిషన్ నేటి ఇంజనీరింగ్ ధృవీకరణలో స్వయంప్రతిపత్తి కక్ష్య డాకింగ్ ప్రోటోకాల్‌లను నిర్ధారించింది.',
          fr: 'La mission internationale Lunar Gateway a confirmé aujourd’hui les protocoles d’amarrage orbital autonome lors de la vérification technique.',
          es: 'La misión internacional Lunar Gateway confirmó hoy los protocolos de acoplamiento orbital autónomo durante la verificación técnica.'
        }
      },
      energy: {
        name: 'Clean Energy',
        en: 'Next-generation solid-state battery cells achieved high energy density in laboratory tests, supporting zero-emission transport.',
        tr: {
          ml: 'പുതുതലമുറ സോളിഡ്-സ്റ്റേറ്റ് ബാറ്ററി സെല്ലുകൾ ലബോറട്ടറി പരിശോധനയിൽ ഉയർന്ന ഊർജ്ജ സാന്ദ്രത കൈവരിച്ചു.',
          hi: 'अगली पीढ़ी के सॉलिड-स्टेट बैटरी सेल ने प्रयोगशाला परीक्षणों में उच्च ऊर्जा घनत्व हासिल किया है।',
          ta: 'புதிய தலைமுறை சாலிட்-ஸ்டேட் பேட்டரி செல்கள் ஆய்வக சோதனைகளில் அதிக ஆற்றல் அடர்த்தியை எட்டின.',
          te: 'తదుపరి తరం సాలిడ్-స్టేట్ బ్యాటరీ సెల్స్ ప్రయోగశాల పరీక్షలలో అధిక శక్తి సాంద్రతను సాధించాయి.',
          fr: 'Les cellules de batteries à état solide de nouvelle génération ont atteint une haute densité énergétique lors des tests en laboratoire.',
          es: 'Las celdas de batería de estado sólido de próxima generación alcanzaron una alta densidad energética en pruebas de laboratorio.'
        }
      }
    };
    const langs = { ml: 'Malayalam', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', fr: 'French', es: 'Spanish' };
    const bcp = { ml: 'ml-IN', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', fr: 'fr-FR', es: 'es-ES' };
    let presetKey = widgetState.sePreset || 'ai';
    let langKey = widgetState.seLang || 'ml';

    if (stage === 0) {
      const bars = [14, 24, 18, 32, 26, 36, 20, 30, 22, 34, 16, 28, 20, 36, 24, 18, 26, 14, 22, 16];
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(presets).map(([k, v]) => `<button type="button" class="lab-tab${k === presetKey ? ' is-active' : ''}" data-pre="${k}">${esc(v.name)}</button>`).join('')}</div>
          <div class="se-wave" aria-hidden="true">${bars.map((h) => `<span style="height:${h}px"></span>`).join('')}</div>
          <div class="lab-panel"><span class="lab-label">Selected News Broadcast</span><p class="lab-copy">${esc(presets[presetKey].en)}</p></div>`;
        container.querySelectorAll('[data-pre]').forEach((b) => b.addEventListener('click', () => {
          presetKey = widgetState.sePreset = b.dataset.pre; draw();
        }));
      };
      draw();
    } else if (stage === 1) {
      let step = widgetState.seAsr || 2;
      const steps = [
        { k: 'Acoustic Frames', v: '16 kHz normalized mono waveform slices (20ms stride)' },
        { k: 'Phoneme Alignment', v: 'Self-supervised Wav2Vec 2.0 contextualized logits' },
        { k: 'Punctuated Transcript', v: presets[presetKey].en }
      ];
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${steps.map((s, i) => `<button type="button" class="lab-tab${i === step ? ' is-active' : ''}" data-asr="${i}">${i + 1}. ${esc(s.k)}</button>`).join('')}</div>
          <div class="lab-panel"><span class="lab-label">Wav2Vec 2.0 Decoding Stage</span><h3 class="lab-title">${esc(steps[step].k)}</h3><p class="lab-copy">${esc(steps[step].v)}</p></div>`;
        container.querySelectorAll('[data-asr]').forEach((b) => b.addEventListener('click', () => {
          step = widgetState.seAsr = Number(b.dataset.asr); draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(langs).map(([k, v]) => `<button type="button" class="lab-tab${k === langKey ? ' is-active' : ''}" data-lg="${k}">${v}</button>`).join('')}</div>
          <div class="lab-grid-2">
            <div class="lab-panel"><span class="lab-label">English Source</span><p class="lab-copy">${esc(presets[presetKey].en)}</p></div>
            <div class="lab-panel lab-panel-subtle"><span class="lab-label">${langs[langKey]} Output (UTF-8)</span><p class="lab-copy">${esc(presets[presetKey].tr[langKey])}</p></div>
          </div>
          <p class="lab-note">Curated offline UTF-8 reference translations (zero external API dependency).</p>`;
        container.querySelectorAll('[data-lg]').forEach((b) => b.addEventListener('click', () => {
          langKey = widgetState.seLang = b.dataset.lg; draw();
        }));
      };
      draw();
    } else {
      const text = presets[presetKey].tr[langKey];
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">FastSpeech 2 Acoustic Synthesis</span>
          <h3 class="lab-title">Text → Mel-Spectrogram → Waveform</h3>
          <p class="lab-copy">Target: <strong>${langs[langKey]}</strong> — "${esc(text)}"</p>
          <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <button type="button" class="btn btn-primary" id="seSpeakBtn">Listen Preview</button>
            <button type="button" class="btn btn-secondary" id="seStopBtn">Stop</button>
          </div>
          <p class="lab-note" id="seSpeakStatus" style="margin-top:8px;">Uses native browser SpeechSynthesis when available offline.</p>
        </div>`;
      const status = container.querySelector('#seSpeakStatus');
      container.querySelector('#seSpeakBtn').addEventListener('click', () => {
        if (!('speechSynthesis' in window)) {
          status.textContent = 'Browser SpeechSynthesis is not supported on this device.';
          return;
        }
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = bcp[langKey] || 'en-US';
          const voices = window.speechSynthesis.getVoices();
          const match = voices.find((v) => v.lang.toLowerCase().startsWith(langKey));
          if (match) u.voice = match;
          status.textContent = match
            ? `Playing via OS voice: ${match.name}`
            : `No local ${langs[langKey]} voice installed — attempting default browser synthesizer.`;
          window.speechSynthesis.speak(u);
        } catch (e) {
          status.textContent = 'Audio preview unavailable in this browser environment.';
        }
      });
      container.querySelector('#seStopBtn').addEventListener('click', () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        status.textContent = 'Playback stopped.';
      });
    }
  }

  // ── 4. DocuQuery AI (REAL TF-IDF + COSINE SIMILARITY) ──
  const DQ_CHUNKS = [
    { id: 1, page: 1, text: 'Multimodal Edge AI & Autonomous Robotics: Real-Time Perception and Reasoning Systems. Abstract: Deploying multimodal vision and retrieval-augmented reasoning models on resource-constrained edge hardware requires balancing inference latency, memory footprint, and factual reliability.', overlap: '' },
    { id: 2, page: 1, text: 'memory footprint, and factual reliability. In this technical report, we present an integrated edge intelligence framework combining sub-50M parameter vision transformers with a compressed in-memory vector index.', overlap: 'memory footprint, and factual reliability.' },
    { id: 3, page: 2, text: 'System Architecture and Hardware Specifications: The perception pipeline leverages an attention-guided MobileNetV4 backbone quantized to TensorRT INT8 precision. The model consumes 4-channel multispectral inputs (NIR, Red, Green, RedEdge) operating at 38 frames per second (FPS) onboard an NVIDIA Jetson Xavier NX edge computing platform.', overlap: '' },
    { id: 4, page: 2, text: 'onboard an NVIDIA Jetson Xavier NX edge computing platform. Power consumption during full robotic actuation is bounded under 14.8 Watts.', overlap: 'onboard an NVIDIA Jetson Xavier NX edge computing platform.' },
    { id: 5, page: 3, text: 'Experimental Benchmarks and Quantitative Results: Field trials executed across 5,420 high-resolution aerial images demonstrate a mean Average Precision (mAP@0.5) of 93.2% and an overall classification accuracy of 94.7%. Targeted autonomous actuation reduced chemical herbicide and pesticide broadcast application by 68.4% with a false negative rate below 1.9%.', overlap: '' },
    { id: 6, page: 3, text: 'with a false negative rate below 1.9%. End-to-end document question-answering latency achieved 115ms without cloud connectivity. Conclusions and Future Research: The proposed hybrid architecture proves viable for battery-constrained field robotics and healthcare diagnostics.', overlap: 'with a false negative rate below 1.9%.' }
  ];

  const STOP = new Set(['the','and','a','an','in','on','at','to','for','of','with','by','from','as','is','are','was','were','be','that','this','which','it','its','or']);
  const dqTokens = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length > 1 && !STOP.has(t));

  function dqRank(query) {
    const N = DQ_CHUNKS.length;
    const df = new Map();
    DQ_CHUNKS.forEach((c) => new Set(dqTokens(c.text)).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
    const qTerms = dqTokens(query);
    const qVec = new Map();
    qTerms.forEach((t) => qVec.set(t, (qVec.get(t) || 0) + 1));

    return DQ_CHUNKS.map((c) => {
      const toks = dqTokens(c.text);
      const tf = new Map();
      toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
      let dot = 0, dSq = 0, qSq = 0;
      tf.forEach((cnt, term) => {
        const w = (cnt / Math.max(1, toks.length)) * (Math.log((N + 1) / ((df.get(term) || 1) + 0.5)) + 1);
        dSq += w * w;
        if (qVec.has(term)) dot += w * qVec.get(term);
      });
      qVec.forEach((cnt) => { qSq += cnt * cnt; });
      const sim = (dot / (Math.sqrt(dSq) * Math.sqrt(qSq) || 1));
      return { ...c, score: Number(sim.toFixed(3)) };
    }).sort((a, b) => b.score - a.score);
  }

  function renderDocuQueryWidget(stage, container) {
    const queries = {
      exec: { label: 'Executive Summary', q: 'multimodal edge vision framework vector index report' },
      hw: { label: 'Hardware & FPS', q: 'jetson xavier fps watts hardware precision architecture' },
      bench: { label: 'Field Benchmarks', q: 'aerial images accuracy precision herbicide reduction latency' },
      conc: { label: 'Conclusions', q: 'conclusions viable battery field robotics healthcare diagnostics' }
    };
    let qKey = widgetState.dqQ || 'hw';

    if (stage === 0) {
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Ingested Document Metadata</span>
          <h3 class="lab-title">Edge_AI_Robotics_Technical_Report.pdf</h3>
          <div class="lab-kv-grid">
            <div class="lab-kv"><span class="lab-kv-k">Pages</span><span class="lab-kv-v">3 Pages</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Indexed Chunks</span><span class="lab-kv-v">${DQ_CHUNKS.length} Chunks</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Chunk Window</span><span class="lab-kv-v">400 chars (80 overlap)</span></div>
            <div class="lab-kv"><span class="lab-kv-k">Parser</span><span class="lab-kv-v">PDF.js Client-Side</span></div>
          </div>
        </div>
        <div class="lab-panel lab-panel-subtle">
          <span class="lab-label">Extracted Text Sample (Page 1)</span>
          <p class="lab-copy">${esc(DQ_CHUNKS[0].text)}</p>
        </div>`;
    } else if (stage === 1) {
      container.innerHTML = `
        <p class="lab-note">Highlighted amber spans show the <strong>80-char sliding overlap</strong> carried into the next chunk.</p>
        <div class="dq-chunk-list">
          ${DQ_CHUNKS.slice(0, 4).map((c) => {
            const body = c.overlap
              ? `<span class="dq-overlap">${esc(c.overlap)}</span>${esc(c.text.slice(c.overlap.length))}`
              : esc(c.text);
            return `<div class="dq-chunk"><div class="dq-chunk-head"><span>CHUNK #${c.id} · PAGE ${c.page}</span><span>${c.text.length} chars</span></div><div>${body}</div></div>`;
          }).join('')}
        </div>`;
    } else if (stage === 2) {
      const draw = () => {
        const ranked = dqRank(queries[qKey].q).slice(0, 3);
        const maxScore = Math.max(0.01, ...ranked.map((r) => r.score));
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(queries).map(([k, v]) => `<button type="button" class="lab-tab${k === qKey ? ' is-active' : ''}" data-dq="${k}">${esc(v.label)}</button>`).join('')}</div>
          <div class="dq-chunk-list">
            ${ranked.map((c, idx) => `<div class="dq-chunk${idx === 0 ? ' is-highlighted' : ''}">
              <div class="dq-chunk-head"><span>#${idx + 1} · CHUNK #${c.id} (P.${c.page})</span><span>Cosine: ${c.score.toFixed(3)}</span></div>
              <div class="lab-bar-track" style="height:6px;margin-bottom:6px;"><div class="lab-bar-fill lab-bar-fill-live" style="width:${Math.round((c.score / maxScore) * 100)}%"></div></div>
              <div>${esc(c.text)}</div>
            </div>`).join('')}
          </div>`;
        container.querySelectorAll('[data-dq]').forEach((b) => b.addEventListener('click', () => {
          qKey = widgetState.dqQ = b.dataset.dq; draw();
        }));
      };
      draw();
    } else {
      const ranked = dqRank(queries.bench.q).slice(0, 3);
      let hiId = widgetState.dqHi || ranked[0].id;
      const draw = () => {
        container.innerHTML = `
          <div class="lab-panel">
            <span class="lab-label">Grounded Answer (Click any citation pill)</span>
            <p class="lab-copy">
              Trials across 5,420 aerial images achieved <strong>93.2% mAP@0.5</strong> and <strong>94.7% accuracy</strong>, reducing herbicide broadcast by <strong>68.4%</strong>
              <button type="button" class="citation-pill" data-cit="5">Chunk #5 · P.3</button>
              while running at <strong>38 FPS</strong> onboard Jetson Xavier NX under <strong>14.8W</strong>
              <button type="button" class="citation-pill" data-cit="3">Chunk #3 · P.2</button>
              <button type="button" class="citation-pill" data-cit="4">Chunk #4 · P.2</button>.
            </p>
          </div>
          <div class="dq-chunk-list">
            ${[3, 4, 5].map((id) => {
              const c = DQ_CHUNKS.find((x) => x.id === id);
              return `<div class="dq-chunk${id === hiId ? ' is-highlighted' : ''}" id="dq-src-${id}">
                <div class="dq-chunk-head"><span>CHUNK #${c.id} · PAGE ${c.page}</span><span>${id === hiId ? 'Cited Source' : 'Indexed'}</span></div>
                <div>${esc(c.text)}</div>
              </div>`;
            }).join('')}
          </div>`;
        container.querySelectorAll('[data-cit]').forEach((b) => b.addEventListener('click', () => {
          hiId = widgetState.dqHi = Number(b.dataset.cit); draw();
        }));
      };
      draw();
    }
  }

  // ── 5. Health-Mind-AI ──
  function renderHealthMindWidget(stage, container) {
    if (stage === 0) {
      const specs = {
        xray: { name: 'Chest X-Ray', input: 'Thoracic radiograph + patient history context', goal: 'Assist screening with regional lung attention overlays' },
        derm: { name: 'Dermatology', input: 'Localized skin lesion photograph + duration note', goal: 'Highlight lesion border/texture regions for dermatologist review' },
        dental: { name: 'Dental', input: 'Oral/dental radiograph image + chart metadata', goal: 'Surface candidate regions with transparent visual cues' },
        retinal: { name: 'Retinal', input: 'Fundus retinal scan + longitudinal lab tracker', goal: 'Support ophthalmology screening with interpretable maps' }
      };
      let sel = widgetState.hmSpec || 'xray';
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(specs).map(([k, v]) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-sp="${k}">${esc(v.name)}</button>`).join('')}</div>
          <div class="lab-panel">
            <span class="lab-label">Multi-Specialty Clinical Intake</span>
            <h3 class="lab-title">${esc(specs[sel].name)} Screening Module</h3>
            <div class="lab-kv-grid">
              <div class="lab-kv"><span class="lab-kv-k">Input Modality</span><span class="lab-kv-v">${esc(specs[sel].input)}</span></div>
              <div class="lab-kv"><span class="lab-kv-k">Clinician Goal</span><span class="lab-kv-v">${esc(specs[sel].goal)}</span></div>
            </div>
          </div>`;
        container.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.hmSpec = b.dataset.sp; draw();
        }));
      };
      draw();
    } else if (stage === 1) {
      let showHeat = widgetState.hmHeat !== false;
      const draw = () => {
        const overlay = showHeat
          ? `<circle cx="155" cy="96" r="28" fill="var(--danger)" opacity="0.34" /><circle cx="155" cy="96" r="14" fill="var(--award)" opacity="0.52" /><text x="195" y="92" fill="var(--text)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">XAI Focus Region</text>`
          : '';
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="lab-tab${showHeat ? ' is-active' : ''}" data-hm="on">XAI Heatmap Overlay</button>
            <button type="button" class="lab-tab${!showHeat ? ' is-active' : ''}" data-hm="off">Raw Scan Preview</button>
          </div>
          <div class="lab-svg-box">
            <svg viewBox="0 0 380 185" xmlns="http://www.w3.org/2000/svg">
              <rect width="380" height="185" rx="6" fill="var(--surface-subtle)" />
              <ellipse cx="148" cy="96" rx="44" ry="60" fill="var(--border)" opacity="0.55" />
              <ellipse cx="236" cy="96" rx="44" ry="60" fill="var(--border)" opacity="0.55" />
              <rect x="184" y="34" width="16" height="118" rx="4" fill="var(--surface)" opacity="0.7" />
              ${overlay}
            </svg>
          </div>
          <p class="lab-note">Interactive Conceptual Model — illustrates transparent clinician verification overlays rather than black-box outputs.</p>`;
        container.querySelectorAll('[data-hm]').forEach((b) => b.addEventListener('click', () => {
          showHeat = widgetState.hmHeat = b.dataset.hm === 'on'; draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Clinician Query → Grounded Reference</span>
          <p class="lab-copy"><strong>Query:</strong> "Summarize patient longitudinal lab trends with screening notes."</p>
          <p class="lab-copy" style="margin-top:8px;"><strong>FastAPI + Vector RAG Retrieval:</strong> Attaches structured guideline passages and prior lab records directly alongside the screening report so every recommendation remains auditable.</p>
        </div>
        <div class="lab-kv-grid">
          <div class="lab-kv"><span class="lab-kv-k">API Layer</span><span class="lab-kv-v">FastAPI Async</span></div>
          <div class="lab-kv"><span class="lab-kv-k">Knowledge Store</span><span class="lab-kv-v">ChromaDB / Vector RAG</span></div>
        </div>`;
    } else {
      const nodes = [
        { id: 'web', title: 'Next.js Web App', sub: 'Browser Suite', detail: 'Unified responsive interface for clinicians and patients (dashboard, labs, companion).' },
        { id: 'ele', title: 'Electron Desktop', sub: 'Native Package', detail: 'Packages the React/Next.js suite as a cross-platform clinic desktop application.' },
        { id: 'api', title: 'FastAPI Services', sub: 'Inference & RAG', detail: 'Serves multi-specialty diagnostic screening, XAI heatmaps, and RAG retrieval endpoints.' },
        { id: 'db', title: 'Supabase + Vector Store', sub: 'PostgreSQL + RLS', detail: 'Manages authentication, Row Level Security, longitudinal records, and vector embeddings.' }
      ];
      let sel = widgetState.hmNode || 'api';
      const draw = () => {
        const cur = nodes.find((n) => n.id === sel);
        container.innerHTML = `
          <div class="lab-node-list">
            ${nodes.map((n) => `<button type="button" class="lab-node-btn${n.id === sel ? ' is-active' : ''}" data-hn="${n.id}">
              <strong>${esc(n.title)}</strong><span>${esc(n.sub)}</span>
            </button>`).join('')}
          </div>
          <div class="lab-panel"><span class="lab-label">Architecture Layer</span><h3 class="lab-title">${esc(cur.title)}</h3><p class="lab-copy">${esc(cur.detail)}</p></div>`;
        container.querySelectorAll('[data-hn]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.hmNode = b.dataset.hn; draw();
        }));
      };
      draw();
    }
  }

  // ── 6. XAI-JackNet ──
  function renderJackNetWidget(stage, container) {
    if (stage === 0) {
      const cls = {
        W12: 'Early immature stage (weeks 1–2): tight sharp rind spines, compact silhouette.',
        W34: 'Developing stage (weeks 3–4): expanding fruit volume, uniform green tones.',
        W56: 'Mid-maturity stage (weeks 5–6): transitional spine spacing and surface texture.',
        W78: 'Near-harvest stage (weeks 7–8): broadening pyramidal spines and subtle hue shift.',
        W910: 'Peak maturity stage (weeks 9–10): optimal harvest geometry for supply-chain sorting.'
      };
      let sel = widgetState.jnCls || 'W78';
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">${Object.keys(cls).map((k) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-jc="${k}">${k}</button>`).join('')}</div>
          <div class="lab-panel">
            <span class="lab-label">Dataset Class · 15,000 Images Total</span>
            <h3 class="lab-title">Class ${sel}</h3>
            <p class="lab-copy">${esc(cls[sel])}</p>
          </div>`;
        container.querySelectorAll('[data-jc]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.jnCls = b.dataset.jc; draw();
        }));
      };
      draw();
    } else if (stage === 1) {
      const models = {
        resnet: { name: 'ResNet50', family: 'Residual CNN', note: 'Strong local spine texture baseline; limited long-range spatial attention.' },
        eff: { name: 'EfficientNetV2-S', family: 'Compound-Scaled CNN', note: 'Compact parameter efficiency with strong mid-level texture representation.' },
        swin: { name: 'Swin Transformer', family: 'Hierarchical ViT', note: 'Shifted-window self-attention captures global contour and illumination cues.' },
        conv: { name: 'ConvNeXt', family: 'Modernized CNN', note: 'Large depthwise kernels bridge convolutional locality with transformer capacity.' },
        v3: { name: 'XAI-JackNet V3', family: 'Attention Feature Fusion', note: 'Evaluated flagship architecture reaching 91.62% accuracy with Grad-CAM validation.' }
      };
      let sel = widgetState.jnMod || 'v3';
      const draw = () => {
        const m = models[sel];
        container.innerHTML = `
          <div class="lab-tabs">${Object.entries(models).map(([k, v]) => `<button type="button" class="lab-tab${k === sel ? ' is-active' : ''}" data-jm="${k}">${esc(v.name.split(' ')[0])}</button>`).join('')}</div>
          <div class="lab-panel">
            <span class="lab-label">Evaluated Architecture · ${esc(m.family)}</span>
            <h3 class="lab-title">${esc(m.name)}</h3>
            <p class="lab-copy">${esc(m.note)}</p>
          </div>`;
        container.querySelectorAll('[data-jm]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.jnMod = b.dataset.jm; draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      container.innerHTML = `
        <div class="lab-svg-box">
          <svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="22" width="110" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--border-strong)" />
            <text x="63" y="48" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Local Texture</text>
            <rect x="8" y="84" width="110" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--border-strong)" />
            <text x="63" y="110" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Global Context</text>
            <line x1="118" y1="44" x2="165" y2="75" stroke="var(--accent)" stroke-width="2" />
            <line x1="118" y1="106" x2="165" y2="75" stroke="var(--accent)" stroke-width="2" />
            <rect x="165" y="48" width="120" height="54" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2" />
            <text x="225" y="72" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">Attention Fusion</text>
            <text x="225" y="88" text-anchor="middle" fill="var(--text-muted)" font-family="JetBrains Mono, monospace" font-size="9.5">XAI-JackNet V3</text>
            <line x1="285" y1="75" x2="318" y2="75" stroke="var(--live)" stroke-width="2" />
            <rect x="318" y="48" width="92" height="54" rx="6" fill="var(--live-soft)" stroke="var(--live)" stroke-width="2" />
            <text x="364" y="72" text-anchor="middle" fill="var(--live)" font-size="12" font-weight="700">91.62%</text>
            <text x="364" y="88" text-anchor="middle" fill="var(--text-muted)" font-family="JetBrains Mono, monospace" font-size="9">5 Classes</text>
          </svg>
        </div>
        <p class="lab-note">Fuses local rind/spine cues with global shape context prior to classification across W12–W910.</p>`;
    } else {
      let cam = widgetState.jnCam !== false;
      const draw = () => {
        const heat = cam
          ? `<ellipse cx="195" cy="95" rx="46" ry="30" fill="var(--danger)" opacity="0.34" /><ellipse cx="195" cy="95" rx="22" ry="15" fill="var(--award)" opacity="0.55" /><text x="250" y="92" fill="var(--text)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">Rind / Spine Focus</text>`
          : '';
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="lab-tab${!cam ? ' is-active' : ''}" data-gc="off">Raw Surface</button>
            <button type="button" class="lab-tab${cam ? ' is-active' : ''}" data-gc="on">Grad-CAM Focus</button>
          </div>
          <div class="lab-svg-box">
            <svg viewBox="0 0 380 185" xmlns="http://www.w3.org/2000/svg">
              <rect width="380" height="185" rx="6" fill="var(--surface-subtle)" />
              <ellipse cx="190" cy="95" rx="66" ry="52" fill="var(--live)" opacity="0.3" stroke="var(--live)" stroke-width="1.5" />
              ${heat}
            </svg>
          </div>
          <p class="lab-note">Interactive Conceptual Model — confirms predictions attend to fruit surface cues rather than orchard background.</p>`;
        container.querySelectorAll('[data-gc]').forEach((b) => b.addEventListener('click', () => {
          cam = widgetState.jnCam = b.dataset.gc === 'on'; draw();
        }));
      };
      draw();
    }
  }

  // ── 7. Fraud Detection ──
  function renderFraudWidget(stage, container) {
    if (stage === 0) {
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Conceptual Banking Stream Skew</span>
          <h3 class="lab-title">Why Raw Accuracy Misleads</h3>
          <div class="imb-strip" style="margin:10px 0;"><div class="imb-legit" style="width:98.5%"></div><div class="imb-fraud" style="width:1.5%"></div></div>
          <div class="lab-bar-meta"><span>Legitimate Transactions (Vast Majority)</span><span>Rare Fraud Events</span></div>
          <p class="lab-copy" style="margin-top:10px;">Predicting "Legitimate" for every row appears highly accurate on raw count while missing 100% of actual fraud. That is why ROC and Precision-Recall metrics guide this pipeline.</p>
        </div>`;
    } else if (stage === 1) {
      let smote = widgetState.frSmote !== false;
      const draw = () => {
        container.innerHTML = `
          <div class="lab-tabs">
            <button type="button" class="lab-tab${!smote ? ' is-active' : ''}" data-sm="off">Raw Distribution</button>
            <button type="button" class="lab-tab${smote ? ' is-active' : ''}" data-sm="on">After SMOTE Training Split</button>
          </div>
          <div class="lab-panel">
            <span class="lab-label">${smote ? 'Balanced Training Fold Only (Validation Untouched)' : 'Unbalanced Raw Training Fold'}</span>
            <div class="lab-bar-list">
              <div class="lab-bar-row"><div class="lab-bar-meta"><span>Legitimate Class</span><span>${smote ? '50% (Original)' : 'Majority'}</span></div><div class="lab-bar-track"><div class="lab-bar-fill" style="width:${smote ? 50 : 97}%"></div></div></div>
              <div class="lab-bar-row"><div class="lab-bar-meta"><span>Fraud Class</span><span>${smote ? '50% (SMOTE-Synthesized)' : 'Rare Minority'}</span></div><div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-danger" style="width:${smote ? 50 : 3}%"></div></div></div>
            </div>
            <p class="lab-copy" style="margin-top:10px;">${smote ? 'Applying SMOTE strictly inside the training fold prevents data leakage while giving the Random Forest clear minority decision boundaries.' : 'Severe minority scarcity forces standard trees to favor the majority class during splits.'}</p>
          </div>`;
        container.querySelectorAll('[data-sm]').forEach((b) => b.addEventListener('click', () => {
          smote = widgetState.frSmote = b.dataset.sm === 'on'; draw();
        }));
      };
      draw();
    } else if (stage === 2) {
      let thr = widgetState.frThr ?? 0.50;
      const calc = (t) => ({
        recall: Math.round(Math.max(22, Math.min(98, 108 - t * 82))),
        precision: Math.round(Math.max(24, Math.min(96, 18 + t * 82))),
        falseAlerts: Math.round(Math.max(4, Math.min(92, (1 - t) * 95)))
      });
      const init = calc(thr);
      container.innerHTML = `
        <div class="lab-panel">
          <span class="lab-label">Decision Threshold Calibration</span>
          <div class="lab-slider-wrap">
            <div class="lab-bar-meta"><span>Threshold Cutoff</span><strong id="frThrVal">${thr.toFixed(2)}</strong></div>
            <input type="range" min="0.10" max="0.90" step="0.05" value="${thr.toFixed(2)}" class="lab-slider" id="frSlider" aria-label="Classification decision threshold">
          </div>
          <div class="lab-bar-list" style="margin-top:14px;">
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>Fraud Recall (Caught)</span><span id="frRecVal">${init.recall}%</span></div><div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-live" id="frRecBar" style="width:${init.recall}%"></div></div></div>
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>Alert Precision</span><span id="frPrecVal">${init.precision}%</span></div><div class="lab-bar-track"><div class="lab-bar-fill" id="frPrecBar" style="width:${init.precision}%"></div></div></div>
            <div class="lab-bar-row"><div class="lab-bar-meta"><span>Relative False-Alert Load</span><span id="frFaVal">${init.falseAlerts}%</span></div><div class="lab-bar-track"><div class="lab-bar-fill lab-bar-fill-award" id="frFaBar" style="width:${init.falseAlerts}%"></div></div></div>
          </div>
        </div>
        <p class="lab-note">Interactive Conceptual Model — demonstrates ROC/PR threshold trade-offs (lower cutoff catches more fraud at higher false-alert cost).</p>`;
      const thrEl = container.querySelector('#frThrVal');
      const recVal = container.querySelector('#frRecVal');
      const recBar = container.querySelector('#frRecBar');
      const precVal = container.querySelector('#frPrecVal');
      const precBar = container.querySelector('#frPrecBar');
      const faVal = container.querySelector('#frFaVal');
      const faBar = container.querySelector('#frFaBar');
      container.querySelector('#frSlider').addEventListener('input', (e) => {
        thr = widgetState.frThr = parseFloat(e.target.value);
        const m = calc(thr);
        thrEl.textContent = thr.toFixed(2);
        recVal.textContent = `${m.recall}%`;
        recBar.style.width = `${m.recall}%`;
        precVal.textContent = `${m.precision}%`;
        precBar.style.width = `${m.precision}%`;
        faVal.textContent = `${m.falseAlerts}%`;
        faBar.style.width = `${m.falseAlerts}%`;
      });
    } else {
      const txs = [
        { id: 't1', name: 'Legitimate Retail Purchase', risk: 'Low', cues: 'Known merchant category, daytime location, typical spend cadence.' },
        { id: 't2', name: 'High-Velocity Cross-Border', risk: 'High', cues: 'Rapid sequential charges across distant regions within minutes.' },
        { id: 't3', name: 'Unusual Late-Night Transfer', risk: 'Elevated', cues: 'Off-hour amount spike deviating from account baseline.' }
      ];
      let sel = widgetState.frTx || 't2';
      const draw = () => {
        const cur = txs.find((t) => t.id === sel);
        container.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${txs.map((t) => `<button type="button" class="tx-row${t.id === sel ? ' is-active' : ''}" data-tx="${t.id}">
              <strong>${esc(t.name)}</strong><span class="badge${t.risk === 'High' ? ' badge-award' : (t.risk === 'Low' ? ' badge-live' : ' badge-accent')}">Risk: ${t.risk}</span>
            </button>`).join('')}
          </div>
          <div class="lab-panel"><span class="lab-label">Flask Batch Triage Signals</span><h3 class="lab-title">${esc(cur.name)}</h3><p class="lab-copy">${esc(cur.cues)}</p></div>
          <p class="lab-note">Conceptual batch screening preview mirroring the Flask CSV upload workflow.</p>`;
        container.querySelectorAll('[data-tx]').forEach((b) => b.addEventListener('click', () => {
          sel = widgetState.frTx = b.dataset.tx; draw();
        }));
      };
      draw();
    }
  }

  const WIDGETS = {
    'magmf-net': renderMagmfWidget,
    'weed-detection-robot': renderWeedWidget,
    'speakeasy-ai': renderSpeakEasyWidget,
    'docuquery-ai': renderDocuQueryWidget,
    'health-mind-ai': renderHealthMindWidget,
    'xai-jacknet': renderJackNetWidget,
    'fraud-detection': renderFraudWidget
  };

  // Init (render synchronously for instant first paint; subsequent switches use skeleton handoff)
  if (switcher) switcher.value = activeSlug;
  updateUrl(activeSlug);
  renderProjectHeader();
  renderStage();
  requestAnimationFrame(() => updateStepperGlider(true));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateStepperGlider(true));
  }
})();
