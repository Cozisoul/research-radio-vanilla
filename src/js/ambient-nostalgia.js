/**
 * Ambient Project Nostalgia System
 * Clean, automatic audio + GIF playback with no controls
 */

class AmbientNostalgia {
    constructor() {
        this.isPlaying = false;
        this.currentIndex = 0;
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.animationId = null;
        this.currentAudio = null;
        this.waveformSVG = null;
        
        // Nostalgia content - will be loaded from scraper
        this.nostalgiaContent = [];
        
        this.init();
    }
    
    async init() {
        console.log('🎬 Initializing Ambient Nostalgia Engine...');
        
        // Create audio context
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        
        // Create waveform container
        this.createWaveformContainer();
        
        // Load cartoon content
        await this.loadCartoonContent();
        
        // Start the ambient system
        this.start();
    }
    
    async loadCartoonContent() {
        console.log('📚 Loading cartoon content...');
        
        // Try to load from scraped JSON file first
        try {
            const response = await fetch('./src/data/cartoon_content.json');
            if (response.ok) {
                const data = await response.json();
                this.nostalgiaContent = data.cartoons || [];
                console.log(`✅ Loaded ${this.nostalgiaContent.length} real cartoons from JSON`);
                return;
            }
        } catch (error) {
            console.log('⚠️ Could not load from JSON, trying scraper...');
        }
        
        // Try to load from scraper
        if (window.cartoonScraper) {
            const hasContent = window.cartoonScraper.loadContent();
            if (hasContent) {
                this.nostalgiaContent = window.cartoonScraper.cartoonContent;
                console.log(`✅ Loaded ${this.nostalgiaContent.length} real cartoons from scraper`);
                return;
            }
        }
        
        // If no content, start scraping
        if (window.cartoonScraper) {
            console.log('🔍 No cached content, starting scrape...');
            await window.cartoonScraper.startScraping();
            this.nostalgiaContent = window.cartoonScraper.cartoonContent;
        }
        
        // Fallback if everything fails
        if (this.nostalgiaContent.length === 0) {
            console.log('⚠️ Using fallback content');
            this.nostalgiaContent = [
                {
                    id: 'fallback1',
                    title: 'Classic Cartoon Memories',
                    duration: 10000,
                    sentiment: 'playful',
                    color: '#FF6B6B',
                    show: 'Classic Cartoons'
                }
            ];
        }
    }
    
    createWaveformContainer() {
        const container = document.getElementById('nostalgia-waveform');
        if (container) {
            container.innerHTML = '<svg id="waveform-svg" width="100%" height="60" viewBox="0 0 800 60"></svg>';
            this.waveformSVG = document.getElementById('waveform-svg');
        }
    }
    
    async start() {
        console.log('🎵 Starting ambient nostalgia playback...');
        this.isPlaying = true;
        this.playNextContent();
    }
    
    async playNextContent() {
        if (!this.isPlaying) return;
        
        const content = this.nostalgiaContent[this.currentIndex];
        this.currentContent = content; // Track current content for waveform
        console.log(`🎬 Playing: ${content.title}`);
        
        // Update display
        this.updateDisplay(content);
        
        // Play audio/video
        await this.playAudio(content);
        
        // Move to next content
        this.currentIndex = (this.currentIndex + 1) % this.nostalgiaContent.length;
        
        // Continue playing
        if (this.isPlaying) {
            setTimeout(() => this.playNextContent(), 1000); // 1 second gap between clips
        }
    }
    
