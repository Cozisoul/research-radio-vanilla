/* -------------------------------------------------------------------
 *  Research Radio – main.js
 *  -------------------------------------------------------------------
 *
 *  The modal is intentionally opened by adding the `is-open` class
 *  to the `<div id="unifiedModal">`.  The close button lives *inside*
 *  the modal-content block so that it always stays anchored to the
 *  dialog and cannot be lost in the page flow.
 * ------------------------------------------------------------------- */       

/* ================================================================
 *  1️⃣  DOM CACHE
 * ================================================================ */
const dom = {
  body: document.body,
  openingModal: document.getElementById('openingModal'),
  closeOpeningModalBtn: document.getElementById('closeOpeningModalBtn'),
  modal: document.getElementById('unifiedModal'),
  modalBody: document.querySelector('.modal-body'),
  modalContentText: document.querySelector('.modal-content-text'),
  modalImage: document.getElementById('modalImage'),
  modalPlaceholder: document.getElementById('modalPlaceholder'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  journalList: document.getElementById('journalList'),
  projectList: document.getElementById('projectList'),
  currentList: document.getElementById('currentList'),
  listeningList: document.getElementById('listeningList'),
  liveDataComponent: document.getElementById('live-data-component'),
  sensorControl: document.getElementById('sensor-control'),
  signalPlayerContainer: document.getElementById('signal-player-container'),
  // Project Nostalgia elements
  nostalgiaText: document.getElementById('nostalgia-text'),
  nostalgiaMeta: document.getElementById('nostalgia-meta'),
  nostalgiaGif: document.getElementById('nostalgia-gif'),
  nostalgiaPlaceholder: document.getElementById('nostalgia-placeholder'),
  nostalgiaPlay: document.getElementById('nostalgia-play'),
  nostalgiaNext: document.getElementById('nostalgia-next'),
  nostalgiaShuffle: document.getElementById('nostalgia-shuffle'),
  // Footer elements (will be populated dynamically)
  signalBar: null,
  signalStatus: null,
  signalPlayBtn: null,
  currentDatetime: null,
  currentLocation: null,
  themeToggle: null,
  // Sensor modal elements
  sensorModal: document.getElementById('sensorModal'),
  closeSensorModalBtn: document.getElementById('closeSensorModalBtn'),
  cycleEffectsBtn: document.getElementById('cycleEffects'),
};

/* ================================================================
 *  2️⃣  STATE
 * ================================================================ */

// Content data
let contentData = {};
let activeSensor = null;

// Project Nostalgia state
let nostalgiaData = [];
let currentNostalgiaIndex = 0;
let isNostalgiaPlaying = false;
let currentAudio = null;

/* ================================================================
 *  2.2  WEBCAM SENSOR FUNCTIONS
 * ================================================================ */
// All sensor functions moved to sensor-effects.js and sensor-controls.js modules

/* ================================================================
 *  3️⃣  CONTENT RENDERING
 * ================================================================ */
function renderJournalEntries() {
  if (!dom.journalList) return;
  
  const entries = db.journalEntries
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(entry => `
      <li>
        <a href="#" class="journal-link" data-entry-id="${entry.id}">
          <div class="entry-title">${entry.title}</div>
          <div class="entry-summary">${entry.summary}</div>
          <div class="entry-date">${entry.date}</div>
        </a>
      </li>
    `).join('');
  
  dom.journalList.innerHTML = entries;
}

function renderListening() {
  if (!dom.listeningList) return;
  const items = (db.listening || []).map(item => `
    <li>
      <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="project-link">
        <div class="project-title">${item.title}</div>
        <div class="project-note">${item.artist ? `${item.artist} • ` : ''}${item.service}${item.type ? ` • ${item.type}` : ''}</div>
      </a>
    </li>
  `).join('');
  dom.listeningList.innerHTML = items;
}

function renderProjects() {
  if (!dom.projectList) return;
  
  const projects = db.projects.map(project => `
    <li>
      <a href="${project.href}" target="_blank" rel="noopener noreferrer" class="project-link">
        <div class="project-title">${project.title}</div>
        <div class="project-note">${project.note}</div>
      </a>
    </li>
  `).join('');
  
  dom.projectList.innerHTML = projects;
}

function renderCurrentInput() {
  if (!dom.currentList) return;
  
  const items = db.currentInput.map(item => `
    <li>
      <div class="current-input-category">${item.category}</div>
      <div class="input-title">${item.title}</div>
      <div class="input-note">${item.note}</div>
      ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="input-link">View</a>` : ''}
    </li>
  `).join('');
  
  dom.currentList.innerHTML = items;
}

/* ================================================================
 *  4️⃣  MODAL SYSTEM
 * ================================================================ */
function openModal(content, layoutClass = '') {
  if (!dom.modal || !dom.modalContentText) return;
  
  // Set content
  dom.modalContentText.innerHTML = content;
  
  // Set layout class if provided
  if (layoutClass) {
    dom.modalBody.className = `modal-body ${layoutClass}`;
  } else {
    dom.modalBody.className = 'modal-body';
  }
  
  // Hide image and placeholder for journal modals
  if (dom.modalImage && dom.modalPlaceholder) {
    dom.modalImage.style.display = 'none';
    dom.modalPlaceholder.style.display = 'none';
  }
  
  // Hide the modal-figure section for journal modals (layout-essay)
  if (layoutClass === 'layout-essay') {
    const modalFigure = dom.modal.querySelector('.modal-figure');
    if (modalFigure) {
      modalFigure.style.display = 'none';
    }
  } else {
    // Show modal-figure for other modals
    const modalFigure = dom.modal.querySelector('.modal-figure');
    if (modalFigure) {
      modalFigure.style.display = 'block';
    }
  }
  
  dom.modal.classList.add('is-open');
  dom.body.style.overflow = 'hidden';
  
  // Start animated signal if signal-container exists
  const signalContainer = dom.modalContentText.querySelector('#signal-container');
  if (signalContainer) {
    GenerativeSignal.start(signalContainer);
  }
}

function closeModal() {
  if (!dom.modal) return;
  
  dom.modal.classList.remove('is-open');
  dom.body.style.overflow = '';
}

/* ================================================================
 *  4️⃣  WAVE SIGNAL GENERATION
 * ================================================================ */
function generateWaveSignal(entryId) {
  // Use entryId as seed for consistent randomization
  const seed = entryId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const random = (seed) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };
  
  // Generate random wave parameters
  const amplitude = 20 + random(seed) * 30; // 20-50
  const frequency = 0.5 + random(seed + 1) * 2; // 0.5-2.5
  const phase = random(seed + 2) * Math.PI * 2; // 0-2π
  const waveType = Math.floor(random(seed + 3) * 4); // 0-3
  
  const width = 300;
  const height = 200;
  const centerY = height / 2;
  
  let pathData = '';
  const points = 100;
  
  for (let i = 0; i <= points; i++) {
    const x = (i / points) * width;
    let y;
    
    switch (waveType) {
      case 0: // Sine wave
        y = centerY + amplitude * Math.sin((x / width) * frequency * Math.PI * 2 + phase);
        break;
      case 1: // Cosine wave
        y = centerY + amplitude * Math.cos((x / width) * frequency * Math.PI * 2 + phase);
        break;
      case 2: // Square wave
        y = centerY + amplitude * Math.sign(Math.sin((x / width) * frequency * Math.PI * 2 + phase));
        break;
      case 3: // Triangle wave
        const t = ((x / width) * frequency * Math.PI * 2 + phase) % (Math.PI * 2);
        y = centerY + amplitude * (2 * Math.abs(t / Math.PI - 1) - 1);
        break;
    }
    
    if (i === 0) {
      pathData += `M ${x} ${y}`;
  } else {
      pathData += ` L ${x} ${y}`;
    }
  }
  
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="width: 100%; height: auto; border: 1px solid var(--clr-border);">
      <defs>
        <linearGradient id="waveGradient-${entryId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:var(--clr-accent);stop-opacity:0.8" />
          <stop offset="50%" style="stop-color:var(--clr-fg);stop-opacity:0.6" />
          <stop offset="100%" style="stop-color:var(--clr-accent);stop-opacity:0.8" />
        </linearGradient>
      </defs>
      <path d="${pathData}" 
            stroke="url(#waveGradient-${entryId})" 
            stroke-width="2" 
            fill="none" 
            stroke-linecap="round" 
            stroke-linejoin="round"/>
      <line x1="0" y1="${centerY}" x2="${width}" y2="${centerY}" 
            stroke="var(--clr-border)" 
            stroke-width="1" 
            stroke-dasharray="2,2"/>
    </svg>
  `;
}

/* ================================================================
 *  5️⃣  EVENT HANDLERS
 * ================================================================ */
function handleJournalClick(e) {
  e.preventDefault();
  const entryId = e.target.closest('.journal-link')?.dataset.entryId;
  if (!entryId) return;
  
  const entry = db.journalEntries.find(e => e.id == entryId);
  if (!entry) return;
  
// Animated signal will be generated after modal opens
  
  const content = `
    <div class="layout-essay">
      <div class="essay-content">
        <h2>${entry.title}</h2>
        <p class="meta">${entry.date}</p>
        <div>${entry.summary}</div>
      </div>
      <aside class="marginalia">
        <figure id="signal-container"></figure>
        <figcaption class="meta">FIG. ${String(entry.id).padStart(3, '0')} – LIVE SIGNAL</figcaption>
      </aside>
    </div>
  `;
  
  openModal(content, 'layout-essay');
}

function handleProjectClick(e) {
  // Projects open in new tabs, no modal needed
  // Let the default link behavior work
  return true;
}

function handleSensorToggle() {
  const button = dom.sensorControl?.querySelector('button');
  if (!button) return;
  
  if (isSensorModalOpen) {
    closeSensorModal();
  } else {
    openSensorModal();
  }
}

function openSensorModal() {
  if (!dom.sensorModal) return;
  
  isSensorModalOpen = true;
  dom.sensorModal.classList.add('is-open');
  dom.body.style.overflow = 'hidden';
  
  // Initialize webcams
  if (window.SensorControls) {
    window.SensorControls.initializeWebcams();
  }
  
  // Update button text
  const button = dom.sensorControl?.querySelector('button');
  if (button) button.textContent = 'Close';
}

function closeSensorModal() {
  if (!dom.sensorModal) return;
  
  isSensorModalOpen = false;
  dom.sensorModal.classList.remove('is-open');
  dom.body.style.overflow = '';
  
  // Stop webcams
  if (window.SensorControls) {
    window.SensorControls.stopWebcams();
  }
  
  // Update button text
  const button = dom.sensorControl?.querySelector('button');
  if (button) button.textContent = 'Activate';
}



function handleThemeToggle() {
  // Get current theme
  const isCurrentlyDark = dom.body.classList.contains('dark-mode');
  
  // Remove both classes first
  dom.body.classList.remove('light-mode', 'dark-mode');
  
  // Toggle to opposite theme
  if (isCurrentlyDark) {
    dom.body.classList.add('light-mode');
    localStorage.setItem('theme', 'light');
  } else {
    dom.body.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
  }
  
  // Update theme toggle icon
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const icon = themeToggle.querySelector('.material-icons');
    if (icon) {
      // Show opposite icon (if now dark, show light icon)
      const isNowDark = dom.body.classList.contains('dark-mode');
      icon.textContent = isNowDark ? 'light_mode' : 'dark_mode';
    }
  }
}

