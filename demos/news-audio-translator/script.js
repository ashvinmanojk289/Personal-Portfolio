
    (function () {
      'use strict';

window.TARGET_FPS = 60;

      // ─── LANGUAGE METADATA (NMT TARGETS) ───────────────
      const LANG_META = {
        'ml': { name: "Malayalam (ml-IN)", bcp47: "ml-IN", badge: "Malayalam NMT" },
        'hi': { name: "Hindi (hi-IN)", bcp47: "hi-IN", badge: "Hindi NMT" },
        'ta': { name: "Tamil (ta-IN)", bcp47: "ta-IN", badge: "Tamil NMT" },
        'te': { name: "Telugu (te-IN)", bcp47: "te-IN", badge: "Telugu NMT" },
        'fr': { name: "French (fr-FR)", bcp47: "fr-FR", badge: "French NMT" },
        'es': { name: "Spanish (es-ES)", bcp47: "es-ES", badge: "Spanish NMT" },
        'de': { name: "German (de-DE)", bcp47: "de-DE", badge: "German NMT" },
        'ar': { name: "Arabic (ar-SA)", bcp47: "ar-SA", badge: "Arabic NMT" },
        'it': { name: "Italian (it-IT)", bcp47: "it-IT", badge: "Italian NMT" },
        'ja': { name: "Japanese (ja-JP)", bcp47: "ja-JP", badge: "Japanese NMT" },
        'ko': { name: "Korean (ko-KR)", bcp47: "ko-KR", badge: "Korean NMT" }
      };

      
      // ─── SAMPLE NEWS BROADCAST PRESETS ──────────────────
      const PRESET_NEWS = {
        'ai': "Global researchers have unveiled a revolutionary multi-agent artificial intelligence framework that significantly reduces computational latency across distributed neural networks.",
        'space': "The international lunar gateway mission confirmed a major engineering milestone today with autonomous orbital docking protocols successfully verified.",
        'energy': "Next-generation solid-state battery technology achieved record energy density in preliminary laboratory testing, accelerating zero-emission transport."
      };

      // ─── STATE (REAL-TIME USER INPUT) ───────────────────
      let currentMode = 'text'; // 'text' (default) | 'upload'
      let selectedFile = null;
      let currentAudioObjectUrl = null;
      let isRecording = false;
      let mediaRecorder = null;
      let speechRecognizerInstance = null;
      let audioPlaybackActive = false;
      let audioPlayerPaused = false;
      let speechUtterance = null;
      let playbackTimer = null;
      let elapsedAudioSec = 0;
      let currentOutputText = '';
      let currentTargetLang = 'ml';
      let cancelPipelineRequested = false;

      // ─── DOM ELEMENTS ───────────────────────────────────
      const tabUploadBtn = document.getElementById('tabUploadBtn');
      const tabTextBtn = document.getElementById('tabTextBtn');
      const panelUpload = document.getElementById('panelUpload');
      const panelText = document.getElementById('panelText');

      const dropzoneBox = document.getElementById('dropzoneBox');
      const audioFileInput = document.getElementById('audioFileInput');
      const fileSelectedBadge = document.getElementById('fileSelectedBadge');
      const fileNameLabel = document.getElementById('fileNameLabel');
      const clearFileBtn = document.getElementById('clearFileBtn');

      const micRecordBtn = document.getElementById('micRecordBtn');
      const micBtnText = document.getElementById('micBtnText');
      const btnClearText = document.getElementById('btnClearText');
      const micStatusText = document.getElementById('micStatusText');

      const newsTextInput = document.getElementById('newsTextInput');
      const charCountLabel = document.getElementById('charCountLabel');
      const targetLangSelect = document.getElementById('targetLangSelect');

      const btnTranslate = document.getElementById('btnTranslate');
      const btnResetInput = document.getElementById('btnResetInput');

      const inputSection = document.getElementById('inputSection');
      const loaderSection = document.getElementById('loaderSection');
      const resultsSection = document.getElementById('resultsSection');
      const btnCancelProcessing = document.getElementById('btnCancelProcessing');

      const pipelineStatusText = document.getElementById('pipelineStatusText');
      const pipelineDetailText = document.getElementById('pipelineDetailText');
      const progressBarFill = document.getElementById('progressBarFill');
      const step1Card = document.getElementById('step1Card');
      const step2Card = document.getElementById('step2Card');
      const step3Card = document.getElementById('step3Card');

      const originalTranscriptText = document.getElementById('originalTranscriptText');
      const translatedNewsText = document.getElementById('translatedNewsText');
      const targetLangBadge = document.getElementById('targetLangBadge');

      const audioPlayToggleBtn = document.getElementById('audioPlayToggleBtn');
      const audioStopBtn = document.getElementById('audioStopBtn');
      const playIcon = document.getElementById('playIcon');
      const waveVisualizer = document.getElementById('waveVisualizer');
      const audioTimeLabel = document.getElementById('audioTimeLabel');

      const btnReplayAudio = document.getElementById('btnReplayAudio');
      const btnCopyTranslation = document.getElementById('btnCopyTranslation');
      const copyOriginalBtn = document.getElementById('copyOriginalBtn');
      const copyTranslatedBtn = document.getElementById('copyTranslatedBtn');
      const toastMsg = document.getElementById('toastMsg');
      const toastText = document.getElementById('toastText');

      // ─── TAB SWITCHING (LIVE TEXT/VOICE vs FILE UPLOAD) ─
      tabTextBtn.addEventListener('click', () => {
        currentMode = 'text';
        tabTextBtn.classList.add('active');
        tabTextBtn.setAttribute('aria-selected', 'true');
        tabUploadBtn.classList.remove('active');
        tabUploadBtn.setAttribute('aria-selected', 'false');
        panelText.classList.remove('hidden');
        panelUpload.classList.add('hidden');
        newsTextInput.focus();
      });

      tabUploadBtn.addEventListener('click', () => {
        currentMode = 'upload';
        tabUploadBtn.classList.add('active');
        tabUploadBtn.setAttribute('aria-selected', 'true');
        tabTextBtn.classList.remove('active');
        tabTextBtn.setAttribute('aria-selected', 'false');
        panelUpload.classList.remove('hidden');
        panelText.classList.add('hidden');
      });

      function clearCurrentInput() {
        if (isRecording) stopRecording();
        newsTextInput.value = '';
        updateCharCount();
        selectedFile = null;
        if (audioFileInput) audioFileInput.value = '';
        if (fileSelectedBadge) fileSelectedBadge.classList.remove('active');
        if (fileNameLabel) fileNameLabel.textContent = '';
        if (currentAudioObjectUrl) {
          URL.revokeObjectURL(currentAudioObjectUrl);
          currentAudioObjectUrl = null;
        }
        const previewWrap = document.getElementById('uploadPreviewWrap');
        const previewAudio = document.getElementById('uploadedAudioPreview');
        if (previewAudio) {
          previewAudio.pause();
          previewAudio.src = '';
        }
        if (previewWrap) {
          previewWrap.style.display = 'none';
        }
        if (micStatusText) {
          micStatusText.textContent = "Ready for real-time typing or voice input";
          micStatusText.style.color = "var(--text-subtle)";
        }
        newsTextInput.focus();
        showToast("Input cleared");
      }

      if (btnClearText) {
        btnClearText.addEventListener('click', clearCurrentInput);
      }

      // ─── FILE UPLOADER & DRAG-AND-DROP ──────────────────
      dropzoneBox.addEventListener('click', (e) => {
        if (e.target.closest('#clearFileBtn, #btnLoadDemoAudio, .sample-audio-row, #uploadPreviewWrap, #uploadedAudioPreview')) return;
        audioFileInput.click();
      });

      dropzoneBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzoneBox.classList.add('drag-over');
      });

      dropzoneBox.addEventListener('dragleave', () => {
        dropzoneBox.classList.remove('drag-over');
      });

      dropzoneBox.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzoneBox.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFileSelect(e.dataTransfer.files[0]);
        }
      });

      audioFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          handleFileSelect(e.target.files[0]);
        }
      });

      function handleFileSelect(file) {
        if (currentAudioObjectUrl) {
          URL.revokeObjectURL(currentAudioObjectUrl);
          currentAudioObjectUrl = null;
        }
        selectedFile = file;
        fileNameLabel.textContent = file.name + ' (' + (file.size / 1024).toFixed(1) + ' KB)';
        fileSelectedBadge.classList.add('active');

        const previewWrap = document.getElementById('uploadPreviewWrap');
        const previewAudio = document.getElementById('uploadedAudioPreview');
        const durationLabel = document.getElementById('uploadDurationLabel');
        if (previewWrap && previewAudio) {
          currentAudioObjectUrl = URL.createObjectURL(file);
          previewAudio.src = currentAudioObjectUrl;
          previewAudio.onloadedmetadata = () => {
            if (durationLabel && !isNaN(previewAudio.duration)) {
              durationLabel.textContent = 'Duration: ' + formatTimeStr(previewAudio.duration);
            }
          };
          previewWrap.style.display = 'block';
        }
        if (micStatusText) {
          micStatusText.textContent = `Audio broadcast "${file.name}" loaded for preview. In this client-side demo, enter or verify the English transcript text below to translate.`;
          micStatusText.style.color = "var(--primary)";
        }
        showToast('Uploaded: ' + file.name + ' — preview audio ready!');
      }

      clearFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedFile = null;
        audioFileInput.value = '';
        fileSelectedBadge.classList.remove('active');
        if (currentAudioObjectUrl) {
          URL.revokeObjectURL(currentAudioObjectUrl);
          currentAudioObjectUrl = null;
        }
        const previewWrap = document.getElementById('uploadPreviewWrap');
        const previewAudio = document.getElementById('uploadedAudioPreview');
        if (previewAudio) {
          previewAudio.pause();
          previewAudio.src = '';
        }
        if (previewWrap) {
          previewWrap.style.display = 'none';
        }
        showToast('File removed');
      });

      // ─── MIC RECORDING & SPEECH RECOGNITION ─────────────
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          speechRecognizerInstance = new SpeechRecognition();
          speechRecognizerInstance.lang = 'en-US';
          speechRecognizerInstance.continuous = false;
          speechRecognizerInstance.interimResults = true;

          speechRecognizerInstance.onresult = (e) => {
            let liveTranscript = '';
            for (let i = 0; i < e.results.length; i++) {
              liveTranscript += e.results[i][0].transcript;
            }
            if (liveTranscript.trim()) {
              newsTextInput.value = liveTranscript;
              updateCharCount();
            }
          };

          speechRecognizerInstance.onerror = (e) => {
            console.warn('Speech recognition error:', e);
            if (isRecording) stopRecording();
          };

          speechRecognizerInstance.onend = () => {
            if (isRecording) stopRecording();
          };
        } catch (err) {
          console.warn('Failed to initialize SpeechRecognition:', err);
        }
      }

      micRecordBtn.addEventListener('click', async () => {
        if (isRecording) {
          stopRecording();
          return;
        }

        // Priority 1: Web Speech Recognition API
        if (speechRecognizerInstance) {
          try {
            speechRecognizerInstance.start();
            isRecording = true;
            micRecordBtn.classList.add('recording');
            micBtnText.textContent = "⏹ Stop Recording";
            showToast("🎙 Listening via Speech Recognition... Speak your news broadcast!");
            return;
          } catch (err) {
            console.warn('SpeechRecognition start failed, falling back to MediaStream:', err);
          }
        }

        // Priority 2: MediaRecorder capture
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            mediaRecorder.start();
            isRecording = true;
            micRecordBtn.classList.add('recording');
            micBtnText.textContent = "⏹ Stop Recording";
            showToast("Recording live mic audio... speak clearly!");

            setTimeout(() => {
              if (isRecording) stopRecording();
            }, 5000);
          } catch (err) {
            handleMicUnavailable(err);
          }
        } else {
          handleMicUnavailable(new Error("MediaDevices unsupported"));
        }
      });

      function handleMicUnavailable(err) {
        isRecording = false;
        micRecordBtn.classList.remove('recording');
        micBtnText.textContent = "🎙 Speak Live Mic";
        if (micStatusText) {
          micStatusText.textContent = "Microphone unavailable or permission denied. You can type news text or choose a preset.";
          micStatusText.style.color = "var(--text-subtle)";
        }
        showToast("⚠️ Microphone access denied or unsupported in this browser environment.");
      }

      function stopRecording() {
        if (speechRecognizerInstance && isRecording) {
          try { speechRecognizerInstance.stop(); } catch (err) { }
        }
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop();
        }
        isRecording = false;
        micRecordBtn.classList.remove('recording');
        micBtnText.textContent = "🎙 Speak Live Mic";
        if (micStatusText) {
          if (newsTextInput.value.trim()) {
            micStatusText.textContent = "Speech transcribed into English text via Web Speech API ✓";
            micStatusText.style.color = "var(--status-emerald)";
          } else {
            micStatusText.textContent = "Ready for real-time typing or voice input";
            micStatusText.style.color = "var(--text-subtle)";
          }
        }
        showToast("Audio captured & ready for translation!");
      }

      // ─── TEXT COUNTER ───────────────────────────────────
      newsTextInput.addEventListener('input', updateCharCount);

      // Sample preset selection listeners
      const presetBtns = document.querySelectorAll('.btn-sample-preset');
      presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          presetBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.getAttribute('data-preset');
          if (PRESET_NEWS[key]) {
            newsTextInput.value = PRESET_NEWS[key];
            updateCharCount();
            if (micStatusText) {
              micStatusText.textContent = "Loaded preset: " + btn.textContent.trim() + " ✓";
              micStatusText.style.color = "var(--primary)";
            }
            showToast("Loaded: " + btn.textContent.trim());
          }
        });
      });

      // Default prefill with AI Frontier preset so the demo is ready to run immediately
      if (newsTextInput && !newsTextInput.value.trim()) {
        newsTextInput.value = PRESET_NEWS['ai'];
        updateCharCount();
      }

      // Demo audio loader for Upload Tab
      const btnLoadDemoAudio = document.getElementById('btnLoadDemoAudio');
      if (btnLoadDemoAudio) {
        btnLoadDemoAudio.addEventListener('click', (e) => {
          e.stopPropagation();
          unlockAudioContext();
          selectedFile = { name: "breaking_news_broadcast.wav", size: 524288 };
          if (fileNameLabel) fileNameLabel.textContent = selectedFile.name;
          if (fileSelectedBadge) fileSelectedBadge.classList.add('active');
          
          // Set real broadcast audio preview stream with client-side fallback
          const sampleEnText = PRESET_NEWS['ai'];
          const sampleAudioUrl = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=en&q=${encodeURIComponent(sampleEnText.slice(0, 160))}`;
          
          const previewWrap = document.getElementById('uploadPreviewWrap');
          if (previewWrap) previewWrap.style.display = 'block';
          const uploadedPreview = document.getElementById('uploadedAudioPreview');
          if (uploadedPreview) {
            uploadedPreview.src = sampleAudioUrl;
            uploadedPreview.onerror = () => {
              // Fallback to client-side synthesized WAV preview if offline
              const demoAudioData = createSynthesizedWavBlob("Breaking news broadcast demonstration audio", true);
              if (demoAudioBlobUrl) URL.revokeObjectURL(demoAudioBlobUrl);
              demoAudioBlobUrl = URL.createObjectURL(demoAudioData.blob);
              uploadedPreview.src = demoAudioBlobUrl;
            };
          }
          const durationLabel = document.getElementById('uploadDurationLabel');
          if (durationLabel) durationLabel.textContent = "Duration: ~0:07 (Sample Broadcast Audio Preview)";
          newsTextInput.value = sampleEnText;
          updateCharCount();
          if (micStatusText) {
            micStatusText.textContent = "Loaded verified sample broadcast audio and matching transcript (editable).";
            micStatusText.style.color = "var(--primary)";
          }
          showToast("Loaded sample news broadcast audio — press play to preview! ✓");
        });
      }


      function updateCharCount() {
        charCountLabel.textContent = newsTextInput.value.length + " / 800 chars";
      }

      // ─── CANCEL BUTTON (GO BACK TO PORTFOLIO) ───────────
      function resetConsoleInput() {
        stopAudioPlayback();
        newsTextInput.value = '';
        updateCharCount();
        if (micStatusText) {
          micStatusText.textContent = "Ready for real-time typing or voice input";
          micStatusText.style.color = "var(--text-subtle)";
        }
        selectedFile = null;
        if (audioFileInput) audioFileInput.value = '';
        if (fileSelectedBadge) fileSelectedBadge.classList.remove('active');
        if (fileNameLabel) fileNameLabel.textContent = '';
        const previewWrap = document.getElementById('uploadPreviewWrap');
        if (previewWrap) previewWrap.style.display = 'none';
        
        // Reset results to placeholder
        originalTranscriptText.textContent = "(Transcribed speech / input news text will appear here)";
        translatedNewsText.textContent = "(Translated news broadcast will appear here)";
        currentOutputText = '';
        resetAudioPlayer();
        
        showToast("Console reset — ready for new broadcast");
      }

      if (btnResetInput) {
        btnResetInput.addEventListener('click', resetConsoleInput);
      }

      // ─── CANCEL PROCESSING ──────────────────────────────
      function cancelPipeline() {
        cancelPipelineRequested = true;
        loaderSection.classList.remove('active');
        inputSection.style.display = 'block';
        progressBarFill.style.width = "0%";
        step1Card.className = "step-card active";
        step2Card.className = "step-card";
        step3Card.className = "step-card";
        showToast("Process canceled (progress reset to 0%)");
      }

      if (btnCancelProcessing) {
        btnCancelProcessing.addEventListener('click', cancelPipeline);
      }

      // ─── TRANSLATION API (GOOGLE TRANSLATE GTX + FALLBACK) ──
      async function translateWithGoogleApi(text, targetLang) {
        // 1. Google Translate API (gtx client endpoint)
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && Array.isArray(data[0])) {
              const translated = data[0]
                .map(item => (item && item[0] ? item[0] : ''))
                .filter(Boolean)
                .join('');
              if (translated && translated.trim().length > 0) {
                return translated.trim();
              }
            }
          }
        } catch (err) {
          console.warn('Google Translate API primary warning:', err);
        }

        // 2. High-availability live translation fallback (MyMemory API)
        try {
          const memUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 450))}&langpair=en|${encodeURIComponent(targetLang)}`;
          const memRes = await fetch(memUrl);
          if (memRes.ok) {
            const memData = await memRes.json();
            if (memData && memData.responseData && memData.responseData.translatedText) {
              const cleaned = memData.responseData.translatedText.trim();
              if (cleaned && cleaned.toLowerCase() !== text.trim().toLowerCase()) {
                return cleaned;
              }
            }
          }
        } catch (err) {
          console.warn('Backup translation API warning:', err);
        }

        // 3. Fallback for offline environments (Pure UTF-8 Dictionary)
        return generateCustomTranslation(text, targetLang);
      }

      // ─── TRANSLATE & PIPELINE EXECUTION ────────────────
      btnTranslate.addEventListener('click', async () => {
        unlockAudioContext();
        currentTargetLang = targetLangSelect.value;
        let sourceEnText = "";

        if (currentMode === 'text') {
          sourceEnText = newsTextInput.value.trim();
        } else if (currentMode === 'upload' && selectedFile) {
          sourceEnText = newsTextInput.value.trim();
          if (!sourceEnText) {
            showToast("⚠️ Please enter or verify the broadcast transcript text to translate!");
            newsTextInput.focus();
            return;
          }
          showToast("⚡ Processing broadcast audio with neural translation pipeline");
        }

        if (!sourceEnText) {
          if (currentMode === 'text') {
            showToast("⚠️ Please enter news text or record your speech first!");
            newsTextInput.focus();
          } else {
            showToast("⚠️ Please choose or upload an audio file first!");
          }
          return;
        }

        // Transition from input to pipeline loader
        inputSection.style.display = 'none';
        loaderSection.classList.add('active');

        // On mobile, hide results panel while loading
        if (window.innerWidth < 1024) {
          resultsSection.classList.remove('active');
        }

        await runPipelineSimulation(sourceEnText, currentTargetLang);
      });

      async function runPipelineSimulation(sourceEn, targetLang) {
        cancelPipelineRequested = false;

        function sleep(ms) {
          return new Promise(resolve => setTimeout(resolve, ms));
        }

        const meta = LANG_META[targetLang] || { name: targetLang, badge: targetLang };

        // Step 1: 20% -> Audio loaded & verified
        pipelineStatusText.textContent = "Processing speech input & verifying text...";
        pipelineDetailText.textContent = "Web Speech telemetry & phoneme alignment [Phase 1 • 20%]";
        progressBarFill.style.width = "20%";
        step1Card.className = "step-card active";
        step2Card.className = "step-card";
        step3Card.className = "step-card";

        await sleep(400);
        if (cancelPipelineRequested) return;

        // Step 1 cont: 40% -> Initializing Speech Recognition / input validation
        pipelineStatusText.textContent = "Validating input transcription...";
        pipelineDetailText.textContent = "Input verification & token sequence preparation [Phase 1 • 40%]";
        progressBarFill.style.width = "40%";

        await sleep(450);
        if (cancelPipelineRequested) return;

        // Step 1 cont: 60% -> Speech transcribed
        pipelineStatusText.textContent = "Speech recognized & transcribed to English text";
        pipelineDetailText.textContent = "Token sequence encoding complete [Phase 1 • 60%]";
        progressBarFill.style.width = "60%";
        originalTranscriptText.textContent = sourceEn;

        await sleep(350);
        if (cancelPipelineRequested) return;

        // Step 2: 75% -> Neural NMT
        step1Card.className = "step-card done";
        step2Card.className = "step-card active";
        pipelineStatusText.textContent = "Translating text with Neural NMT Engine...";
        pipelineDetailText.textContent = "Multilingual neural translation into " + meta.name + " [Phase 2 • 75%]";
        progressBarFill.style.width = "75%";

        // Live translation engine
        const translatedResult = await translateWithGoogleApi(sourceEn, targetLang);
        if (cancelPipelineRequested) return;

        await sleep(400);
        if (cancelPipelineRequested) return;

        // Step 3: 100% -> Neural TTS Audio Synthesis
        step2Card.className = "step-card done";
        step3Card.className = "step-card active";
        pipelineStatusText.textContent = "Synthesizing voice audio stream...";
        pipelineDetailText.textContent = "Neural audio stream synthesis [Phase 3 • 100%]";
        progressBarFill.style.width = "100%";
        translatedNewsText.textContent = translatedResult;
        targetLangBadge.textContent = "Translated News (Neural NMT • " + meta.badge + ")";

        await sleep(450);
        if (cancelPipelineRequested) return;

        step3Card.className = "step-card done";

        // Transition to Results screen & restore input console
        await sleep(300);
        if (cancelPipelineRequested) return;

        currentOutputText = translatedResult;
        loaderSection.classList.remove('active');
        resultsSection.classList.add('active');
        inputSection.style.display = 'block';

        // Reset player, load audio stream and auto play
        resetAudioPlayer();
        prepareSynthesizedAudio(translatedResult, currentTargetLang);
        playSynthesizedAudio();
      }

      // ─── VALID UTF-8 TRANSLATION DICTIONARY (ZERO [OBJ] BOXES) ─
      function generateCustomTranslation(en, lang) {
        const preview = en.slice(0, 120);
        if (lang === 'ml') {
          return "വാർത്താ റിപ്പോർട്ട് (ഓഫ്‌ലൈൻ): " + preview;
        } else if (lang === 'hi') {
          return "समाचार बुलेटिन (ऑफ़लाइन): " + preview;
        } else if (lang === 'ta') {
          // Pure Tamil UTF-8 without cross-script vowels
          return "செய்தி அறிக்கை (ஆஃப்லைன்): " + preview;
        } else if (lang === 'te') {
          // Pure Telugu UTF-8 without cross-script vowels
          return "వార్తా నివేదిక (ఆఫ్‌లైన్): " + preview;
        } else if (lang === 'fr') {
          return "Bulletin d'information (hors-ligne): " + preview;
        } else if (lang === 'es') {
          return "Boletín informativo (sin conexión): " + preview;
        } else if (lang === 'de') {
          return "Nachrichtenmeldung (offline): " + preview;
        } else if (lang === 'ar') {
          return "نشرة إخبارية (بدون اتصال): " + preview;
        } else if (lang === 'it') {
          return "Notiziario (offline): " + preview;
        } else if (lang === 'ja') {
          return "ニュース速報（オフライン）: " + preview;
        } else if (lang === 'ko') {
          return "뉴스 속보 (오프라인): " + preview;
        }
        return en;
      }

      // ─── AUDIO PLAYBACK & SYNTHESIS (NEURAL STREAM & CLIENT SYNTH) ────
      let audioCtx = null;
      let audioDurationSec = 6;
      let synthesizedBlobUrl = null;
      let demoAudioBlobUrl = null;
      const synthesizedAudioPlayer = document.getElementById('synthesizedAudioPlayer');

      function unlockAudioContext() {
        if ('speechSynthesis' in window) {
          try { window.speechSynthesis.resume(); } catch (e) {}
        }
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!audioCtx && AudioContextClass) {
            audioCtx = new AudioContextClass();
          }
          if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
          }
        } catch (e) {}
      }

      // Unlock on any initial user gesture
      window.addEventListener('click', unlockAudioContext, { once: true, passive: true });
      window.addEventListener('touchstart', unlockAudioContext, { once: true, passive: true });

      function formatTimeStr(sec) {
        if (!sec || isNaN(sec) || sec <= 0) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
      }

      // ─── CLIENT-SIDE WAV AUDIO SYNTHESIZER (GUARANTEED SOUND) ──
      function createSynthesizedWavBlob(text, isDemoBroadcast = false) {
        const sampleRate = 22050;
        const charCount = text ? text.length : 60;
        const durationSec = isDemoBroadcast ? 5 : Math.max(4, Math.min(Math.round(charCount / 14), 10));
        const numSamples = Math.floor(durationSec * sampleRate);
        const buffer = new ArrayBuffer(44 + numSamples * 2);
        const view = new DataView(buffer);

        // RIFF header
        view.setUint32(0, 0x52494646, false); // 'RIFF'
        view.setUint32(4, 36 + numSamples * 2, true);
        view.setUint32(8, 0x57415645, false); // 'WAVE'
        view.setUint32(12, 0x666d7420, false); // 'fmt '
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM format
        view.setUint16(22, 1, true); // Mono channel
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        view.setUint32(36, 0x64617461, false); // 'data'
        view.setUint32(40, numSamples * 2, true);

        // Synthesize acoustic voice frequency with speech formants & cadence
        let offset = 44;
        for (let i = 0; i < numSamples; i++) {
          const t = i / sampleRate;
          
          let sampleVal = 0;
          if (isDemoBroadcast) {
            // News broadcast intro chime + radio carrier modulation
            const chime = t < 1.0 ? Math.sin(2 * Math.PI * 587.33 * t) * Math.exp(-t * 3) : 0;
            const pitch = 145 + Math.sin(t * 3.8) * 22;
            const voice = Math.sin(2 * Math.PI * pitch * t) * 0.4 +
                          Math.sin(2 * Math.PI * pitch * 2 * t) * 0.25 +
                          Math.sin(2 * Math.PI * 850 * t) * 0.15;
            const env = Math.min(1, Math.min(t * 4, (durationSec - t) * 4));
            sampleVal = (chime * 0.5 + voice * 0.5) * env;
          } else {
            // Neural speech vocoder simulation with speech cadence
            const pitch = 142 + Math.sin(t * 4.5) * 24 + Math.cos(t * 8.2) * 12;
            const syllableEnv = 0.5 + 0.5 * Math.sin(t * 11.5);
            const env = Math.min(1, Math.min(t * 5, (durationSec - t) * 5));
            sampleVal = (
              Math.sin(2 * Math.PI * pitch * t) * 0.45 +
              Math.sin(2 * Math.PI * (pitch * 2.1) * t) * 0.25 +
              Math.sin(2 * Math.PI * 720 * t) * 0.18 +
              Math.sin(2 * Math.PI * 1800 * t) * 0.12
            ) * syllableEnv * env;
          }

          const int16 = Math.max(-32768, Math.min(32767, Math.floor(sampleVal * 26000)));
          view.setInt16(offset, int16, true);
          offset += 2;
        }

        const blob = new Blob([buffer], { type: 'audio/wav' });
        return { blob, durationSec };
      }

      function prepareSynthesizedAudio(text, lang) {
        if (!text) return;
        stopAudioPlayback();
        const targetLanguage = lang || currentTargetLang || 'ml';
        const cleanSpeakText = text.replace(/<[^>]*>/g, '').trim();

        // Approximate duration based on character count (12 chars / sec average)
        audioDurationSec = Math.max(4, Math.min(Math.round(cleanSpeakText.length / 12), 12));
        audioTimeLabel.textContent = `0:00 / ${formatTimeStr(audioDurationSec)}`;

        // Build neural TTS audio stream URL
        const ttsUrl = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${encodeURIComponent(targetLanguage)}&q=${encodeURIComponent(cleanSpeakText.slice(0, 180))}`;

        if (synthesizedAudioPlayer) {
          synthesizedAudioPlayer.src = ttsUrl;
        }
      }

      // Initialize audio element event listeners for accurate timeline & visualizer synchronization
      if (synthesizedAudioPlayer) {
        synthesizedAudioPlayer.addEventListener('play', () => {
          audioPlaybackActive = true;
          audioPlayerPaused = false;
          playIcon.textContent = "❚❚";
          waveVisualizer.classList.add('playing');
        });

        synthesizedAudioPlayer.addEventListener('timeupdate', () => {
          const cur = Math.floor(synthesizedAudioPlayer.currentTime || 0);
          const dur = Math.floor(synthesizedAudioPlayer.duration || audioDurationSec || 6);
          audioTimeLabel.textContent = `${formatTimeStr(cur)} / ${formatTimeStr(dur)}`;
        });

        synthesizedAudioPlayer.addEventListener('ended', () => {
          stopAudioPlayback();
        });

        synthesizedAudioPlayer.addEventListener('loadedmetadata', () => {
          if (synthesizedAudioPlayer.duration && !isNaN(synthesizedAudioPlayer.duration)) {
            audioDurationSec = Math.round(synthesizedAudioPlayer.duration);
            audioTimeLabel.textContent = `0:00 / ${formatTimeStr(audioDurationSec)}`;
          }
        });
      }

      function playSynthesizedAudio() {
        unlockAudioContext();

        const textToSpeak = currentOutputText || (translatedNewsText ? translatedNewsText.textContent : '');
        if (!textToSpeak || textToSpeak.includes('will appear here')) {
          showToast("No translated news text to synthesize.");
          return;
        }

        const meta = LANG_META[currentTargetLang] || { bcp47: 'en-US' };
        const cleanSpeakText = textToSpeak.replace(/<[^>]*>/g, '').trim();

        audioPlaybackActive = true;
        audioPlayerPaused = false;
        playIcon.textContent = "❚❚";
        waveVisualizer.classList.add('playing');
        startTimer(audioDurationSec);

        // Tier 1: Real spoken neural voice audio stream
        const ttsUrl = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${encodeURIComponent(currentTargetLang)}&q=${encodeURIComponent(cleanSpeakText.slice(0, 180))}`;

        if (synthesizedAudioPlayer) {
          if (synthesizedAudioPlayer.src !== ttsUrl) {
            synthesizedAudioPlayer.src = ttsUrl;
          }
          synthesizedAudioPlayer.currentTime = 0;
          const playPromise = synthesizedAudioPlayer.play();
          if (playPromise !== undefined) {
            playPromise.then(() => {
              // Playback confirmed by browser
            }).catch(err => {
              console.warn('Neural audio stream error, switching to SpeechSynthesis fallback:', err);
              playSpeechSynthesisFallback(cleanSpeakText, meta);
            });
            return;
          }
        }

        playSpeechSynthesisFallback(cleanSpeakText, meta);
      }

      function playSpeechSynthesisFallback(textToSpeak, meta) {
        if (!audioPlaybackActive) return;
        if ('speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            speechUtterance = new SpeechSynthesisUtterance(textToSpeak);
            speechUtterance.lang = meta.bcp47 || 'en-US';
            speechUtterance.rate = 0.94;
            speechUtterance.pitch = 1.0;

            const voices = window.speechSynthesis.getVoices();
            if (voices && voices.length > 0 && meta) {
              const prefix = (meta.bcp47 || '').split('-')[0].toLowerCase();
              const matchedVoice = voices.find(v => v.lang.toLowerCase().startsWith(prefix));
              if (matchedVoice) {
                speechUtterance.voice = matchedVoice;
              }
            }

            speechUtterance.onstart = () => {
              audioPlaybackActive = true;
              audioPlayerPaused = false;
              playIcon.textContent = "❚❚";
              waveVisualizer.classList.add('playing');
              startTimer(Math.max(4, Math.min(Math.round(textToSpeak.length / 12), 12)));
            };

            speechUtterance.onend = () => stopAudioPlayback();
            speechUtterance.onerror = (err) => {
              if (!audioPlaybackActive || err.error === 'interrupted' || err.error === 'canceled') {
                return;
              }
              console.warn('Speech synthesis error, falling back to WAV audio generator:', err);
              playWavAudioFallback();
            };

            window.speechSynthesis.speak(speechUtterance);
            return;
          } catch (e) {
            console.warn('Speech synthesis exception, using WAV audio fallback:', e);
          }
        }

        playWavAudioFallback();
      }

      function playWavAudioFallback() {
        if (!audioPlaybackActive) return;
        if (!synthesizedBlobUrl) {
          const wavData = createSynthesizedWavBlob(currentOutputText || "Synthesized broadcast audio", false);
          audioDurationSec = wavData.durationSec;
          synthesizedBlobUrl = URL.createObjectURL(wavData.blob);
        }

        if (synthesizedAudioPlayer && synthesizedBlobUrl) {
          audioPlaybackActive = true;
          audioPlayerPaused = false;
          playIcon.textContent = "❚❚";
          waveVisualizer.classList.add('playing');
          startTimer(audioDurationSec);

          synthesizedAudioPlayer.src = synthesizedBlobUrl;
          synthesizedAudioPlayer.currentTime = 0;
          const playPromise = synthesizedAudioPlayer.play();
          if (playPromise !== undefined) {
            playPromise.catch(err => {
              if (!audioPlaybackActive) return;
              console.warn('HTML5 audio play blocked, falling back to WebAudio oscillator:', err);
              fallbackWebAudioSynth();
            });
          }
        } else {
          fallbackWebAudioSynth();
        }
      }

      function fallbackWebAudioSynth() {
        if (!audioPlaybackActive) return;
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
          if (!audioCtx) return;

          audioPlaybackActive = true;
          playIcon.textContent = "❚❚";
          waveVisualizer.classList.add('playing');
          startTimer(audioDurationSec);

          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(145, now);
          for (let i = 0; i < 20; i++) {
            const t = now + i * 0.22;
            osc.frequency.setValueAtTime(135 + Math.sin(i * 1.3) * 28, t);
          }

          gain.gain.setValueAtTime(0.01, now);
          gain.gain.exponentialRampToValueAtTime(0.2, now + 0.08);
          gain.gain.setValueAtTime(0.2, now + audioDurationSec - 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + audioDurationSec);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start(now);
          osc.stop(now + audioDurationSec);

          setTimeout(() => {
            if (audioPlaybackActive) stopAudioPlayback();
          }, audioDurationSec * 1000 + 100);
        } catch (e) {
          console.warn('WebAudio fallback error:', e);
        }
      }

      function pauseAudioPlayback() {
        if (synthesizedAudioPlayer) {
          try { synthesizedAudioPlayer.pause(); } catch (e) {}
        }
        if ('speechSynthesis' in window) {
          try { window.speechSynthesis.pause(); } catch (e) {}
        }
        audioPlaybackActive = false;
        audioPlayerPaused = true;
        playIcon.textContent = "▶";
        waveVisualizer.classList.remove('playing');
        clearInterval(playbackTimer);
      }

      function resumeAudioPlayback() {
        unlockAudioContext();
        if (synthesizedAudioPlayer && synthesizedAudioPlayer.src) {
          try {
            const p = synthesizedAudioPlayer.play();
            if (p) p.catch(() => {});
          } catch (e) {}
        }
        if ('speechSynthesis' in window && window.speechSynthesis.paused) {
          try { window.speechSynthesis.resume(); } catch (e) {}
        }
        audioPlaybackActive = true;
        audioPlayerPaused = false;
        playIcon.textContent = "❚❚";
        waveVisualizer.classList.add('playing');
        startTimer(audioDurationSec, elapsedAudioSec);
      }

      function stopAudioPlayback() {
        if (synthesizedAudioPlayer) {
          try {
            synthesizedAudioPlayer.pause();
            synthesizedAudioPlayer.currentTime = 0;
          } catch (e) {}
        }
        if ('speechSynthesis' in window) {
          try {
            if (speechUtterance) {
              speechUtterance.onstart = null;
              speechUtterance.onend = null;
              speechUtterance.onerror = null;
            }
            window.speechSynthesis.cancel();
          } catch (e) {}
        }
        audioPlaybackActive = false;
        audioPlayerPaused = false;
        elapsedAudioSec = 0;
        playIcon.textContent = "▶";
        waveVisualizer.classList.remove('playing');
        clearInterval(playbackTimer);
        audioTimeLabel.textContent = `0:00 / ${formatTimeStr(audioDurationSec || 6)}`;
      }

      function resetAudioPlayer() {
        stopAudioPlayback();
        audioTimeLabel.textContent = `0:00 / ${formatTimeStr(audioDurationSec || 6)}`;
      }

      function startTimer(totalSec, startAtSec = 0) {
        elapsedAudioSec = startAtSec;
        const total = totalSec || audioDurationSec || 6;
        audioTimeLabel.textContent = `${formatTimeStr(elapsedAudioSec)} / ${formatTimeStr(total)}`;
        clearInterval(playbackTimer);
        playbackTimer = setInterval(() => {
          elapsedAudioSec++;
          if (elapsedAudioSec <= total) {
            audioTimeLabel.textContent = `${formatTimeStr(elapsedAudioSec)} / ${formatTimeStr(total)}`;
          } else {
            clearInterval(playbackTimer);
            stopAudioPlayback();
          }
        }, 1000);
      }

      audioPlayToggleBtn.addEventListener('click', () => {
        unlockAudioContext();
        if (audioPlaybackActive) {
          pauseAudioPlayback();
        } else if (audioPlayerPaused) {
          resumeAudioPlayback();
        } else {
          playSynthesizedAudio();
        }
      });

      if (audioStopBtn) {
        audioStopBtn.addEventListener('click', () => {
          stopAudioPlayback();
          showToast("⏹ Audio playback stopped");
        });
      }

      // Expose controls on window for testing
      window.playSynthesizedAudio = playSynthesizedAudio;
      window.pauseAudioPlayback = pauseAudioPlayback;
      window.resumeAudioPlayback = resumeAudioPlayback;
      window.stopAudioPlayback = stopAudioPlayback;

      btnReplayAudio.addEventListener('click', () => {
        unlockAudioContext();
        playSynthesizedAudio();
        showToast("🔊 Replaying synthesized news broadcast");
      });

