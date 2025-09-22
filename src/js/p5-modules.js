// P5.js Interactive Modules for Research Radio
// Signal visualization and interactive elements

let signalCanvas;
let signalGraphics;
let time = 0;
let amplitude = 0;
let frequency = 0.02;
let isAnimating = false;
let gameModal = null;
let isGameModalOpen = false;

// Initialize P5.js modules
function initP5Modules() {
  console.log('Initializing P5.js modules...');
  
  // Create signal visualization canvas
  if (document.getElementById('signal-canvas')) {
    signalCanvas = new p5(signalSketch, 'signal-canvas');
  }
  
  // Create game iframe
  createGameIframe();
  
  // Create modals
  createModals();
  
  // Start animation
  isAnimating = true;
}

// Signal visualization sketch
function signalSketch(p) {
  p.setup = function() {
    const canvas = p.createCanvas(400, 200);
    canvas.parent('signal-canvas');
    p.background(0);
    p.stroke(255);
    p.strokeWeight(2);
    p.noFill();
  };

  p.draw = function() {
    if (!isAnimating) return;
    
    p.background(0, 0, 0, 20); // Fade effect
    
    // Draw signal waveform
    p.beginShape();
    for (let x = 0; x < p.width; x += 2) {
      const y = p.height/2 + p.sin(x * frequency + time) * amplitude * 50;
      p.vertex(x, y);
    }
    p.endShape();
    
    // Draw data points
    p.fill(255);
    p.noStroke();
    for (let i = 0; i < 8; i++) {
      const x = (p.width / 8) * i + p.width / 16;
      const y = p.height/2 + p.sin(x * frequency + time) * amplitude * 50;
      p.ellipse(x, y, 4, 4);
    }
    
    // Update animation
    time += 0.1;
    amplitude = p.sin(time * 0.5) * 0.5 + 0.5;
  };
}

// Create Space Impact game iframe
function createGameIframe() {
  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;
  
  const iframe = document.createElement('iframe');
  iframe.src = '/src/game/index.html';
  iframe.width = '100%';
  iframe.height = '300';
  iframe.frameBorder = '0';
  iframe.allowFullscreen = true;
  iframe.style.border = 'none';
  iframe.style.borderRadius = '0';
  
  // Add click handler to open modal
  iframe.addEventListener('click', () => {
    openGameModal();
  });
  
  gameContainer.appendChild(iframe);
}

// Create modals
function createModals() {
  createGameModal();
}

// Create game modal
function createGameModal() {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'game-modal';
  modal.innerHTML = `
    <div class="modal-content fullscreen">
      <button class="close-btn" id="close-game-modal"></button>
      <div class="modal-body layout-game">
        <div class="game-container">
          <iframe id="game-iframe" src="/src/game/index.html" width="100%" height="100%" frameborder="0"></iframe>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  gameModal = modal;
  
  // Add event listeners
  document.getElementById('close-game-modal').addEventListener('click', closeGameModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeGameModal();
    }
  });
}

// Open game modal
function openGameModal() {
  if (gameModal) {
    gameModal.classList.add('is-open');
    isGameModalOpen = true;
    document.body.style.overflow = 'hidden';
    
    // Start background music/audio if needed
    startBackgroundAudio();
  }
}

// Close game modal
function closeGameModal() {
  if (gameModal) {
    gameModal.classList.remove('is-open');
    isGameModalOpen = false;
    document.body.style.overflow = '';
    
    // Stop background audio
    stopBackgroundAudio();
  }
}

// Background audio functions
function startBackgroundAudio() {
  // Create audio context for background sounds
  if (!window.audioContext) {
    window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  
  // Create a simple background tone
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
  
  oscillator.start();
  
  // Store reference for cleanup
  window.backgroundOscillator = oscillator;
  window.backgroundGain = gainNode;
}

function stopBackgroundAudio() {
  if (window.backgroundOscillator) {
    window.backgroundOscillator.stop();
    window.backgroundOscillator = null;
    window.backgroundGain = null;
  }
}

// Control animation
function toggleSignalAnimation() {
  isAnimating = !isAnimating;
  console.log('Signal animation:', isAnimating ? 'ON' : 'OFF');
}

// Update signal parameters
function updateSignalParams(freq, amp) {
  frequency = freq || frequency;
  amplitude = amp || amplitude;
}

// Export functions for global access
window.initP5Modules = initP5Modules;
window.toggleSignalAnimation = toggleSignalAnimation;
window.updateSignalParams = updateSignalParams;