function handleEffectChange(effect) {
  currentEffect = effect;
  console.log(`Changing effect to: ${effect}`);
  
  // Update active button
  document.querySelectorAll('.effect-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.effect === effect) {
      btn.classList.add('active');
    }
  });
  
  // Show/hide parameter controls
  showEffectParameters(effect);
  
  // Apply effect to the single webcam video
  const video = document.getElementById('webcam1');
  if (video) {
    applyEffectToVideo(video, effect);
  }
}

function showEffectParameters(effect) {
  const parametersDiv = document.getElementById('effectParameters');
  if (!parametersDiv) return;
  
  // Hide all parameter groups
  document.querySelectorAll('.parameter-group').forEach(group => {
    group.style.display = 'none';
  });
  
  // Show parameters for current effect
  if (effect === 'none') {
    parametersDiv.style.display = 'none';
  } else {
    parametersDiv.style.display = 'block';
    const paramGroup = document.getElementById(`${effect.replace('-', '')}Params`);
    if (paramGroup) {
      paramGroup.style.display = 'block';
    }
  }
}

function handleCycleEffects() {
  isCyclingEffects = !isCyclingEffects;
  
  if (isCyclingEffects) {
    dom.cycleEffectsBtn.classList.add('active');
    const effects = ['none', 'chromatic-aberration', 'datamosh', 'halftone', 'kaleidoscope', 'wave-distort'];
    let effectIndex = 0;
    
    effectCycleInterval = setInterval(() => {
      handleEffectChange(effects[effectIndex]);
      effectIndex = (effectIndex + 1) % effects.length;
    }, 2000);
  } else {
    dom.cycleEffectsBtn.classList.remove('active');
    if (effectCycleInterval) {
      clearInterval(effectCycleInterval);
      effectCycleInterval = null;
    }
  }
}

