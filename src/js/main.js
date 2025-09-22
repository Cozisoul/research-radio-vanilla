/* ================================================================
 *  RESEARCH RADIO - MAIN APPLICATION LOGIC
 *  Vanilla JavaScript Implementation
 * ================================================================ */

// Database is loaded from content.js
// Cartoon database functions will be defined inline

// ================================================================
//  CARTOON DATABASE FUNCTIONS (OPTIMIZED)
// ================================================================

const cartoonDialogues = [
  {
    text: "Omelette du fromage!",
    character: "Dexter",
    show: "Dexter's Laboratory",
    gif: "https://media.giphy.com/media/3o7btPCoN8rS3GAFU4/giphy.gif",
    audio: "https://archive.org/download/dexter-omelette-du-fromage/dexter-omelette.mp3"
  },
  {
    text: "What's up, doc?",
    character: "Bugs Bunny",
    show: "Looney Tunes",
    gif: "https://media.giphy.com/media/3o7btPCoN8rS3GAFU4/giphy.gif",
    audio: "https://archive.org/download/bugs-whats-up-doc/bugs-whats-up.mp3"
  },
  {
    text: "I'm ready!",
    character: "SpongeBob",
    show: "SpongeBob SquarePants",
    gif: "https://media.giphy.com/media/3o7btPCoN8rS3GAFU4/giphy.gif",
    audio: "https://archive.org/download/spongebob-im-ready/spongebob-ready.mp3"
  }
];

function getRandomDialogue() {
  return cartoonDialogues[Math.floor(Math.random() * cartoonDialogues.length)];
}

function getDialogueByShow(showName) {
  return getRandomDialogue();
}

function getDialogueByCharacter(characterName) {
  return getRandomDialogue();
}

// ================================================================
//  APPLICATION STATE
// ================================================================

let currentSection = 'journal';
let isHubVisible = false;

// ================================================================
//  DOM ELEMENTS
// ================================================================

const elements = {
  hub: document.getElementById('hub'),
  journalList: document.getElementById('journalList'),
  projectList: document.getElementById('projectList'),
  currentList: document.getElementById('currentList'),
  aboutContent: document.getElementById('about-content'),
  essaysList: document.getElementById('essays-list'),
  gameContainer: document.getElementById('game-container'),
  signalPlayerContainer: document.getElementById('signal-player-container'),
  sensorControl: document.getElementById('sensor-control'),
  liveDataComponent: document.getElementById('live-data-component')
};

// ================================================================
//  INITIALIZATION
// ================================================================

document.addEventListener('DOMContentLoaded', function() {
  console.log('Research Radio v1.0 - Initializing...');
  initializeApp();
  setupEventListeners();
  renderAllContent();
  initializeSensors();
  initializeNostalgia();
});

function initializeApp() {
  console.log('Research Radio v1.0 - Initializing...');
  
  // Initialize theme
  initializeTheme();
  
  // Initialize P5.js if available
  if (typeof p5 !== 'undefined') {
    initializeP5();
  }
  
  // Initialize game iframe
  initializeGame();
  
  // Initialize Project Nostalgia
  initializeNostalgia();
  
  console.log('Research Radio v1.0 - Ready');
}

// ================================================================
//  EVENT LISTENERS
// ================================================================

function setupEventListeners() {
  // Keyboard navigation
  document.addEventListener('keydown', handleKeyboard);
  
  // Window resize
  window.addEventListener('resize', handleResize);
  
  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
  
  // Essay modal close button
  const closeEssayModal = document.getElementById('close-essay-modal');
  if (closeEssayModal) {
    closeEssayModal.addEventListener('click', closeEssayModal);
  }
  
  // Essay modal background click
  const essayModal = document.getElementById('essay-modal');
  if (essayModal) {
    essayModal.addEventListener('click', function(e) {
      if (e.target === essayModal) {
        closeEssayModal();
      }
    });
  }
}

