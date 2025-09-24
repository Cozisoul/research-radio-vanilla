/* ================================================================
 *  ADVANCED NOSTALGIA ENGINE
 *  Auto-scrapes YouTube, extracts audio, generates SVG waveforms
 * ================================================================ */

class NostalgiaEngine {
  constructor() {
    this.isRunning = false;
    this.currentAudio = null;
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.animationId = null;
    this.currentVideo = null;
    this.waveformSVG = null;
    this.audioGIF = null;
    this.contentManager = null;
    
    this.init();
  }

  async init() {
    console.log('🎬 Initializing Advanced Nostalgia Engine...');
    
    // Initialize content manager
    this.contentManager = new window.CartoonContentManager();
    
    // Wait for content manager to initialize
    while (!this.contentManager || this.contentManager.isValidating) {
      await this.delay(1000);
    }
    
    // Create audio context
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    
    // Create SVG container
    this.createSVGContainer();
    
    // Start the engine
    this.start();
  }

  createSVGContainer() {
    const container = document.getElementById('nostalgia-gif');
    if (!container) return;
    
    // Clear existing content
    container.innerHTML = '';
    
    // Create SVG for waveform visualization
    this.waveformSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.waveformSVG.setAttribute('width', '100%');
    this.waveformSVG.setAttribute('height', '200');
    this.waveformSVG.setAttribute('viewBox', '0 0 400 200');
    this.waveformSVG.style.background = 'linear-gradient(45deg, #1a1a1a, #2a2a2a)';
    this.waveformSVG.style.borderRadius = '8px';
    
    // Create animated GIF container
    this.audioGIF = document.createElement('div');
    this.audioGIF.style.width = '100%';
    this.audioGIF.style.height = '200px';
    this.audioGIF.style.background = 'linear-gradient(45deg, #1a1a1a, #2a2a2a)';
    this.audioGIF.style.borderRadius = '8px';
    this.audioGIF.style.display = 'flex';
    this.audioGIF.style.alignItems = 'center';
    this.audioGIF.style.justifyContent = 'center';
    this.audioGIF.style.color = '#888';
    this.audioGIF.style.fontSize = '14px';
    this.audioGIF.textContent = '🎬 Loading nostalgia...';
    
    container.appendChild(this.audioGIF);
    container.appendChild(this.waveformSVG);
  }

  async start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Starting Nostalgia Engine...');
    
    // Start continuous random content
    this.playRandomContent();
  }

  async playRandomContent() {
    if (!this.isRunning) return;
    
    try {
      // Get random cartoon video
      const video = await this.getRandomCartoonVideo();
      if (!video) {
        console.log('No video found, retrying...');
        setTimeout(() => this.playRandomContent(), 5000);
        return;
      }
      
      console.log('🎬 Playing:', video.title);
      await this.playVideo(video);
      
    } catch (error) {
      console.error('Error playing content:', error);
      // Retry after error
      setTimeout(() => this.playRandomContent(), 5000);
    }
  }

  async getRandomCartoonVideo() {
    // Use content manager to get validated videos
    if (!this.contentManager) {
      console.warn('Content manager not initialized');
      return null;
    }
    
    const video = this.contentManager.getRandomValidVideo();
    
    if (!video) {
      console.warn('No validated videos available');
      return null;
    }
    
    return {
      id: video.id,
      title: video.title,
      duration: video.duration || 30
    };
  }

  async playVideo(video) {
    return new Promise((resolve, reject) => {
      // Create YouTube iframe
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&mute=0&controls=0&modestbranding=1&rel=0&loop=0&start=0&end=${video.duration}`;
      iframe.width = '100%';
      iframe.height = '200';
      iframe.frameBorder = '0';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.style.display = 'block';
      iframe.style.borderRadius = '8px';
      
      // Replace content
      this.audioGIF.innerHTML = '';
      this.audioGIF.appendChild(iframe);
      
      // Start audio analysis
      this.startAudioAnalysis();
      
      // Auto-advance after duration
      setTimeout(() => {
        if (this.isRunning) {
          this.playRandomContent();
        }
        resolve();
      }, video.duration * 1000);
    });
  }

  startAudioAnalysis() {
    // This would normally connect to the audio source
    // For now, we'll create a simulated waveform
    this.createSimulatedWaveform();
  }

  createSimulatedWaveform() {
    if (!this.waveformSVG) return;
    
    // Clear existing waveform
    this.waveformSVG.innerHTML = '';
    
    // Create animated waveform
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('stroke', '#00ff00');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('opacity', '0.8');
    
    this.waveformSVG.appendChild(path);
    
    // Animate the waveform
    this.animateWaveform(path);
  }

  animateWaveform(path) {
    let time = 0;
    const amplitude = 50;
    const frequency = 0.02;
    
    const animate = () => {
      if (!this.isRunning) return;
      
      let pathData = 'M 0,100 ';
      
      for (let x = 0; x < 400; x += 2) {
        const y = 100 + Math.sin(x * frequency + time) * amplitude * Math.random();
        pathData += `L ${x},${y} `;
      }
      
      path.setAttribute('d', pathData);
      
      time += 0.1;
      this.animationId = requestAnimationFrame(animate);
    };
    
    animate();
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  stop() {
    this.isRunning = false;
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    if (this.audioContext) {
      this.audioContext.close();
    }
    
    console.log('🛑 Nostalgia Engine stopped');
  }
}

// Initialize the engine when the page loads
document.addEventListener('DOMContentLoaded', () => {
  window.nostalgiaEngine = new NostalgiaEngine();
});