/* ================================================================
 *  PROJECT NOSTALGIA FUNCTIONS
 * ================================================================ */
async function loadNostalgiaData() {
  try {
    const response = await fetch('./src/data/corpus.json');
    const data = await response.json();
    nostalgiaData = data.clips;
    console.log('Nostalgia data loaded:', nostalgiaData.length, 'clips');
    updateNostalgiaDisplay();
  } catch (error) {
    console.error('Failed to load nostalgia data:', error);
    if (dom.nostalgiaText) {
      dom.nostalgiaText.textContent = 'ERROR: Could not load nostalgia data';
    }
  }
}

function updateNostalgiaDisplay() {
  if (nostalgiaData.length === 0) return;
  
  const clip = nostalgiaData[currentNostalgiaIndex];
  if (!clip) return;
  
  if (dom.nostalgiaText) {
    dom.nostalgiaText.textContent = `"${clip.text}"`;
  }
  
  if (dom.nostalgiaMeta) {
    dom.nostalgiaMeta.textContent = `- ${clip.character || 'Unknown'}, ${clip.show || 'Unknown'} [${clip.sentiment || ''}]`;
  }
  
  // Show placeholder since we don't have actual GIFs
  if (dom.nostalgiaGif) {
    dom.nostalgiaGif.style.display = 'none';
  }
  if (dom.nostalgiaPlaceholder) {
    dom.nostalgiaPlaceholder.style.display = 'flex';
  }
}