    updateDisplay(content) {
        const gifElement = document.getElementById('nostalgia-gif');
        const textElement = document.getElementById('nostalgia-text');
        const metaElement = document.getElementById('nostalgia-meta');
        
        if (gifElement) {
            // Show real cartoon thumbnail if available
            if (content.thumbnail) {
                gifElement.innerHTML = `
                    <img src="${content.thumbnail}" 
                         alt="${content.title}" 
                         style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px;"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div style="
                        width: 100%; 
                        height: 200px; 
                        background: linear-gradient(45deg, ${content.color}20, ${content.color}40);
                        border-radius: 8px;
                        display: none;
                        align-items: center;
                        justify-content: center;
                        position: relative;
                        overflow: hidden;
                    ">
                        <div style="
                            width: 100px;
                            height: 100px;
                            border-radius: 50%;
                            background: ${content.color};
                            animation: pulse 2s infinite;
                            box-shadow: 0 0 20px ${content.color}80;
                        "></div>
                        <div style="
                            position: absolute;
                            top: 20px;
                            left: 20px;
                            font-size: 24px;
                            color: ${content.color};
                            animation: bounce 1s infinite;
                        ">🎬</div>
                        <div style="
                            position: absolute;
                            bottom: 20px;
                            right: 20px;
                            font-size: 24px;
                            color: ${content.color};
                            animation: bounce 1s infinite reverse;
                        ">✨</div>
                    </div>
                    <style>
                        @keyframes pulse {
                            0%, 100% { transform: scale(1); opacity: 0.8; }
                            50% { transform: scale(1.1); opacity: 1; }
                        }
                        @keyframes bounce {
                            0%, 100% { transform: translateY(0); }
                            50% { transform: translateY(-10px); }
                        }
                    </style>
                `;
            } else {
                // Fallback animated visual
                gifElement.innerHTML = `
                    <div style="
                        width: 100%; 
                        height: 200px; 
                        background: linear-gradient(45deg, ${content.color}20, ${content.color}40);
                        border-radius: 8px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        position: relative;
                        overflow: hidden;
                    ">
                        <div style="
                            width: 100px;
                            height: 100px;
                            border-radius: 50%;
                            background: ${content.color};
                            animation: pulse 2s infinite;
                            box-shadow: 0 0 20px ${content.color}80;
                        "></div>
                        <div style="
                            position: absolute;
                            top: 20px;
                            left: 20px;
                            font-size: 24px;
                            color: ${content.color};
                            animation: bounce 1s infinite;
                        ">🎬</div>
                        <div style="
                            position: absolute;
                            bottom: 20px;
                            right: 20px;
                            font-size: 24px;
                            color: ${content.color};
                            animation: bounce 1s infinite reverse;
                        ">✨</div>
                    </div>
                    <style>
                        @keyframes pulse {
                            0%, 100% { transform: scale(1); opacity: 0.8; }
                            50% { transform: scale(1.1); opacity: 1; }
                        }
                        @keyframes bounce {
                            0%, 100% { transform: translateY(0); }
                            50% { transform: translateY(-10px); }
                        }
                    </style>
                `;
            }
        }
        
        if (textElement) {
            textElement.textContent = content.title.toUpperCase();
        }
        
        if (metaElement) {
            const show = content.show || 'Classic Cartoons';
            metaElement.textContent = `SHOW: ${show.toUpperCase()} | SENTIMENT: ${content.sentiment.toUpperCase()} | DURATION: ${Math.round(content.duration/1000)}S`;
        }
    }
    
    async playAudio(content) {
        return new Promise((resolve) => {
            console.log(`🎵 Playing YouTube video: ${content.title}`);
            
            // Create YouTube iframe player
            this.createYouTubePlayer(content);
            
            // Start waveform animation (simulated for YouTube)
            this.startWaveformAnimation();
            
            // Auto-advance after duration
            setTimeout(() => {
                this.stopWaveformAnimation();
                this.removeYouTubePlayer();
                resolve();
            }, content.duration);
        });
    }
    
    createYouTubePlayer(content) {
        // Remove existing player
        this.removeYouTubePlayer();
        
        const gifElement = document.getElementById('nostalgia-gif');
        if (!gifElement) return;
        
        // Create YouTube iframe
        const iframe = document.createElement('iframe');
        iframe.id = 'youtube-player';
        iframe.src = `https://www.youtube-nocookie.com/embed/${content.id}?autoplay=1&mute=1&start=0&end=${Math.floor(content.duration/1000)}&controls=0&modestbranding=1&rel=0&loop=0&playlist=${content.id}`;
        iframe.width = '100%';
        iframe.height = '200';
        iframe.frameBorder = '0';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.style.display = 'block';
        iframe.style.borderRadius = '8px';
        
        // Hide the thumbnail and show video
        const thumbnail = gifElement.querySelector('img');
        if (thumbnail) {
            thumbnail.style.display = 'none';
        }
        
        gifElement.appendChild(iframe);
        
        // Add event listeners
        iframe.addEventListener('load', () => {
            console.log('✅ YouTube player loaded successfully');
        });
        
        iframe.addEventListener('error', () => {
            console.log('❌ YouTube player failed to load');
            this.removeYouTubePlayer();
        });
    }
    