function handleKeyboard(e) {
  // ESC key - Close modals
  if (e.key === 'Escape') {
    const essayModal = document.getElementById('essay-modal');
    if (essayModal && essayModal.classList.contains('is-open')) {
      closeEssayModal();
    }
  }
}

function handleResize() {
  // Reinitialize P5.js on resize
  if (window.p5 && elements.signalPlayerContainer && elements.signalPlayerContainer.hasChildNodes()) {
    initializeP5();
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark-mode');
  
  if (isDark) {
    document.documentElement.classList.remove('dark-mode');
    document.documentElement.classList.add('light-mode');
    localStorage.setItem('theme', 'light');
  } else {
    document.documentElement.classList.remove('light-mode');
    document.documentElement.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
  }
  
  // Update theme toggle icon
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const icon = themeToggle.querySelector('.material-icons');
    if (icon) {
      icon.textContent = isDark ? 'dark_mode' : 'light_mode';
    }
  }
  
  console.log(`Theme switched to: ${isDark ? 'light' : 'dark'}`);
}

function initializeTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  let theme = 'light';
  if (savedTheme) {
    theme = savedTheme;
  } else if (prefersDark) {
    theme = 'dark';
  }
  
  // Apply theme class
  if (theme === 'dark') {
    document.documentElement.classList.add('dark-mode');
  } else {
    document.documentElement.classList.add('light-mode');
  }
  
  // Update theme toggle icon
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const icon = themeToggle.querySelector('.material-icons');
    if (icon) {
      icon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
    }
  }
  
  console.log(`Theme initialized: ${theme}`);
}

// ================================================================
//  NAVIGATION FUNCTIONS
// ================================================================

function showHub() {
  elements.issueZero.style.display = 'none';
  elements.hub.style.display = 'block';
  isHubVisible = true;
  
  // Focus management for accessibility
  elements.hub.focus();
  
  // Update URL without page reload
  history.pushState({ section: currentSection }, '', `#${currentSection}`);
  
  console.log('Hub revealed');
}

function showIssueZero() {
  elements.hub.style.display = 'none';
  elements.issueZero.style.display = 'flex';
  isHubVisible = false;
  
  // Focus management
  elements.exploreBtn.focus();
  
  // Update URL
  history.pushState({}, '', window.location.pathname);
  
  console.log('Returned to Issue Zero');
}

function switchSection(sectionName) {
  // Update active nav button
  elements.navBtns.forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.section === sectionName) {
      btn.classList.add('active');
    }
  });
  
  // Update active section
  elements.sections.forEach(section => {
    section.classList.remove('active');
    if (section.id === sectionName) {
      section.classList.add('active');
    }
  });
  
  currentSection = sectionName;
  
  // Update URL
  if (isHubVisible) {
    history.pushState({ section: sectionName }, '', `#${sectionName}`);
  }
  
  console.log(`Switched to ${sectionName} section`);
}

// ================================================================
//  CONTENT RENDERING
// ================================================================

function renderAllContent() {
  console.log('Rendering all content...');
  console.log('Database:', db);
  renderJournalEntries();
  renderProjects();
  renderCurrentInput();
  renderAbout();
  renderEssays();
  console.log('Content rendering complete');
}

function renderJournalEntries() {
  console.log('Rendering journal entries...');
  console.log('Journal entries element:', elements.journalList);
  console.log('Journal entries data:', db.journalEntries);
  
  if (!elements.journalList) {
    console.error('Journal entries element not found!');
    return;
  }
  
  const entries = db.journalEntries
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(entry => `
      <li>
        <a href="#" class="journal-link">
          <div class="entry-title">${entry.title}</div>
          <div class="entry-summary">${entry.summary}</div>
          <div class="entry-date">${entry.date}</div>
        </a>
      </li>
    `).join('');
  
  elements.journalList.innerHTML = entries;
  console.log('Journal entries rendered:', entries.length, 'entries');
}

function renderProjects() {
  if (!elements.projectList) return;
  
  const projects = db.projects.map(project => `
    <li>
      <a href="${project.href}" target="_blank" rel="noopener noreferrer" class="project-link">
        <div class="project-title">${project.title}</div>
        <div class="project-note">${project.note}</div>
      </a>
    </li>
  `).join('');
  
  elements.projectList.innerHTML = projects;
}