function playNostalgiaClip() {
  if (nostalgiaData.length === 0) return;
  
  const clip = nostalgiaData[currentNostalgiaIndex];
  if (!clip) return;
  
  // Stop current audio
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  
  // Check if we have a YouTube video ID
  if (clip.youtubeId) {
    // Create YouTube iframe for video playback
    createYouTubePlayer(clip);
  } else if (clip.file) {
    // Fallback to audio file (legacy support)
    currentAudio = new Audio(`./project-nostalgia/web_player/data/audio_corpus/${clip.file}`);
    currentAudio.addEventListener('error', () => {
      console.log('Audio file not found, using text-to-speech');
      playNostalgiaWithTTS(clip);
    });
    currentAudio.addEventListener('loadeddata', () => {
      currentAudio.play();
    });
    currentAudio.load();
  } else {
    // No video or audio, use text-to-speech
    playNostalgiaWithTTS(clip);
  }
  
  updateNostalgiaDisplay();
}

function createYouTubePlayer(clip) {
  // Remove existing YouTube player if any
  const existingPlayer = document.getElementById('youtube-player');
  if (existingPlayer) {
    existingPlayer.remove();
  }
  
  // Create YouTube iframe
  const playerContainer = document.getElementById('nostalgia-gif');
  if (!playerContainer) return;
  
  const iframe = document.createElement('iframe');
  iframe.id = 'youtube-player';
  
  // Build URL with proper parameters for autoplay (muted required)
  const startTime = clip.startTime || 0;
  const duration = clip.duration || 5;
  const endTime = startTime + duration;
  
  iframe.src = `https://www.youtube-nocookie.com/embed/${clip.youtubeId}?autoplay=1&mute=1&start=${startTime}&end=${endTime}&controls=1&modestbranding=1&rel=0&loop=0`;
  iframe.width = '100%';
  iframe.height = '200';
  iframe.frameBorder = '0';
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.style.display = 'block';
  iframe.style.borderRadius = '8px';
  
  // Hide placeholder and show video
  if (dom.nostalgiaPlaceholder) {
    dom.nostalgiaPlaceholder.style.display = 'none';
  }
  playerContainer.style.display = 'block';
  playerContainer.appendChild(iframe);
  
  // Add event listeners for better control
  iframe.addEventListener('load', () => {
    console.log('✅ YouTube player loaded successfully');
    isNostalgiaPlaying = true;
    updateNostalgiaDisplay();
  });
  
  iframe.addEventListener('error', () => {
    console.log('❌ YouTube player failed to load, falling back to TTS');
    playNostalgiaWithTTS(clip);
  });
  
  // Auto-advance after video duration (with some buffer)
  setTimeout(() => {
    if (isNostalgiaPlaying) {
      nextNostalgiaClip();
    }
  }, (duration + 1) * 1000); // Add 1 second buffer
}

function playNostalgiaWithTTS(clip) {
  // Use Web Speech API as fallback
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(clip.text);
    utterance.rate = 1.2;
    utterance.pitch = 1.1;
    utterance.volume = 0.8;
  
  // Try to use a more expressive voice
  const voices = speechSynthesis.getVoices();
  const cartoonVoice = voices.find(voice =>
    voice.name.includes('Google') ||
    voice.name.includes('Microsoft') ||
    voice.name.includes('Samantha')
  );
  
  if (cartoonVoice) {
      utterance.voice = cartoonVoice;
    }
    
    speechSynthesis.speak(utterance);
  }
}

function nextNostalgiaClip() {
  currentNostalgiaIndex++;
  if (currentNostalgiaIndex >= nostalgiaData.length) {
    currentNostalgiaIndex = 0;
  }
  playNostalgiaClip();
}

function shuffleNostalgiaData() {
  for (let i = nostalgiaData.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nostalgiaData[i], nostalgiaData[j]] = [nostalgiaData[j], nostalgiaData[i]];
  }
  currentNostalgiaIndex = 0;
  playNostalgiaClip();
}

function toggleNostalgiaPlay() {
  isNostalgiaPlaying = !isNostalgiaPlaying;
  
  if (isNostalgiaPlaying) {
    if (dom.nostalgiaPlay) {
      const icon = dom.nostalgiaPlay.querySelector('.material-icons');
      if (icon) icon.textContent = 'pause';
    }
    playNostalgiaClip();
  } else {
    if (dom.nostalgiaPlay) {
      const icon = dom.nostalgiaPlay.querySelector('.material-icons');
      if (icon) icon.textContent = 'play_arrow';
    }
    if (currentAudio) {
      currentAudio.pause();
    }
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
  }
}

function setupNostalgiaEventListeners() {
  if (dom.nostalgiaPlay) {
    dom.nostalgiaPlay.addEventListener('click', toggleNostalgiaPlay);
  }
  
  if (dom.nostalgiaNext) {
    dom.nostalgiaNext.addEventListener('click', nextNostalgiaClip);
  }
  
  if (dom.nostalgiaShuffle) {
    dom.nostalgiaShuffle.addEventListener('click', shuffleNostalgiaData);
  }
  
  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const filter = e.target.dataset.filter;
      
      // Update active button
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      
      // Filter data
  if (filter === 'all') {
        // Reset to all data
        loadNostalgiaData();
  } else {
        // Filter by sentiment
        const filteredData = nostalgiaData.filter(clip => clip.sentiment === filter);
        if (filteredData.length > 0) {
          nostalgiaData = filteredData;
  currentNostalgiaIndex = 0;
  updateNostalgiaDisplay();
}
      }
    });
  });
}