    removeYouTubePlayer() {
        const player = document.getElementById('youtube-player');
        if (player) {
            player.remove();
        }
        
        // Show thumbnail again
        const gifElement = document.getElementById('nostalgia-gif');
        if (gifElement) {
            const thumbnail = gifElement.querySelector('img');
            if (thumbnail) {
                thumbnail.style.display = 'block';
            }
        }
    }
    
    generateAudio(content) {
        // Create oscillator for audio generation
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // Connect to analyser for waveform
        oscillator.connect(gainNode);
        gainNode.connect(this.analyser);
        this.analyser.connect(this.audioContext.destination);
        
        // Set frequency based on content sentiment
        let baseFreq = 220; // A3
        switch(content.sentiment) {
            case 'playful': baseFreq = 330; break; // E4
            case 'nostalgic': baseFreq = 165; break; // E3
            case 'cheerful': baseFreq = 440; break; // A4
        }
        
        oscillator.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        // Create envelope
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + content.duration/1000 - 0.1);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + content.duration/1000);
        
        // Add some variation
        const variation = this.audioContext.createOscillator();
        variation.frequency.setValueAtTime(0.5, this.audioContext.currentTime);
        variation.type = 'sine';
        variation.connect(oscillator.frequency);
        
        // Start oscillators
        oscillator.start();
        variation.start();
        
        // Stop after duration
        setTimeout(() => {
            oscillator.stop();
            variation.stop();
        }, content.duration);
    }
    
    startWaveformAnimation() {
        const draw = () => {
            if (!this.isPlaying) return;
            
            // For YouTube videos, create simulated waveform data
            if (this.currentContent && this.currentContent.id) {
                this.simulateWaveformData();
            } else {
                this.analyser.getByteFrequencyData(this.dataArray);
            }
            
            if (this.waveformSVG) {
                this.drawWaveform();
            }
            
            this.animationId = requestAnimationFrame(draw);
        };
        
        draw();
    }
    
    simulateWaveformData() {
        // Create simulated waveform data for YouTube videos
        for (let i = 0; i < this.dataArray.length; i++) {
            const time = Date.now() * 0.001;
            const frequency = (i / this.dataArray.length) * 10;
            this.dataArray[i] = Math.sin(time * frequency + i * 0.1) * 50 + 50 + Math.random() * 20;
        }
    }
    
    stopWaveformAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    drawWaveform() {
        if (!this.waveformSVG) return;
        
        const width = 800;
        const height = 60;
        const barWidth = width / this.dataArray.length;
        
        let svgContent = '<rect width="100%" height="100%" fill="#1a1a1a"/>';
        
        for (let i = 0; i < this.dataArray.length; i++) {
            const barHeight = (this.dataArray[i] / 255) * height;
            const x = i * barWidth;
            const y = height - barHeight;
            
            // Create gradient effect
            const hue = (i / this.dataArray.length) * 360;
            const color = `hsl(${hue}, 70%, 50%)`;
            
            svgContent += `<rect x="${x}" y="${y}" width="${barWidth - 1}" height="${barHeight}" fill="${color}"/>`;
        }
        
        this.waveformSVG.innerHTML = svgContent;
    }
    
    stop() {
        this.isPlaying = false;
        if (this.currentAudio) {
            this.currentAudio.pause();
        }
        this.stopWaveformAnimation();
        console.log('⏹️ Ambient nostalgia stopped');
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.ambientNostalgia = new AmbientNostalgia();
});

// Export for global access
window.AmbientNostalgia = AmbientNostalgia;