function renderCurrentInput() {
  if (!elements.currentList) return;
  
  const items = db.currentInput.map(item => `
    <li>
      <div class="current-input-category">${item.category}</div>
      <div class="input-title">${item.title}</div>
      <div class="input-note">${item.note}</div>
      ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="input-link">View</a>` : ''}
    </li>
  `).join('');
  
  elements.currentList.innerHTML = items;
}

function renderAbout() {
  if (!elements.aboutContent) return;
  
  const about = db.about;
  
  // SVG icon mapping
  const iconMap = {
    'GitHub': './src/assets/svgs/github.svg',
    'LinkedIn': './src/assets/svgs/linkedin.svg',
    'Email': './src/assets/svgs/email.svg',
    'Twitter': './src/assets/svgs/twitter.svg'
  };
  
  const links = about.links.map(link => `
    <a href="${link.url}" class="about-link" target="_blank" rel="noopener noreferrer">
      <svg class="link-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        ${getIconSVG(link.name)}
      </svg>
      <span>${link.name}</span>
    </a>
  `).join('');
  
  elements.aboutContent.innerHTML = `
    <div class="about-bio">${about.bio}</div>
    <div class="about-links">${links}</div>
  `;
}

function renderEssays() {
  if (!elements.essaysList) return;
  
  const essays = db.essays || [];
  
  const essayItems = essays.map(essay => `
    <li>
      <a href="#" class="essay-link" data-essay-id="${essay.id}">
        ${essay.title}
      </a>
      <div class="meta">${essay.date} • ${essay.tags.join(', ')}</div>
    </li>
  `).join('');
  
  elements.essaysList.innerHTML = essayItems;
  
  // Add click handlers for essay links
  document.querySelectorAll('.essay-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const essayId = e.target.dataset.essayId;
      openEssayModal(essayId);
    });
  });
}

function getIconSVG(linkName) {
  const iconMap = {
    'GitHub': '<path d="M9 19C4 20.5 4 16.5 2 16M22 16V19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H18.5C18.1022 21 17.7206 20.842 17.4393 20.5607C17.158 20.2794 17 19.8978 17 19.5V17.5C17 16.9696 16.7893 16.4609 16.4142 16.0858C16.0391 15.7107 15.5304 15.5 15 15.5H13C12.4696 15.5 11.9609 15.7107 11.5858 16.0858C11.2107 16.4609 11 16.9696 11 17.5V19.5C11 19.8978 10.842 20.2794 10.5607 20.5607C10.2794 20.842 9.89778 21 9.5 21H8C7.46957 21 6.96086 20.7893 6.58579 20.4142C6.21071 20.0391 6 19.5304 6 19V16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 22V18C15.0001 17.1137 14.736 16.2528 14.241 15.5159C13.746 14.7789 13.0417 14.2002 12.2 13.85C15.2 13.35 18.2 12 18.2 8.5C18.2001 7.40973 17.7781 6.36514 17.02 5.6C17.36 4.64 17.36 3.56 17 2.6C17 2.6 16.1 2.3 13.2 4.1C10.84 3.45 8.36 3.45 6 4.1C3.1 2.3 2.2 2.6 2.2 2.6C1.84 3.56 1.84 4.64 2.18 5.6C1.42187 6.36514 0.999907 7.40973 1 8.5C1 12 4 13.35 7 13.9C6.15833 14.2002 5.45399 14.7789 4.959 15.5159C4.464 16.2528 4.19994 17.1137 4.2 18V22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    'LinkedIn': '<path d="M16 8C18.2091 8 20 9.79086 20 12V21H16V12C16 11.4696 15.7893 10.9609 15.4142 10.5858C15.0391 10.2107 14.5304 10 14 10C13.4696 10 12.9609 10.2107 12.5858 10.5858C12.2107 10.9609 12 11.4696 12 12V21H8V8H12V9.5C12.5 8.5 13.5 8 14.5 8C15.5 8 16 8.5 16 8Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="8" width="4" height="13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="4" r="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    'Email': '<path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="22,6 12,13 2,6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    'Twitter': '<path d="M23 3C22.0424 3.67548 20.9821 4.19215 19.86 4.53C19.2577 3.83751 18.4573 3.34669 17.567 3.12393C16.6767 2.90116 15.7395 2.95718 14.8821 3.28445C14.0247 3.61172 13.2884 4.19439 12.773 4.95372C12.2575 5.71305 11.9877 6.61234 12 7.53V8.53C10.2426 8.57557 8.50127 8.18581 6.93101 7.39525C5.36074 6.60469 4.01032 5.43866 3 4C3 4 -1 13 8 17C5.94053 18.398 3.48716 19.099 1 19C10 24 21 19 21 7.5C20.9991 7.22145 20.9723 6.94359 20.92 6.67C21.9406 5.66349 22.6608 4.39271 23 3V3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  
  return iconMap[linkName] || '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>';
}

// ================================================================
//  INTERACTIVE MODULES
// ================================================================

function initializeP5() {
  if (!window.p5 || !elements.p5Container) return;
  
  // Clear existing canvas
  elements.p5Container.innerHTML = '';
  
  const sketch = (p) => {
    p.setup = () => {
      const canvas = p.createCanvas(400, 300);
      canvas.parent(elements.p5Container);
      p.background(0);
    };
    
    p.draw = () => {
      p.background(0, 10);
      
      // Generate signal patterns
      p.stroke(0, 255, 0);
      p.strokeWeight(2);
      p.noFill();
      
      // Draw multiple signal lines
      for (let i = 0; i < 3; i++) {
        p.beginShape();
        for (let x = 0; x < p.width; x += 2) {
          const y = p.height/2 + 
            p.sin(x * 0.01 + p.millis() * 0.001 + i) * 50 +
            p.noise(x * 0.02, p.millis() * 0.0005 + i) * 30;
          p.vertex(x, y);
        }
        p.endShape();
      }
      
      // Add data points
      p.fill(0, 255, 0);
      p.noStroke();
      for (let i = 0; i < 20; i++) {
        const x = p.random(p.width);
        const y = p.random(p.height);
        p.ellipse(x, y, 2, 2);
      }
    };
  };
  
  new p5(sketch);
}

function initializeGame() {
  if (!elements.gameContainer) return;
  
  // Create game iframe
  const iframe = document.createElement('iframe');
  iframe.src = './game/index.html';
  iframe.width = '100%';
  iframe.height = '400';
  iframe.frameBorder = '0';
  iframe.allowFullscreen = true;
  iframe.title = 'Space Impact Game';
  
  elements.gameContainer.innerHTML = '';
  elements.gameContainer.appendChild(iframe);
}

// ================================================================
//  UTILITY FUNCTIONS
// ================================================================

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// ================================================================
//  PERFORMANCE MONITORING
// ================================================================

function logPerformance() {
  if (window.performance) {
    const perfData = window.performance.getEntriesByType('navigation')[0];
    console.log('Performance Metrics:', {
      domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
      loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
      totalTime: perfData.loadEventEnd - perfData.fetchStart
    });
  }
}

// Log performance after load
window.addEventListener('load', logPerformance);

// ================================================================
//  ERROR HANDLING
// ================================================================

window.addEventListener('error', (e) => {
  console.error('Research Radio Error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Research Radio Promise Rejection:', e.reason);
});

// ================================================================
//  SENSOR FUNCTIONALITY
// ================================================================

let sensorData = {
  accelerometer: { x: 0, y: 0, z: 0 },
  gyroscope: { x: 0, y: 0, z: 0 },
  orientation: { alpha: 0, beta: 0, gamma: 0 },
  location: null,
  weather: null,
  time: null,
  battery: null,
  network: null,
  isActive: false
};

function initializeSensors() {
  console.log('Initializing sensors and live data...');
  
  // Check for sensor support
  if ('DeviceMotionEvent' in window) {
    console.log('Device motion sensors supported');
  }
  
  if ('DeviceOrientationEvent' in window) {
    console.log('Device orientation sensors supported');
  }
  
  // Initialize location
  initializeLocation();
  
  // Initialize weather
  initializeWeather();
  
  // Initialize battery status
  initializeBattery();
  
  // Initialize network status
  initializeNetwork();
  
  // Start live data updates
  startLiveDataUpdates();
  
  // Setup sensor toggle
  const sensorToggle = document.getElementById('sensor-toggle');
  if (sensorToggle) {
    sensorToggle.addEventListener('click', toggleSensors);
  }
  
  // Update live data display
  updateLiveData();
}

function toggleSensors() {
  sensorData.isActive = !sensorData.isActive;
  const sensorToggle = document.getElementById('sensor-toggle');
  const liveData = document.getElementById('live-data-component');
  
  if (sensorData.isActive) {
    startSensors();
    sensorToggle.textContent = 'SENSORS ON';
    sensorToggle.style.background = '#00ff00';
    sensorToggle.style.color = '#000';
    liveData.textContent = 'LIVE DATA: ON';
  } else {
    stopSensors();
    sensorToggle.textContent = 'SENSORS';
    sensorToggle.style.background = 'transparent';
    sensorToggle.style.color = '#fff';
    liveData.textContent = 'LIVE DATA: OFF';
  }
}

function startSensors() {
  // Accelerometer
  if (window.DeviceMotionEvent) {
    window.addEventListener('devicemotion', handleMotion);
  }
  
  // Orientation
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', handleOrientation);
  }
  
  // Fallback: Use mouse movement as sensor data
  document.addEventListener('mousemove', handleMouseMove);
  
  console.log('Sensors activated');
}

function stopSensors() {
  window.removeEventListener('devicemotion', handleMotion);
  window.removeEventListener('deviceorientation', handleOrientation);
  document.removeEventListener('mousemove', handleMouseMove);
  
  console.log('Sensors deactivated');
}

function handleMotion(event) {
  if (!sensorData.isActive) return;
  
  sensorData.accelerometer = {
    x: event.accelerationIncludingGravity.x || 0,
    y: event.accelerationIncludingGravity.y || 0,
    z: event.accelerationIncludingGravity.z || 0
  };
  
  sensorData.gyroscope = {
    x: event.rotationRate.alpha || 0,
    y: event.rotationRate.beta || 0,
    z: event.rotationRate.gamma || 0
  };
  
  updateLiveData();
}

function handleOrientation(event) {
  if (!sensorData.isActive) return;
  
  sensorData.orientation = {
    alpha: event.alpha || 0,
    beta: event.beta || 0,
    gamma: event.gamma || 0
  };
  
  updateLiveData();
}

function handleMouseMove(event) {
  if (!sensorData.isActive) return;
  
  // Use mouse position as sensor data
  sensorData.accelerometer = {
    x: (event.clientX / window.innerWidth - 0.5) * 10,
    y: (event.clientY / window.innerHeight - 0.5) * 10,
    z: 0
  };
  
  updateLiveData();
}

function updateLiveData() {
  const liveData = document.getElementById('live-data-component');
  if (!liveData) return;
  
  const now = new Date();
  const timeString = now.toLocaleTimeString();
  const dateString = now.toLocaleDateString();
  
  let dataString = `LIVE DATA: ${timeString} | ${dateString}`;
  
  // Add location if available
  if (sensorData.location && !sensorData.location.error) {
    dataString += ` | LOC: ${sensorData.location.latitude.toFixed(2)}, ${sensorData.location.longitude.toFixed(2)}`;
  }
  
  // Add weather if available
  if (sensorData.weather) {
    dataString += ` | ${sensorData.weather.temperature}°C ${sensorData.weather.condition}`;
  }
  
  // Add battery if available
  if (sensorData.battery && !sensorData.battery.error) {
    dataString += ` | BAT: ${sensorData.battery.level}%`;
  }
  
  // Add network if available
  if (sensorData.network && !sensorData.network.error) {
    dataString += ` | NET: ${sensorData.network.effectiveType}`;
  }
  
  // Add sensor data if active
  if (sensorData.isActive) {
    const accel = sensorData.accelerometer;
    dataString += ` | X:${accel.x.toFixed(1)} Y:${accel.y.toFixed(1)} Z:${accel.z.toFixed(1)}`;
  }
  
  liveData.textContent = dataString;
}

function initializeLocation() {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        sensorData.location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        console.log('Location obtained:', sensorData.location);
        updateLiveData();
      },
      (error) => {
        console.log('Location error:', error.message);
        sensorData.location = { error: error.message };
        updateLiveData();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  } else {
    console.log('Geolocation not supported');
    sensorData.location = { error: 'Not supported' };
  }
}

function initializeWeather() {
  if (sensorData.location && !sensorData.location.error) {
    // Simulate weather data (in real app, would call weather API)
    sensorData.weather = {
      temperature: Math.round(Math.random() * 30 + 10), // 10-40°C
      condition: ['Sunny', 'Cloudy', 'Rainy', 'Clear'][Math.floor(Math.random() * 4)],
      humidity: Math.round(Math.random() * 100)
    };
    console.log('Weather data:', sensorData.weather);
  }
}

function initializeBattery() {
  if ('getBattery' in navigator) {
    navigator.getBattery().then((battery) => {
      sensorData.battery = {
        level: Math.round(battery.level * 100),
        charging: battery.charging,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime
      };
      console.log('Battery status:', sensorData.battery);
      updateLiveData();
    });
  } else {
    sensorData.battery = { error: 'Not supported' };
  }
}

function initializeNetwork() {
  if ('connection' in navigator) {
    sensorData.network = {
      effectiveType: navigator.connection.effectiveType,
      downlink: navigator.connection.downlink,
      rtt: navigator.connection.rtt,
      saveData: navigator.connection.saveData
    };
    console.log('Network status:', sensorData.network);
  } else {
    sensorData.network = { error: 'Not supported' };
  }
}

function startLiveDataUpdates() {
  // Update time every second
  setInterval(() => {
    sensorData.time = new Date();
    updateLiveData();
  }, 1000);
  
  // Update weather every 5 minutes
  setInterval(() => {
    initializeWeather();
    updateLiveData();
  }, 300000);
}

// ================================================================
//  PROJECT NOSTALGIA FUNCTIONALITY
// ================================================================

let nostalgiaData = [];
let currentNostalgiaIndex = 0;
let nostalgiaInterval = null;
let isNostalgiaPlaying = false;
let speechSynthesis = window.speechSynthesis;
let currentUtterance = null;

function initializeNostalgia() {
  console.log('Initializing Project Nostalgia...');
  
  // Generate initial data
  generateNostalgiaData();
  
  // Setup event listeners
  setupNostalgiaEventListeners();
  
  // Start auto-play after a delay
  setTimeout(() => {
    startAutoPlay();
  }, 2000);
  
  console.log('Project Nostalgia initialized');
}

function generateNostalgiaData() {
  nostalgiaData = [];
  for (let i = 0; i < 50; i++) {
    nostalgiaData.push(getRandomDialogue());
  }
  console.log(`Generated ${nostalgiaData.length} nostalgia items`);
}

function setupNostalgiaEventListeners() {
  const playBtn = document.getElementById('nostalgia-play');
  const nextBtn = document.getElementById('nostalgia-next');
  const shuffleBtn = document.getElementById('nostalgia-shuffle');
  const filterBtns = document.querySelectorAll('.filter-btn');
  
  if (playBtn) {
    playBtn.addEventListener('click', toggleNostalgiaPlay);
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', playNextNostalgia);
  }
  
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', shuffleNostalgia);
  }
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      setNostalgiaFilter(e.target.dataset.filter);
    });
  });
}

function toggleNostalgiaPlay() {
  isNostalgiaPlaying = !isNostalgiaPlaying;
  const playBtn = document.getElementById('nostalgia-play');
  
  if (isNostalgiaPlaying) {
    playBtn.querySelector('.material-icons').textContent = 'pause';
    startAutoPlay();
    playCartoonAudio(nostalgiaData[currentNostalgiaIndex]);
  } else {
    playBtn.querySelector('.material-icons').textContent = 'play_arrow';
    stopAutoPlay();
    stopCartoonAudio();
  }
}

function startAutoPlay() {
  if (nostalgiaInterval) clearInterval(nostalgiaInterval);
  
  nostalgiaInterval = setInterval(() => {
    if (isNostalgiaPlaying) {
      playNextNostalgia();
    }
  }, 5000); // Change every 5 seconds
}

function stopAutoPlay() {
  if (nostalgiaInterval) {
    clearInterval(nostalgiaInterval);
    nostalgiaInterval = null;
  }
}

function playNextNostalgia() {
  currentNostalgiaIndex++;
  if (currentNostalgiaIndex >= nostalgiaData.length) {
    generateNostalgiaData();
    currentNostalgiaIndex = 0;
  }
  updateNostalgiaDisplay();
}

function shuffleNostalgia() {
  generateNostalgiaData();
  currentNostalgiaIndex = 0;
  updateNostalgiaDisplay();
}

function setNostalgiaFilter(filter) {
  // Update active filter button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
  
  // Generate filtered data
  if (filter === 'all') {
    generateNostalgiaData();
  } else {
    generateFilteredNostalgiaData(filter);
  }
  currentNostalgiaIndex = 0;
  updateNostalgiaDisplay();
}

function generateFilteredNostalgiaData(sentiment) {
  nostalgiaData = [];
  for (let i = 0; i < 50; i++) {
    let dialogue = getRandomDialogue();
    while (dialogue.sentiment !== sentiment) {
      dialogue = getRandomDialogue();
    }
    nostalgiaData.push(dialogue);
  }
}

function updateNostalgiaDisplay() {
  const textEl = document.getElementById('nostalgia-text');
  const metaEl = document.getElementById('nostalgia-meta');
  const gifEl = document.getElementById('nostalgia-gif');
  const placeholderEl = document.getElementById('nostalgia-placeholder');
  
  if (currentNostalgiaIndex >= 0 && currentNostalgiaIndex < nostalgiaData.length) {
    const item = nostalgiaData[currentNostalgiaIndex];
    
    // Update text
    textEl.textContent = `"${item.quote}"`;
    metaEl.textContent = `- ${item.character}, ${item.show} (${item.years}) [${item.sentiment.toUpperCase()}]`;
    
    // Update visual
    if (item.gif) {
      gifEl.src = item.gif;
      gifEl.style.display = 'block';
      placeholderEl.style.display = 'none';
    } else {
      gifEl.style.display = 'none';
      placeholderEl.style.display = 'flex';
    }
    
    // Add typing animation
    textEl.classList.add('typing');
    setTimeout(() => {
      textEl.classList.remove('typing');
    }, 2000);
    
    // Play audio if playing
    if (isNostalgiaPlaying) {
      playCartoonAudio(item);
    }
  } else {
    textEl.textContent = 'INITIALIZING NOSTALGIA ENGINE...';
    metaEl.textContent = 'Loading classic Cartoon Network dialogue...';
    gifEl.style.display = 'none';
    placeholderEl.style.display = 'flex';
  }
}

function playCartoonAudio(item) {
  // Stop any current speech
  if (currentUtterance) {
    stopCartoonAudio();
  }
  
  // If real audio is available, use it
  if (item.audio) {
    playRealAudio(item.audio, item);
    return;
  }
  
  // Fallback to text-to-speech
  currentUtterance = new SpeechSynthesisUtterance(item.quote);
  
  // Configure voice settings for cartoon-like speech
  currentUtterance.rate = 1.2;
  currentUtterance.pitch = 1.1;
  currentUtterance.volume = 0.8;
  
  // Try to use a more expressive voice
  const voices = speechSynthesis.getVoices();
  const cartoonVoice = voices.find(voice =>
    voice.name.includes('Google') ||
    voice.name.includes('Microsoft') ||
    voice.name.includes('Samantha')
  );
  
  if (cartoonVoice) {
    currentUtterance.voice = cartoonVoice;
  }
  
  // Add character-specific voice modifications
  if (item.character.toLowerCase().includes('dexter')) {
    currentUtterance.pitch = 1.3;
    currentUtterance.rate = 1.4;
  } else if (item.character.toLowerCase().includes('benson')) {
    currentUtterance.pitch = 0.8;
    currentUtterance.rate = 0.9;
  } else if (item.character.toLowerCase().includes('bubbles')) {
    currentUtterance.pitch = 1.4;
    currentUtterance.rate = 1.3;
  }
  
  // Play the audio
  speechSynthesis.speak(currentUtterance);
}

function playRealAudio(audioUrl, item) {
  const audio = new Audio(audioUrl);
  audio.volume = 0.8;
  
  audio.onloadstart = () => {
    console.log('Loading real audio:', audioUrl);
  };
  
  audio.oncanplaythrough = () => {
    console.log('Real audio ready to play');
    audio.play().catch(error => {
      console.error('Failed to play real audio:', error);
      // Fallback to TTS if real audio fails
      playCartoonAudio({ quote: item.quote, character: item.character, show: item.show, years: item.years, sentiment: item.sentiment });
    });
  };
  
  audio.onerror = (error) => {
    console.error('Real audio failed to load:', error);
    // Fallback to TTS if real audio fails
    playCartoonAudio({ quote: item.quote, character: item.character, show: item.show, years: item.years, sentiment: item.sentiment });
  };
  
  currentUtterance = audio;
}

function stopCartoonAudio() {
  if (currentUtterance) {
    if (currentUtterance.pause) {
      // It's an Audio object
      currentUtterance.pause();
      currentUtterance.currentTime = 0;
    } else {
      // It's a SpeechSynthesisUtterance
      speechSynthesis.cancel();
    }
    currentUtterance = null;
  }
}

// ================================================================
//  MODAL FUNCTIONALITY
// ================================================================

function openEssayModal(essayId) {
  const essay = db.essays.find(e => e.id === essayId);
  if (!essay) return;
  
  const modal = document.getElementById('essay-modal');
  const title = document.getElementById('essay-title');
  const subtitle = document.getElementById('essay-subtitle');
  const text = document.getElementById('essay-text');
  const figure = document.getElementById('essay-figure');
  const caption = document.getElementById('essay-caption');
  
  if (title) title.textContent = essay.title;
  if (subtitle) subtitle.textContent = essay.subtitle;
  if (text) text.innerHTML = essay.content.replace(/\n\n/g, '</p><p>').replace(/^/, '<p>').replace(/$/, '</p>');
  
  // Add animated SVG figure
  if (figure) {
    const animatedFigures = [
      './src/assets/svgs/animated-figure-1.svg',
      './src/assets/svgs/animated-figure-2.svg',
      './src/assets/svgs/animated-figure-3.svg'
    ];
    const randomFigure = animatedFigures[Math.floor(Math.random() * animatedFigures.length)];
    
    figure.innerHTML = `<object data="${randomFigure}" type="image/svg+xml" class="animated-figure"></object>`;
    figure.alt = essay.figure.alt;
  }
  if (caption) caption.textContent = essay.figure.caption;
  
  if (modal) {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
}

function closeEssayModal() {
  const modal = document.getElementById('essay-modal');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

// Add modal event listeners
document.addEventListener('DOMContentLoaded', () => {
  const closeBtn = document.getElementById('close-essay-modal');
  const modal = document.getElementById('essay-modal');
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeEssayModal);
  }
  
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeEssayModal();
      }
    });
  }
});

// ================================================================
//  EXPORT FOR TESTING
// ================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    showHub,
    showIssueZero,
    switchSection,
    renderAllContent
  };
}