function initializeSignalPlayer() {
  // Create signal player HTML
  if (dom.signalPlayerContainer) {
    dom.signalPlayerContainer.innerHTML = `
      <div class="signal-player">
        <span class="signal-label">CARTOON STREAM:</span>
        <div class="signal-visualizer">
          <div class="signal-bar" id="signalBar"></div>
        </div>
        <button id="signalPlayBtn" class="signal-play-btn" aria-label="Play Cartoon Stream" title="Play/Pause Cartoon Nostalgia Stream">
          <span class="material-icons">play_arrow</span>
        </button>
        <span class="signal-status" id="signalStatus">READY</span>
      </div>
    `;
  }

  // Don't auto-animate signal bar - only animate when user clicks play
  // Signal animation is now controlled by the play button
}

function initializeDateTimeLocation() {
  // Update datetime every second
  function updateDateTime() {
    if (dom.liveDataComponent) {
      const now = new Date();
      // Get Johannesburg time (UTC+2)
      const johannesburgTime = new Date(now.getTime() + (2 * 60 * 60 * 1000));
      const year = johannesburgTime.getFullYear();
      const month = String(johannesburgTime.getMonth() + 1).padStart(2, '0');
      const day = String(johannesburgTime.getDate()).padStart(2, '0');
      const hours = String(johannesburgTime.getHours()).padStart(2, '0');
      const minutes = String(johannesburgTime.getMinutes()).padStart(2, '0');
      const seconds = String(johannesburgTime.getSeconds()).padStart(2, '0');
      
      const datetime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      dom.liveDataComponent.innerHTML = `JOHANNESBURG - ${datetime} SAST`;
    }
  }

  // Add theme toggle to footer controls
  const footerControls = document.querySelector('.footer-controls');
  if (footerControls && !document.getElementById('themeToggle')) {
    const themeToggle = document.createElement('button');
    themeToggle.id = 'themeToggle';
    themeToggle.className = 'theme-toggle';
    themeToggle.setAttribute('aria-label', 'Toggle Theme');
    themeToggle.innerHTML = '<span class="material-icons">dark_mode</span>';
    footerControls.insertBefore(themeToggle, footerControls.firstChild);
    
    // Attach event listener immediately
    themeToggle.addEventListener('click', handleThemeToggle);
  }

  // Update datetime immediately and then every second
  updateDateTime();
  setInterval(updateDateTime, 1000);
}

function initializeSignalPlayButton() {
  const signalPlayBtn = document.getElementById('signalPlayBtn');
  if (!signalPlayBtn) return;

  let isPlaying = false;
  let signalInterval = null;

  signalPlayBtn.addEventListener('click', () => {
    if (isPlaying) {
      // Stop playing
      isPlaying = false;
      signalPlayBtn.classList.remove('playing');
      signalPlayBtn.innerHTML = '<span class="material-icons">play_arrow</span>';
      
      if (signalInterval) {
        clearInterval(signalInterval);
        signalInterval = null;
      }
      
      // Stop cartoon playback
      if (window.workingNostalgia) {
        window.workingNostalgia.pause();
      }
      
      // Reset signal bar
      const signalBar = document.getElementById('signalBar');
      if (signalBar) {
        signalBar.style.width = '0%';
      }
      
      const signalStatus = document.getElementById('signalStatus');
      if (signalStatus) {
        signalStatus.textContent = 'STOPPED';
        signalStatus.style.color = 'var(--clr-muted)';
      }
    } else {
      // Start playing
      isPlaying = true;
      signalPlayBtn.classList.add('playing');
      signalPlayBtn.innerHTML = '<span class="material-icons">pause</span>';
      
      // Start cartoon playback
      if (window.workingNostalgia) {
        window.workingNostalgia.play();
      }
      
      // Start signal animation
      signalInterval = setInterval(() => {
        const signalBar = document.getElementById('signalBar');
        const signalStatus = document.getElementById('signalStatus');
        
        if (signalBar && signalStatus) {
          const intensity = Math.random() * 100;
          signalBar.style.width = `${intensity}%`;

          if (intensity > 50) {
            signalStatus.textContent = 'STREAMING';
            signalStatus.style.color = 'var(--clr-success)';
          } else {
            signalStatus.textContent = 'BUFFERING';
            signalStatus.style.color = 'var(--clr-accent)';
          }
        }
      }, 100);
    }
  });
}

function initializeSignalLibrary() {
  // Placeholder signal library removed - signals are now dynamically generated
  // This function is kept for backward compatibility but does nothing
}

/* ================================================================
 *  5️⃣  OPENING MODAL HANDLER
 * ================================================================ */