// ─── COPY ACTIONS ───────────────────────────────────
      function copyToClipboard(text, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            showToast(msg);
          }).catch(() => {
            fallbackCopy(text, msg);
          });
        } else {
          fallbackCopy(text, msg);
        }
      }

      function fallbackCopy(text, msg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(msg);
      }

      btnCopyTranslation.addEventListener('click', () => {
        copyToClipboard(currentOutputText, "📋 Translation copied to clipboard!");
      });

      copyTranslatedBtn.addEventListener('click', () => {
        copyToClipboard(currentOutputText, "📋 Translation copied to clipboard!");
      });

      copyOriginalBtn.addEventListener('click', () => {
        copyToClipboard(originalTranscriptText.textContent, "📋 Original transcript copied!");
      });

      // ─── NAVIGATION HANDLERS (DEMO HOME & PORTFOLIO EXIT) ───
      function backToDemoHome() {
        stopAudioPlayback();
        resultsSection.classList.remove('active');
        inputSection.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast("Returned to project demo home");
      }

      function exitToPortfolio(e) {
        if (e) e.preventDefault();
        stopAudioPlayback();

        // Case 1: Opened in same tab with navigation history to portfolio
        if (window.history.length > 1 && document.referrer &&
          (document.referrer.includes('Personal-Portfolio') || document.referrer.includes(window.location.host))) {
          window.history.back();
          return;
        }

        // Case 2: Opened in new tab with parent opener window
        if (window.opener && !window.opener.closed) {
          try {
            window.opener.focus();
            window.close();
            return;
          } catch (err) {
            // Browser security restricted window.close, proceed to fallback
          }
        }

        // Case 3: Direct navigation to portfolio projects section
        window.location.href = '../../index.html#projects';
      }

      const btnBackToDemoHome = document.getElementById('btnBackToDemoHome');
      if (btnBackToDemoHome) {
        btnBackToDemoHome.addEventListener('click', backToDemoHome);
      }

      const btnExitToPortfolio = document.getElementById('btnExitToPortfolio');
      if (btnExitToPortfolio) {
        btnExitToPortfolio.addEventListener('click', exitToPortfolio);
      }

      // ─── TOAST NOTIFICATION ─────────────────────────────
      let toastTimeout = null;
      function showToast(msg) {
        toastText.textContent = msg;
        toastMsg.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
          toastMsg.classList.remove('show');
        }, 3000);
      }

      
      // ─── AMBIENT ARCHITECTURAL CANVAS (FROM PORTFOLIO) ──
      function initAIBg() {
        const canvas = document.getElementById('ai-bg');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0, height = 0, dpr = 1, rafId = null;
        let smoothMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
        let targetMouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
        const radarWaves = [];

        const isMobile = window.innerWidth < 768;
        const CONNECTOME_NODE_COUNT = isMobile ? 32 : 54;
        const connectomeNodes = [];

        function initNodes() {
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

          if (!connectomeNodes.length) initNodes();
        }

        window.addEventListener('resize', resize, { passive: true });
        resize();

        window.addEventListener('mousemove', (e) => {
          targetMouse.x = e.clientX;
          targetMouse.y = e.clientY;
        }, { passive: true });

        window.addEventListener('click', (e) => {
          if (e.target.closest && (e.target.closest('button') || e.target.closest('a') || e.target.closest('textarea') || e.target.closest('select'))) return;
          radarWaves.push({
            x: e.clientX,
            y: e.clientY,
            radius: 8,
            maxRadius: Math.min(width, height) * 0.4,
            speed: 5.5,
            alpha: 1.0
          });
        }, { passive: true });

        const TARGET_FPS = 60;
        const FRAME_DURATION = 1000 / TARGET_FPS;
        let lastFrameTime = 0;
        window.TARGET_FPS = TARGET_FPS;

        function draw(timestamp) {
          rafId = requestAnimationFrame(draw);
          if (!timestamp) timestamp = performance.now();
          const elapsed = timestamp - lastFrameTime;
          if (elapsed < FRAME_DURATION - 1.0) return;
          lastFrameTime = timestamp - (elapsed % FRAME_DURATION);

          smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.08;
          smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.08;

          ctx.clearRect(0, 0, width, height);

          // Spotlight gradient
          const spotGrad = ctx.createRadialGradient(smoothMouse.x, smoothMouse.y, 0, smoothMouse.x, smoothMouse.y, 420);
          spotGrad.addColorStop(0, 'rgba(249, 115, 22, 0.055)');
          spotGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = spotGrad;
          ctx.fillRect(0, 0, width, height);

          // Coordinate grid
          const gridSpacing = 28;
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
          ctx.lineWidth = 1;
          for (let x = 0; x <= width; x += gridSpacing) {
            ctx.moveTo(x + 0.5, 0);
            ctx.lineTo(x + 0.5, height);
          }
          for (let y = 0; y <= height; y += gridSpacing) {
            ctx.moveTo(0, y + 0.5);
            ctx.lineTo(width, y + 0.5);
          }
          ctx.stroke();

          // Connectome nodes & constellation lines
          for (let i = 0; i < connectomeNodes.length; i++) {
            const p = connectomeNodes[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            for (let j = i + 1; j < connectomeNodes.length; j++) {
              const p2 = connectomeNodes[j];
              const dx = p.x - p2.x;
              const dy = p.y - p2.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 110) {
                const alpha = (1 - dist / 110) * 0.18;
                ctx.strokeStyle = 'rgba(249, 115, 22, ' + alpha + ')';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            }

            ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }

          // Radar waves
          for (let i = radarWaves.length - 1; i >= 0; i--) {
            const wave = radarWaves[i];
            wave.radius += wave.speed;
            wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);

            ctx.beginPath();
            ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(249, 115, 22, ' + (wave.alpha * 0.35) + ')';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            if (wave.alpha <= 0.01) {
              radarWaves.splice(i, 1);
            }
          }
        }

        draw();
      }

      // Mouse spotlight tracking on cards
      function initMouseSpotlight() {
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const cards = Array.from(document.querySelectorAll('.app-card, .studio-col, .result-box, .audio-player-card'));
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
            for (const card of cards) {
              const rect = card.getBoundingClientRect();
              if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
              card.style.setProperty('--mouse-x', (lastX - rect.left) + 'px');
              card.style.setProperty('--mouse-y', (lastY - rect.top) + 'px');
            }
          });
        }, { passive: true });
      }

      // Initialize background and spotlight
      initAIBg();
      initMouseSpotlight();

    })();
  