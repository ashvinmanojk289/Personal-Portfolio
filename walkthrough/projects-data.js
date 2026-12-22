/* ═══════════════════════════════════════════════════════════
   WALKTHROUGH PROJECTS DATA — ALL 7 PROJECTS
   Verified portfolio facts only; conceptual previews clearly labeled.
═══════════════════════════════════════════════════════════ */

window.WALKTHROUGH_ORDER = [
  'magmf-net',
  'weed-detection-robot',
  'speakeasy-ai',
  'docuquery-ai',
  'health-mind-ai',
  'xai-jacknet',
  'fraud-detection'
];

window.WALKTHROUGH_PROJECTS = {
  'magmf-net': {
    slug: 'magmf-net',
    title: 'MAGMF-Net: Multimodal Attention-Guided Modality Fusion Network',
    shortTitle: 'MAGMF-Net (Alzheimer’s AI)',
    domain: 'Multimodal Neuro-AI · Graph Learning',
    date: 'Aug 2025 – May 2026',
    thesis: 'Fuses structural MRI, Diffusion Tensor Imaging, and genomic SNP biomarkers via Graph Neural Networks and attention-guided cross-fusion for early Alzheimer’s disease progression modeling.',
    badges: [
      { label: 'IndiaAI Fellow', tone: 'award' },
      { label: 'ADNI Cohort', tone: 'accent' },
      { label: 'sMRI + DTI + SNP', tone: 'default' }
    ],
    tags: ['PyTorch', 'Graph Neural Nets', 'Graph Transformers', 'Neuroinformatics'],
    links: [],
    stages: [
      {
        num: '01',
        short: 'Cohort Inputs',
        title: 'Multimodal Cohort Inputs',
        desc: 'Alzheimer’s progression exhibits subtle, complementary signals across brain anatomy, white-matter connectivity, and genetic susceptibility. Rather than relying on a single scan, MAGMF-Net ingests three aligned ADNI modalities simultaneously.',
        specs: {
          input: 'ADNI subject triples: sMRI volumetric ROIs, DTI tractography matrices, and SNP genomic vectors',
          mechanism: 'Per-modality preprocessing, quality harmonization, and feature normalization into structured embeddings',
          output: 'Aligned multimodal node and subject tensors ready for graph construction'
        },
        rationale: 'Single-modality imaging often misses early Mild Cognitive Impairment (MCI) conversion; coupling macro-structural atrophy with micro-structural DTI and SNP risk alleles strengthens representation completeness.'
      },
      {
        num: '02',
        short: 'Brain Graph',
        title: 'Brain Connectivity Graph',
        desc: 'Neuroanatomical regions are modeled as graph nodes connected by structural and functional edge weights. Message passing over this topology captures distributed network degradation rather than isolated region statistics.',
        specs: {
          input: 'Harmonized ROI features and inter-region connectivity adjacency matrix',
          mechanism: 'Graph Neural Network message passing + Graph Transformer self-attention over regional topology',
          output: 'Topology-aware brain connectivity graph embeddings per subject'
        },
        rationale: 'Alzheimer’s is widely understood as a network disconnection syndrome; graph operators naturally preserve non-Euclidean anatomical relationships that flattened tabular vectors discard.'
      },
      {
        num: '03',
        short: 'Cross-Fusion',
        title: 'Attention-Guided Cross-Fusion',
        desc: 'Each diagnostic stage relies differently on anatomical, white-matter, and genomic cues. Attention-guided cross-fusion computes learned modality weights per cohort profile so complementary evidence reinforces rather than drowns out weaker signals.',
        specs: {
          input: 'Modality-specific embeddings from sMRI, DTI, and SNP branches',
          mechanism: 'Learned cross-modal attention gating assigning normalized contribution weights',
          output: 'Unified fused subject representation with inspectable modality weights'
        },
        rationale: 'Naive concatenation treats noisy and informative modalities equally; adaptive attention surfaces which biological cues matter most for each progression stage.'
      },
      {
        num: '04',
        short: 'Classification',
        title: 'Progression Classification & Interpretability',
        desc: 'The fused embedding is classified across three clinical stages — Cognitively Normal (CN), Mild Cognitive Impairment (MCI), and Alzheimer’s Disease (AD) — paired with modality attribution summaries to support neuroinformatics research review.',
        specs: {
          input: 'Fused multimodal representation + normalized attention weights',
          mechanism: 'Multi-class classification head with post-hoc modality attribution inspection',
          output: 'Predicted stage (CN / MCI / AD) with interpretable biological cue profile'
        },
        rationale: 'Supported by the IndiaAI Fellowship (Government of India, 2025), interpretability is built into the fusion stage so researchers can audit biological plausibility rather than trusting opaque logits.'
      }
    ]
  },

  'weed-detection-robot': {
    slug: 'weed-detection-robot',
    title: 'Weed Detection Robot: Edge AI & Precision Actuation',
    shortTitle: 'Weed Detection Robot',
    domain: 'Autonomous Robotics · Edge Vision',
    date: 'Apr 2025',
    thesis: 'Autonomous agricultural robotics framework deploying attention-guided vision transformers on Jetson edge hardware to trigger precision herbicide spraying with 68.4% broadcast reduction.',
    badges: [
      { label: "IEEE ACCESS '25 Conf.", tone: 'accent' },
      { label: '34 FPS @ 15W', tone: 'default' },
      { label: '94.7% Acc', tone: 'live' },
      { label: '-68.4% Chemicals', tone: 'default' }
    ],
    tags: ['Swin Transformer', 'ROS', 'PyTorch', 'Edge AI'],
    links: [
      { label: 'IEEE Paper ↗', href: 'https://doi.org/10.1109/ACCESS65134.2025.11135583', accent: true },
      { label: 'GitHub ↗', href: 'https://github.com/ashvinmanojk289/Weed-Detection-Robot', accent: false }
    ],
    stages: [
      {
        num: '01',
        short: 'Field Vision',
        title: 'Field Vision Acquisition',
        desc: 'A downward-facing camera mounted on the autonomous chassis captures continuous crop-row frames under varying canopy density, soil texture, and outdoor shadows.',
        specs: {
          input: 'Onboard RGB/field video stream synchronized with wheel odometry',
          mechanism: 'ROS image transport, frame resizing, and illumination normalization',
          output: 'Timestamped frames published to the vision inference node'
        },
        rationale: 'Agricultural rows change rapidly under sunlight and motion blur; decoupled ROS ingestion ensures steady frame timing without stalling downstream actuation.'
      },
      {
        num: '02',
        short: 'Detection',
        title: 'Hybrid Transformer Detection',
        desc: 'A hybrid Swin Transformer vision model separates target weeds from crops across overlapping leaves, achieving 94.7% classification accuracy while preserving real-time throughput.',
        specs: {
          input: 'Preprocessed field frame tiles',
          mechanism: 'Hybrid attention-guided Swin Transformer backbone trained in PyTorch',
          output: 'Crop vs. weed bounding boxes with class labels and pixel centroids'
        },
        rationale: 'Windowed self-attention captures long-range spatial context (row spacing and leaf shape) that small local convolutional kernels miss in dense foliage.'
      },
      {
        num: '03',
        short: 'ROS & Edge',
        title: 'ROS & Jetson Edge Pipeline',
        desc: 'Inference runs directly onboard Jetson edge hardware inside a 15W power envelope at 34 FPS. Bounding-box centroids map into physical nozzle coordinates over ROS topics.',
        specs: {
          input: 'Detected weed coordinates + chassis velocity estimates',
          mechanism: 'Modular ROS nodes (camera, inference, spatial mapper, sprayer controller)',
          output: 'Timed solenoid trigger commands aligned to physical sprayer offset'
        },
        rationale: 'Zero cloud dependency eliminates cellular latency in rural fields, while the 15W edge budget preserves battery endurance for sustained field runs.'
      },
      {
        num: '04',
        short: 'Actuation Impact',
        title: 'Precision Spraying Impact',
        desc: 'By actuating herbicide valves strictly over detected weeds instead of spraying the entire row uniformly, the system cuts chemical broadcast volume by 68.4%.',
        specs: {
          input: 'Verified weed locations from the spatial mapper node',
          mechanism: 'Targeted valve timing vs. uniform broadcast baseline',
          output: '68.4% reduction in chemical herbicide usage across field trials'
        },
        rationale: 'Published at the 2025 4th IEEE ACCESS Conference (pp. 1–7), targeted actuation aligns sustainability, reduced chemical runoff, and lower operating cost.'
      }
    ]
  },

  'speakeasy-ai': {
    slug: 'speakeasy-ai',
    title: 'Multilingual News Audio Translator (SpeakEasy AI)',
    shortTitle: 'SpeakEasy AI (Audio Translator)',
    domain: 'Speech AI · Neural Translation',
    date: 'Jan – Apr 2025',
    thesis: 'End-to-end speech translation pipeline transcribing spoken news broadcasts with Wav2Vec 2.0, translating via mBART + RL, and synthesizing natural multilingual speech with FastSpeech 2.',
    badges: [
      { label: 'Interactive Guide', tone: 'live' },
      { label: 'Wav2Vec 2.0 ASR', tone: 'default' },
      { label: 'mBART + RL', tone: 'default' },
      { label: 'FastSpeech 2 TTS', tone: 'default' }
    ],
    tags: ['Wav2Vec 2.0', 'mBART', 'FastSpeech 2', 'Flask UI'],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/ashvinmanojk289/FLASK_UI_FOR_MULTILINGUAL_NEWS_AUDIO_TRANSLATOR', accent: false }
    ],
    stages: [
      {
        num: '01',
        short: 'Audio Input',
        title: 'Spoken News Broadcast Input',
        desc: 'The pipeline accepts recorded broadcast audio (.mp3/.wav) or live spoken input, preparing clean audio waveforms segmented for automatic speech recognition.',
        specs: {
          input: 'English spoken news audio broadcast clip or live microphone stream',
          mechanism: 'Resampling, mono conversion, and silence-aware frame windowing',
          output: 'Normalized acoustic waveform frames ready for Wav2Vec 2.0 encoding'
        },
        rationale: 'Broadcast speech contains rapid phrasing and intro chimes; normalizing amplitude and segmentation improves downstream ASR word accuracy.'
      },
      {
        num: '02',
        short: 'Wav2Vec 2.0',
        title: 'Wav2Vec 2.0 Speech Recognition (ASR)',
        desc: 'Wav2Vec 2.0 maps raw audio frames into contextualized acoustic embeddings and decodes spoken English news into clean, punctuated transcript text.',
        specs: {
          input: 'Normalized waveform frames',
          mechanism: 'Self-supervised acoustic encoder + CTC/sequence decoding',
          output: 'Punctuated English broadcast transcript string'
        },
        rationale: 'Self-supervised pretraining handles diverse speaker accents and broadcast cadence far better than brittle hand-crafted acoustic features.'
      },
      {
        num: '03',
        short: 'mBART + RL',
        title: 'mBART + RL Neural Translation',
        desc: 'The English transcript is translated across Indic and global target languages using mBART sequence-to-sequence models refined with reinforcement learning signals for fluency.',
        specs: {
          input: 'English source transcript + target language token',
          mechanism: 'Multilingual denoising autoencoder (mBART) with RL-guided tuning',
          output: 'Native-script UTF-8 translated broadcast text'
        },
        rationale: 'Cross-lingual news translation preserves formal register and named entities better when guided by multilingual pretraining and fluency rewards.'
      },
      {
        num: '04',
        short: 'FastSpeech 2',
        title: 'FastSpeech 2 Voice Synthesis (TTS)',
        desc: 'FastSpeech 2 converts translated text tokens into mel-spectrograms with predicted pitch, duration, and energy contours before vocoder playback. Try the offline browser speech preview below.',
        specs: {
          input: 'Translated target-language text sequence',
          mechanism: 'Non-autoregressive FastSpeech 2 variance adaptor + waveform vocoder',
          output: 'Playable synthesized news broadcast audio stream'
        },
        rationale: 'Non-autoregressive synthesis achieves fast, stable prosody without the attention-skipping artifacts common in older autoregressive TTS models.'
      }
    ]
  },

  'docuquery-ai': {
    slug: 'docuquery-ai',
    title: 'PDF Query Application (DocuQuery AI Studio)',
    shortTitle: 'DocuQuery AI Studio (RAG)',
    domain: 'NLP Systems · Document Intelligence',
    date: 'Jan – Aug 2024',
    thesis: 'Document intelligence studio extracting PDF text streams, indexing overlapping chunks in an in-memory vector store, and returning citation-grounded answers with verifiable chunk pointers.',
    badges: [
      { label: 'Interactive Guide', tone: 'live' },
      { label: 'In-Memory Vector RAG', tone: 'accent' },
      { label: 'LangChain RAG', tone: 'default' },
      { label: 'Citation-Grounded', tone: 'default' }
    ],
    tags: ['LangChain', 'In-Memory Vector RAG', 'LLM', 'PDF.js'],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/ashvinmanojk289/PDF-Query-Application', accent: false }
    ],
    stages: [
      {
        num: '01',
        short: 'Extraction',
        title: 'Document Binary Extraction',
        desc: 'PDF binary streams are parsed client-side page by page using PDF.js, preserving page attribution alongside cleaned text so every downstream excerpt traces back to its exact origin.',
        specs: {
          input: 'PDF binary stream (e.g., Edge_AI_Robotics_Technical_Report.pdf)',
          mechanism: 'PDF.js text-layer extraction + whitespace normalization per page',
          output: 'Structured page array with word counts and raw text preview'
        },
        rationale: 'Preserving page numbers at ingestion time makes downstream verification effortless and eliminates ungrounded guesses about where a claim originated.'
      },
      {
        num: '02',
        short: 'Chunking',
        title: 'Recursive Overlapping Chunking',
        desc: 'Long pages are split into 400-character chunks with an 80-character sliding overlap window so sentences and key facts crossing a boundary remain intact inside adjacent chunks.',
        specs: {
          input: 'Normalized per-page document text',
          mechanism: 'Sentence-aware recursive splitting (400-char target, 80-char overlap)',
          output: 'Indexed chunk records tagged with ID, page number, and char count'
        },
        rationale: 'Hard non-overlapping splits frequently sever quantitative metrics from their subjects; overlapping windows safeguard semantic continuity during retrieval.'
      },
      {
        num: '03',
        short: 'Retrieval',
        title: 'Vector Similarity Retrieval',
        desc: 'This interactive lab runs genuine client-side TF-IDF vectorization and cosine similarity ranking over the report chunks below — click any query to inspect the exact top-3 retrieved passages and similarity scores.',
        specs: {
          input: 'User natural-language query + TF-IDF chunk vector index',
          mechanism: 'Stop-word filtering, TF-IDF weighting, and cosine similarity scoring',
          output: 'Top-3 ranked chunks with normalized relevance scores'
        },
        rationale: 'Lexical-vector retrieval executes instantly in-memory with zero external API calls, making evidence ranking fully transparent and auditable.'
      },
      {
        num: '04',
        short: 'Citations',
        title: 'Citation-Grounded Synthesis',
        desc: 'Answers are assembled strictly from top-k retrieved chunks and annotated with interactive [Chunk #] pills. Clicking any citation highlights the exact source excerpt beside the answer.',
        specs: {
          input: 'Top-3 retrieved chunks + original query intent',
          mechanism: 'Grounded synthesis with inline page/chunk citation binding',
          output: 'Verifiable answer linked directly to highlighted source passages'
        },
        rationale: 'In academic and technical domains, verifiable citations turn AI assistants from opaque answer generators into trustworthy research instruments.'
      }
    ]
  },

  'health-mind-ai': {
    slug: 'health-mind-ai',
    title: 'Health-Mind-AI: Full-Stack Healthcare Ecosystem',
    shortTitle: 'Health-Mind-AI',
    domain: 'Medical AI · Clinical Engineering',
    date: 'Oct 2025 – Present',
    thesis: 'Full-stack medical intelligence ecosystem assisting clinicians with multi-specialty diagnostic screening (X-ray, dermatology, dental, retinal) paired with transparent visual heatmaps and clinical RAG.',
    badges: [
      { label: 'Multi-Modal XAI', tone: 'accent' },
      { label: 'Clinical Suite', tone: 'default' },
      { label: 'Web + Electron', tone: 'default' }
    ],
    tags: ['Next.js', 'FastAPI', 'Electron', 'Vector RAG'],
    links: [],
    stages: [
      {
        num: '01',
        short: 'Clinical Intake',
        title: 'Multi-Specialty Clinical Intake',
        desc: 'Clinicians select the relevant diagnostic specialty — Chest X-Ray, Dermatology, Dental, or Retinal — triggering modality-specific preprocessing and intake validation.',
        specs: {
          input: 'Specialty medical image + structured patient metadata context',
          mechanism: 'Specialty-routed intake forms with format and resolution checks',
          output: 'Standardized clinical case bundle dispatched to FastAPI backend'
        },
        rationale: 'Clinical imaging differs widely across specialties; routing inputs early keeps preprocessing pipelines modular and prevents cross-modality mismatches.'
      },
      {
        num: '02',
        short: 'XAI Screening',
        title: 'Explainable Diagnostic Screening',
        desc: 'Diagnostic screening models produce candidate findings accompanied by spatial saliency heatmaps so clinicians can visually verify which anatomical regions influenced the output.',
        specs: {
          input: 'Normalized specialty medical scan',
          mechanism: 'Deep vision screening + Grad-CAM visual heatmap generation',
          output: 'Screening summary layered with toggleable anatomical saliency map'
        },
        rationale: 'Black-box probabilities are unacceptable in clinical decision support; overlaying attention regions keeps the physician firmly in the verification loop.'
      },
      {
        num: '03',
        short: 'Clinical RAG',
        title: 'Clinical RAG Grounding',
        desc: 'FastAPI services query a local Vector RAG store (ChromaDB / Supabase vector extensions) to attach structured clinical reference notes and longitudinal history beside each screening result.',
        specs: {
          input: 'Screening findings + clinician follow-up question',
          mechanism: 'FastAPI retrieval endpoint over curated medical knowledge chunks',
          output: 'Grounded explanation with verifiable reference snippets'
        },
        rationale: 'Separating factual reference retrieval from language generation reduces unsupported phrasing and improves traceability during clinical review.'
      },
      {
        num: '04',
        short: 'Architecture',
        title: 'Cross-Platform Ecosystem Architecture',
        desc: 'Built for both browser and native desktop deployment using Next.js and Electron, backed by asynchronous FastAPI inference services and Supabase PostgreSQL with Row Level Security.',
        specs: {
          input: 'Web (Next.js) and Desktop (Electron) client sessions',
          mechanism: 'FastAPI microservices ↔ Supabase PostgreSQL (RLS) + Vector RAG',
          output: 'Unified clinician workspace and patient dashboard (tracking & companion)'
        },
        rationale: 'Packaging one React/Next.js codebase for both web and Electron desktop accelerates maintenance while supporting offline-friendly clinic workstations.'
      }
    ]
  },

  'xai-jacknet': {
    slug: 'xai-jacknet',
    title: 'XAI-JackNet: Agricultural Vision',
    shortTitle: 'XAI-JackNet (Agri Vision)',
    domain: 'Explainable Vision · Agriculture',
    date: 'Jan 2026 – Present',
    thesis: 'Non-destructive jackfruit maturity classification evaluating ResNet50, EfficientNetV2-S, Swin Transformer, and ConvNeXt across 15,000 images with Grad-CAM interpretability (91.62% accuracy).',
    badges: [
      { label: '91.62% Acc', tone: 'live' },
      { label: '15,000 Images', tone: 'accent' },
      { label: '5 Classes · Grad-CAM', tone: 'default' }
    ],
    tags: ['PyTorch', 'Swin Transformer', 'Grad-CAM'],
    links: [],
    stages: [
      {
        num: '01',
        short: 'Taxonomy',
        title: 'Five-Class Maturity Taxonomy',
        desc: 'Manual harvest assessment relies on tapping sound and visual spine checks. XAI-JackNet curates 15,000 images spanning five fine-grained maturity stages: W12, W34, W56, W78, and W910.',
        specs: {
          input: '15,000 labeled field jackfruit images across 5 growth intervals',
          mechanism: 'Stratified dataset splitting, augmentation, and class balancing',
          output: 'Fine-grained visual benchmark spanning early to peak harvest stages'
        },
        rationale: 'Adjacent maturity weeks exhibit subtle rind-texture differences; explicit 5-stage labeling enables supply-chain sorting beyond simplistic ripe/unripe splits.'
      },
      {
        num: '02',
        short: 'Backbones',
        title: 'Backbone Evaluation Suite',
        desc: 'Four canonical vision families — ResNet50, EfficientNetV2-S, Swin Transformer, and ConvNeXt — were systematically compared against the proposed XAI-JackNet V3 architecture.',
        specs: {
          input: 'Standardized image benchmark with identical training folds',
          mechanism: 'Comparative evaluation of CNN, compound-scaled, and transformer backbones',
          output: 'Architectural trade-off profile leading to XAI-JackNet V3 (91.62% Acc)'
        },
        rationale: 'Benchmarking diverse inductive biases reveals whether local spine micro-texture (CNNs) or global fruit contour (transformers) drives classification gains.'
      },
      {
        num: '03',
        short: 'Feature Fusion',
        title: 'Attention & Multi-Scale Feature Fusion',
        desc: 'XAI-JackNet V3 fuses complementary local texture maps and global contextual features via attention gating before the final maturity classifier head.',
        specs: {
          input: 'Multi-scale local texture + global spatial representations',
          mechanism: 'Attention-weighted feature fusion prior to 5-class head',
          output: '91.62% test accuracy with calibrated inter-stage discrimination'
        },
        rationale: 'Combining micro-level spine sharpness with macro-level color/shape cues reduces confusion between neighboring maturity classes (e.g., W56 vs. W78).'
      },
      {
        num: '04',
        short: 'Grad-CAM',
        title: 'Grad-CAM Visual Validation',
        desc: 'Gradient-weighted Class Activation Maps verify that predictions rely on legitimate rind and spine geometry rather than soil, hands, or orchard background artifacts.',
        specs: {
          input: 'Predicted maturity class + final feature-map gradients',
          mechanism: 'Grad-CAM spatial activation overlay onto source fruit image',
          output: 'Human-auditable saliency heatmap confirming biological focus'
        },
        rationale: 'Explainability is essential before deploying vision models into post-harvest sorting lines so agronomists can trust and debug borderline classifications.'
      }
    ]
  },

  'fraud-detection': {
    slug: 'fraud-detection',
    title: 'Fraudulent Transaction Detection',
    shortTitle: 'Fraud Detection Pipeline',
    domain: 'Financial Machine Learning',
    date: 'Mar 2026',
    thesis: 'End-to-end anomaly detection pipeline combating severe class imbalance in banking transaction streams via SMOTE resampling, Random Forest ensembles, calibrated ROC/PR thresholds, and a Flask UI.',
    badges: [
      { label: 'Random Forest', tone: 'accent' },
      { label: 'SMOTE Imbalance', tone: 'default' },
      { label: 'Flask UI', tone: 'default' }
    ],
    tags: ['Random Forest', 'Scikit-Learn', 'Flask'],
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/ashvinmanojk289/Fraudulent-Transaction-Detection', accent: false }
    ],
    stages: [
      {
        num: '01',
        short: 'Imbalance',
        title: 'Severe Class Imbalance',
        desc: 'In real banking transaction streams, legitimate payments vastly outnumber fraudulent events. A naive classifier predicting "Always Legitimate" can look accurate on paper while catching zero fraud.',
        specs: {
          input: 'Skewed tabular transaction streams with rare positive fraud labels',
          mechanism: 'Exploratory imbalance profiling + ROC / Precision-Recall selection',
          output: 'Baseline imbalance diagnosis motivating resampling and PR metrics'
        },
        rationale: 'Raw accuracy collapses under extreme skew; evaluating Precision, Recall, and ROC/PR curves directly measures fraud capture against false customer declines.'
      },
      {
        num: '02',
        short: 'SMOTE',
        title: 'SMOTE Resampling Pipeline',
        desc: 'Synthetic Minority Over-sampling (SMOTE) interpolates new minority fraud examples strictly inside the training fold while keeping the validation/test split untouched and realistic.',
        specs: {
          input: 'Training split feature vectors (post train/test separation)',
          mechanism: 'k-NN minority interpolation (SMOTE) inside training pipeline only',
          output: 'Balanced training distribution preventing majority-class bias'
        },
        rationale: 'Applying SMOTE strictly after splitting prevents data leakage — ensuring reported evaluation scores reflect genuine unseen transaction distributions.'
      },
      {
        num: '03',
        short: 'Calibration',
        title: 'Random Forest & Threshold Calibration',
        desc: 'A Scikit-Learn Random Forest ensemble outputs calibrated fraud probabilities. Adjusting the decision threshold dynamically trades Recall (fraud caught) against Precision (fewer false alerts).',
        specs: {
          input: 'SMOTE-balanced training features + unseen validation transactions',
          mechanism: 'Random Forest probability ensemble + tunable classification threshold',
          output: 'Balanced operating point on Precision-Recall / ROC curve'
        },
        rationale: 'The default 0.50 cutoff is rarely optimal for asymmetric financial risk; exposing threshold calibration aligns model alerts with analyst capacity.'
      },
      {
        num: '04',
        short: 'Flask UI',
        title: 'Flask Batch Screening UI',
        desc: 'A lightweight Flask web application lets reviewers upload CSV batches, inspect predicted risk scores per transaction, and triage flagged records cleanly.',
        specs: {
          input: 'Uploaded CSV transaction batch file',
          mechanism: 'Flask inference route loading serialized Scikit-Learn pipeline',
          output: 'Row-level risk scores, alert flags, and summary metrics'
        },
        rationale: 'Wrapping the ML pipeline in an accessible Flask UI bridges statistical modeling and practical fraud-analyst review workflows.'
      }
    ]
  }
};