function handleOpeningModal() {
  if (!dom.openingModal) return;

  // Close opening modal function
  function closeOpeningModal() {
    dom.openingModal.classList.remove('is-open');
    dom.body.style.overflow = '';
    console.log('Opening modal closed');
  }

  // Close button event
  if (dom.closeOpeningModalBtn) {
    dom.closeOpeningModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeOpeningModal();
    });
  }

  // Keyboard event - listen to all keydown events
  document.addEventListener('keydown', (e) => {
    e.preventDefault();
    closeOpeningModal();
  }, { once: true });
  
  // Click event - listen to clicks anywhere on the modal
  dom.openingModal.addEventListener('click', (e) => {
    e.preventDefault();
    closeOpeningModal();
  }, { once: true });
}

function setupCollapsibleHeadings() {
  // Get all tile titles
  const tileTitles = document.querySelectorAll('.tile-title');
  
  tileTitles.forEach(title => {
    // Make them open by default
    title.classList.add('open');
    
    // Add click handler
    title.addEventListener('click', () => {
      const tile = title.closest('.tile');
      const tileList = tile.querySelector('.tile-list');
      
      if (tileList) {
        const isOpen = title.classList.contains('open');
        
        if (isOpen) {
          title.classList.remove('open');
          tileList.style.display = 'none';
  } else {
          title.classList.add('open');
          tileList.style.display = 'block';
        }
      }
    });
  });
}

/* ================================================================
 *  6️⃣  INITIALIZATION
 * ================================================================ */
function init() {
  console.log('Research Radio v1.0 - Initializing...');
  console.log('Database loaded:', db);

  // Initialize theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  if (savedTheme === 'dark') {
    dom.body.classList.add('dark-mode');
  } else {
    dom.body.classList.add('light-mode');
  }

  // Render content first
  renderJournalEntries();
  renderProjects();
  renderCurrentInput();
  renderListening();
  
  // Setup collapsible headings
  setupCollapsibleHeadings();

  // Handle opening modal after everything is rendered
  setTimeout(() => {
    handleOpeningModal();
    
    // Opening modal doesn't need signal - only journals do
  }, 100);
  
  // Setup event listeners
  if (dom.journalList) {
    dom.journalList.addEventListener('click', handleJournalClick);
  }
  
  // Projects use default link behavior, no event listener needed
  
  if (dom.closeModalBtn) {
    dom.closeModalBtn.addEventListener('click', closeModal);
  }
  
  if (dom.modal) {
    dom.modal.addEventListener('click', (e) => {
      if (e.target === dom.modal) {
        closeModal();
      }
    });
  }
  
  if (dom.sensorControl) {
    const button = dom.sensorControl.querySelector('button');
    if (button) {
      button.addEventListener('click', handleSensorToggle);
    }
  }
  
  // Theme toggle event listener is now attached immediately in initializeDateTimeLocation
  
  // Sensor modal close button
  if (dom.closeSensorModalBtn) {
    dom.closeSensorModalBtn.addEventListener('click', closeSensorModal);
  }
  
  // Effect buttons
  document.querySelectorAll('.effect-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (window.SensorControls) {
        window.SensorControls.handleEffectChange(e.target.dataset.effect);
      }
    });
  });
  
  // Cycle effects button
  if (dom.cycleEffectsBtn) {
    dom.cycleEffectsBtn.addEventListener('click', () => {
      if (window.SensorControls) {
        window.SensorControls.handleCycleEffects();
      }
    });
  }
  
  // Clear effects button
  const clearEffectsBtn = document.getElementById('clearEffects');
  if (clearEffectsBtn) {
    clearEffectsBtn.addEventListener('click', () => {
      if (window.SensorControls) {
        window.SensorControls.clearAllEffects();
      }
    });
  }
  
  // Effect parameter sliders
  if (window.SensorEffects) {
    window.SensorEffects.initializeEffectParameters();
  }
  
  // Download buttons for webcam feeds
  document.querySelectorAll('.download-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const camId = e.target.closest('.download-btn').dataset.cam;
      if (window.SensorControls) {
        window.SensorControls.downloadWebcamFrame(camId);
      }
    });
  });
  
  // Computer Vision controls
  document.querySelectorAll('.cv-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cvType = e.target.closest('.cv-btn').dataset.cv;
      if (window.SensorControls) {
        window.SensorControls.toggleComputerVision(cvType);
      }
    });
  });
  
  // Download controls
  document.querySelectorAll('.download-btn-raw').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Download raw frame
      if (window.SensorControls) {
        window.SensorControls.downloadWebcamFrame(1, false);
      }
    });
  });
  
  document.querySelectorAll('.download-btn-processed').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Download processed frame
      if (window.SensorControls) {
        window.SensorControls.downloadWebcamFrame(1, true);
      }
    });
  });
  
  // Project Nostalgia is now handled by the advanced engine
  // No manual initialization needed - it runs automatically
  
        // Initialize signal player
        initializeSignalPlayer();
        
        // Initialize datetime and location
        initializeDateTimeLocation();
        
        // Initialize signal play button (after signal player is created)
    setTimeout(() => {
          initializeSignalPlayButton();
        }, 100);
  
  // Initialize signal library rotation
  initializeSignalLibrary();
  
  // Initialize admin system
  setupAdminEventListeners();
  document.addEventListener('keydown', handleAdminKeyPress);
  
  // Initialize game fullscreen button
  initializeGameFullscreen();
  
  // Theme initialization is handled in the init() function above
  
  // Initialize live data
  if (dom.liveDataComponent) {
    dom.liveDataComponent.textContent = 'SENSOR/FX: OFFLINE';
  }
  
  console.log('Research Radio v1.0 - Ready');
}

/* ================================================================
 *  9️⃣  GAME FULLSCREEN FUNCTIONALITY
 * ================================================================ */
function initializeGameFullscreen() {
  const fullscreenBtn = document.getElementById('game-fullscreen-btn');
  const gameContainer = document.querySelector('.game-container');
  const gameIframe = document.getElementById('game-iframe');
  
  if (!fullscreenBtn || !gameContainer) return;
  
  let isFullscreen = false;
  
  fullscreenBtn.addEventListener('click', () => {
    if (!isFullscreen) {
      // Enter fullscreen
      gameContainer.classList.add('fullscreen');
      fullscreenBtn.querySelector('.material-icons').textContent = 'fullscreen_exit';
      isFullscreen = true;
      
      // Try native fullscreen API
      if (gameContainer.requestFullscreen) {
        gameContainer.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else if (gameContainer.webkitRequestFullscreen) {
        gameContainer.webkitRequestFullscreen();
      }
    } else {
      // Exit fullscreen
      gameContainer.classList.remove('fullscreen');
      fullscreenBtn.querySelector('.material-icons').textContent = 'fullscreen';
      isFullscreen = false;
      
      // Exit native fullscreen
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(err => {
          console.log('Exit fullscreen failed:', err);
        });
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  });
  
  // Listen for ESC key to exit fullscreen
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      gameContainer.classList.remove('fullscreen');
      fullscreenBtn.querySelector('.material-icons').textContent = 'fullscreen';
      isFullscreen = false;
    }
  });
  
  document.addEventListener('webkitfullscreenchange', () => {
    if (!document.webkitFullscreenElement) {
      gameContainer.classList.remove('fullscreen');
      fullscreenBtn.querySelector('.material-icons').textContent = 'fullscreen';
      isFullscreen = false;
    }
  });
}

/* ================================================================
 *  8️⃣  HIDDEN ADMIN SYSTEM
 * ================================================================ */
let adminKeySequence = [];
let adminKeyPattern = ['KeyA', 'KeyD', 'KeyM', 'KeyI', 'KeyN']; // "ADMIN"
let isAdminOpen = false;

function handleAdminKeyPress(e) {
  adminKeySequence.push(e.code);
  
  // Keep only the last 5 keys
  if (adminKeySequence.length > adminKeyPattern.length) {
    adminKeySequence.shift();
  }
  
  // Check if sequence matches
  if (adminKeySequence.length === adminKeyPattern.length) {
    const matches = adminKeySequence.every((key, index) => key === adminKeyPattern[index]);
    if (matches) {
      toggleAdmin();
      adminKeySequence = []; // Reset sequence
    }
  }
}

function toggleAdmin() {
  const adminModal = document.getElementById('adminModal');
  if (!adminModal) return;
  
  isAdminOpen = !isAdminOpen;
  
  if (isAdminOpen) {
    adminModal.style.display = 'flex';
    adminModal.classList.add('is-open');
    dom.body.style.overflow = 'hidden';
    loadAdminData();
    } else {
    adminModal.classList.remove('is-open');
    setTimeout(() => {
      adminModal.style.display = 'none';
      dom.body.style.overflow = '';
    }, 300);
  }
}

function loadAdminData() {
  // Load journal entries
  const journalList = document.getElementById('journal-list-admin');
  if (journalList) {
    journalList.innerHTML = db.journalEntries.map(entry => `
      <div class="admin-list-item">
        <div class="admin-list-item-content">
          <div class="admin-list-item-title">${entry.title}</div>
          <div class="admin-list-item-meta">${entry.date} • ${entry.summary.substring(0, 50)}...</div>
        </div>
        <div class="admin-list-item-actions">
          <button class="admin-btn-small" onclick="editJournal('${entry.id}')">Edit</button>
          <button class="admin-btn-small delete" onclick="deleteJournal('${entry.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  }
  
  // Load current inputs
  const inputList = document.getElementById('input-list-admin');
  if (inputList) {
    inputList.innerHTML = db.currentInput.map((item, index) => `
      <div class="admin-list-item">
        <div class="admin-list-item-content">
          <div class="admin-list-item-title">${item.title}</div>
          <div class="admin-list-item-meta">${item.category} • ${item.note.substring(0, 50)}...</div>
        </div>
        <div class="admin-list-item-actions">
          <button class="admin-btn-small" onclick="editInput(${index})">Edit</button>
          <button class="admin-btn-small delete" onclick="deleteInput(${index})">Delete</button>
        </div>
      </div>
    `).join('');
  }
  
  // Load projects
  const projectList = document.getElementById('project-list-admin');
  if (projectList) {
    projectList.innerHTML = db.projects.map((project, index) => `
      <div class="admin-list-item">
        <div class="admin-list-item-content">
          <div class="admin-list-item-title">${project.title}</div>
          <div class="admin-list-item-meta">${project.note.substring(0, 50)}...</div>
        </div>
        <div class="admin-list-item-actions">
          <button class="admin-btn-small" onclick="editProject(${index})">Edit</button>
          <button class="admin-btn-small delete" onclick="deleteProject(${index})">Delete</button>
        </div>
      </div>
    `).join('');
  }
}

function setupAdminEventListeners() {
  // Admin tab switching
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const targetTab = e.target.dataset.tab;
      
      // Remove active from all tabs and panels
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
      
      // Add active to clicked tab and corresponding panel
      e.target.classList.add('active');
      document.getElementById(`admin-${targetTab}`).classList.add('active');
    });
  });
  
  // Journal form
  const journalForm = document.getElementById('journal-form');
  if (journalForm) {
    journalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const newEntry = {
        id: `j-${Date.now()}`,
        date: formData.get('date'),
        title: formData.get('title'),
        summary: formData.get('summary')
      };
      
      db.journalEntries.unshift(newEntry);
      loadAdminData();
      renderJournalEntries(); // Update main site
      e.target.reset();
    });
  }
  
  // Input form
  const inputForm = document.getElementById('input-form');
  if (inputForm) {
    inputForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const newInput = {
        category: formData.get('category'),
        title: formData.get('title'),
        note: formData.get('note'),
        link: formData.get('link') || null
      };
      
      db.currentInput.unshift(newInput);
      loadAdminData();
      renderCurrentInput(); // Update main site
      e.target.reset();
    });
  }
  
  // Project form
  const projectForm = document.getElementById('project-form');
  if (projectForm) {
    projectForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const newProject = {
        title: formData.get('title'),
        href: formData.get('href'),
        note: formData.get('note')
      };
      
      db.projects.unshift(newProject);
      loadAdminData();
      renderProjects(); // Update main site
      e.target.reset();
    });
  }
  
  // Save database button
  const saveBtn = document.getElementById('save-database');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      try {
        // Show loading state
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;
        
        // Save database using database manager
        const success = await window.databaseManager.saveDatabase(window.db);
        
        if (success) {
          alert('✅ Database saved successfully!\n\nIf using the download method:\n1. Download the database.js file\n2. Replace Research-Radio/src/content/database.js with the downloaded file\n3. Refresh your site to see changes');
    } else {
          alert('❌ Failed to save database. Please try again.');
        }
      } catch (error) {
        console.error('Save error:', error);
        alert('❌ Error saving database: ' + error.message);
      } finally {
        // Reset button state
        saveBtn.textContent = 'Save Database';
        saveBtn.disabled = false;
      }
    });
  }
  
  // Reload database button
  const reloadBtn = document.getElementById('reload-database');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      loadAdminData();
      renderJournalEntries();
      renderProjects();
      renderCurrentInput();
    });
  }
  
  // Close admin modal
  const closeBtn = document.getElementById('closeAdminModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      toggleAdmin();
    });
  }
}

// Admin functions (global scope for onclick handlers)
window.editJournal = function(id) {
  const entry = db.journalEntries.find(e => e.id === id);
  if (entry) {
    document.getElementById('journal-title').value = entry.title;
    document.getElementById('journal-date').value = entry.date;
    document.getElementById('journal-summary').value = entry.summary;
    // Scroll to form
    document.getElementById('admin-journals').scrollIntoView();
  }
};

window.deleteJournal = function(id) {
  if (confirm('Are you sure you want to delete this journal entry?')) {
    db.journalEntries = db.journalEntries.filter(e => e.id !== id);
    loadAdminData();
    renderJournalEntries();
  }
};

window.editInput = function(index) {
  const item = db.currentInput[index];
  if (item) {
    document.getElementById('input-category').value = item.category;
    document.getElementById('input-title').value = item.title;
    document.getElementById('input-note').value = item.note;
    document.getElementById('input-link').value = item.link || '';
    // Scroll to form
    document.getElementById('admin-inputs').scrollIntoView();
  }
};

window.deleteInput = function(index) {
  if (confirm('Are you sure you want to delete this current input?')) {
    db.currentInput.splice(index, 1);
    loadAdminData();
    renderCurrentInput();
  }
};

window.editProject = function(index) {
  const project = db.projects[index];
  if (project) {
    document.getElementById('project-title').value = project.title;
    document.getElementById('project-href').value = project.href;
    document.getElementById('project-note').value = project.note;
    // Scroll to form
    document.getElementById('admin-projects').scrollIntoView();
  }
};

window.deleteProject = function(index) {
  if (confirm('Are you sure you want to delete this project?')) {
    db.projects.splice(index, 1);
    loadAdminData();
    renderProjects();
  }
};

/* ================================================================
 *  7️⃣  STARTUP
 * ================================================================ */
document.addEventListener('DOMContentLoaded', init);


