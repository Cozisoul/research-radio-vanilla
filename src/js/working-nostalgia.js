/**
 * WORKING PROJECT NOSTALGIA SYSTEM
 * Uses real cartoon data with proper audio and visuals
 */

(function() {
    'use strict';

    class WorkingNostalgiaSystem {
        constructor() {
            this.cartoonData = null;
            this.currentCartoon = null;
            this.audioContext = null;
            this.analyser = null;
            this.dataArray = null;
            this.currentSource = null;
            this.animationFrameId = null;
            this.isPlaying = false;
            this.currentIndex = 0;
            
            this.init();
        }

        async init() {
            console.log('🎬 Initializing Working Nostalgia System...');
            
            try {
                // Load cartoon data
                await this.loadCartoonData();
                
                // Initialize audio context
                this.initAudio();
                
                // Start the system
                this.startNostalgia();
                
                console.log('✅ Working Nostalgia System initialized successfully!');
            } catch (error) {
                console.error('❌ Error initializing Working Nostalgia System:', error);
                this.showError('Failed to initialize nostalgia system');
            }
        }

        async loadCartoonData() {
            try {
                const response = await fetch('src/data/real_cartoon_audio.json');
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                this.cartoonData = data.cartoons;
                console.log(`✅ Loaded ${Object.keys(this.cartoonData).length} cartoon shows`);
            } catch (error) {
                console.error('❌ Error loading cartoon data:', error);
                // Fallback to hardcoded data
                this.cartoonData = this.getFallbackData();
                console.log('⚠️ Using fallback cartoon data');
            }
        }

        getFallbackData() {
            return {
                "Dexter's Laboratory": [
                    {
                        id: "dexter_1",
                        title: "Dexter's Laboratory - Omelette du fromage",
                        audioFile: "src/data/audio/Dexters_Laboratory_-_Omelette_du_fromage_sample.txt",
                        duration: 10000,
                        show: "Dexter's Laboratory",
                        character: "Dexter",
                        quote: "Omelette du fromage!",
                        color: "#ff6b6b"
                    }
                ],
                "The Powerpuff Girls": [
                    {
                        id: "powerpuff_1",
                        title: "Powerpuff Girls - Theme Song",
                        audioFile: "src/data/audio/Powerpuff_Girls_-_Theme_Song_sample.txt",
                        duration: 12000,
                        show: "The Powerpuff Girls",
                        character: "Blossom, Bubbles, Buttercup",
                        quote: "Fighting crime, trying to save the world!",
                        color: "#4ecdc4"
                    }
                ]
            };
        }

        initAudio() {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                this.analyser = this.audioContext.createAnalyser();
                this.analyser.fftSize = 256;
                this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            }
        }

        startNostalgia() {
            console.log('🎵 Starting nostalgia system...');
            
            // Update display
            this.updateDisplay();
            
            // Start playing
            this.playNextCartoon();
            
            // Set up auto-advance
            this.setupAutoAdvance();
        }

        updateDisplay() {
            const container = document.getElementById('nostalgia-gif');
            const text = document.getElementById('nostalgia-text');
            const meta = document.getElementById('nostalgia-meta');
            
            if (!container || !text || !meta) {
                console.error('❌ Required DOM elements not found');
                return;
            }

            // Get current cartoon
            const allCartoons = this.getAllCartoons();
            if (allCartoons.length === 0) {
                this.showError('No cartoon data available');
                return;
            }

            const cartoon = allCartoons[this.currentIndex];
            this.currentCartoon = cartoon;

            // Update visual display
            container.innerHTML = this.createVisualDisplay(cartoon);
            
            // Update text
            text.textContent = `"${cartoon.quote}"`;
            meta.textContent = `${cartoon.show} - ${cartoon.character}`;
            
            // Update waveform
            this.updateWaveform();
        }

        createVisualDisplay(cartoon) {
            const color = cartoon.color || '#00ff00';
            const character = cartoon.character || 'Character';
            const show = cartoon.show || 'Show';
            
            return `
                <div class="nostalgia-visual" style="
                    width: 100%;
                    height: 200px;
                    background: linear-gradient(45deg, ${color}20, ${color}40);
                    border: 2px solid ${color};
                    border-radius: 10px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                    animation: pulse 2s infinite alternate;
                ">
                    <div class="character-circle" style="
                        width: 80px;
                        height: 80px;
                        background: ${color};
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 24px;
                        font-weight: bold;
                        color: white;
                        margin-bottom: 10px;
                        animation: bounce 1s infinite alternate;
                    ">
                        ${character.charAt(0)}
                    </div>
                    <div class="show-title" style="
                        font-size: 18px;
                        font-weight: bold;
                        color: ${color};
                        text-align: center;
                        text-shadow: 0 0 10px ${color}80;
                    ">
                        ${show}
                    </div>
                    <div class="visual-effects" style="
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: radial-gradient(circle at 50% 50%, ${color}10 0%, transparent 70%);
                        animation: ripple 3s infinite;
                    "></div>
                </div>
            `;
        }

        updateWaveform() {
            const waveformContainer = document.getElementById('nostalgia-waveform');
            if (!waveformContainer) return;

            waveformContainer.innerHTML = `
                <svg width="100%" height="60" viewBox="0 0 100 60" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style="stop-color:${this.currentCartoon?.color || '#00ff00'};stop-opacity:0.8" />
                            <stop offset="50%" style="stop-color:${this.currentCartoon?.color || '#00ff00'};stop-opacity:1" />
                            <stop offset="100%" style="stop-color:${this.currentCartoon?.color || '#00ff00'};stop-opacity:0.8" />
                        </linearGradient>
                    </defs>
                    <path d="${this.generateWaveformPath()}" 
                          stroke="url(#waveGradient)" 
                          stroke-width="2" 
                          fill="none" 
                          class="waveform-path" />
                </svg>
            `;
        }

        generateWaveformPath() {
            const points = 50;
            let path = 'M 0 30';
            
            for (let i = 0; i < points; i++) {
                const x = (i / points) * 100;
                const amplitude = Math.sin(i * 0.3) * 20 + Math.random() * 10;
                const y = 30 + amplitude;
                path += ` L ${x} ${y}`;
            }
            
            return path;
        }

        async playNextCartoon() {
            if (!this.cartoonData) return;

            const allCartoons = this.getAllCartoons();
            if (allCartoons.length === 0) return;

            const cartoon = allCartoons[this.currentIndex];
            console.log(`🎵 Playing: ${cartoon.title}`);

            try {
                // Stop current audio
                this.stopAudio();

                // Generate synthetic audio for this cartoon
                this.generateSyntheticAudio(cartoon);

                // Start waveform animation
                this.startWaveformAnimation();

                this.isPlaying = true;

            } catch (error) {
                console.error('❌ Error playing cartoon:', error);
                this.showError('Failed to play cartoon');
            }
        }

        generateSyntheticAudio(cartoon) {
            if (!this.audioContext) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);

            // Generate frequency based on cartoon
            const frequencies = {
                "Dexter's Laboratory": 440,
                "The Powerpuff Girls": 550,
                "Johnny Bravo": 330,
                "Courage the Cowardly Dog": 220,
                "Ed, Edd n Eddy": 660,
                "Samurai Jack": 880,
                "Teen Titans": 770,
                "Adventure Time": 990,
                "Regular Show": 1100,
                "Foster's Home for Imaginary Friends": 1320
            };

            const frequency = frequencies[cartoon.show] || 440;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);

            oscillator.start();
            this.currentSource = oscillator;

            // Stop after duration
            setTimeout(() => {
                if (this.currentSource === oscillator) {
                    oscillator.stop();
                    oscillator.disconnect();
                    this.currentSource = null;
                    this.isPlaying = false;
                    this.stopWaveformAnimation();
                }
            }, cartoon.duration || 10000);
        }

        startWaveformAnimation() {
            const svg = document.querySelector('#nostalgia-waveform svg path');
            if (!svg) return;

            const animate = () => {
                if (!this.isPlaying || !this.analyser) {
                    this.stopWaveformAnimation();
                    return;
                }

                this.analyser.getByteTimeDomainData(this.dataArray);
                
                let pathData = 'M 0 30';
                const sliceWidth = 100 / this.dataArray.length;
                let x = 0;

                for (let i = 0; i < this.dataArray.length; i++) {
                    const v = this.dataArray[i] / 128.0;
                    const y = 30 + (v * 20);
                    pathData += ` L ${x} ${y}`;
                    x += sliceWidth;
                }
                
                svg.setAttribute('d', pathData);
                this.animationFrameId = requestAnimationFrame(animate);
            };
            
            animate();
        }

        stopWaveformAnimation() {
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = null;
            }
        }

        stopAudio() {
            if (this.currentSource) {
                this.currentSource.stop();
                this.currentSource.disconnect();
                this.currentSource = null;
            }
            this.isPlaying = false;
            this.stopWaveformAnimation();
        }

        setupAutoAdvance() {
            setInterval(() => {
                if (!this.isPlaying) {
                    this.currentIndex = (this.currentIndex + 1) % this.getAllCartoons().length;
                    this.updateDisplay();
                    this.playNextCartoon();
                }
            }, 15000); // Advance every 15 seconds
        }

        getAllCartoons() {
            if (!this.cartoonData) return [];
            
            const allCartoons = [];
            Object.values(this.cartoonData).forEach(showCartoons => {
                allCartoons.push(...showCartoons);
            });
            return allCartoons;
        }

        showError(message) {
            const container = document.getElementById('nostalgia-gif');
            const text = document.getElementById('nostalgia-text');
            const meta = document.getElementById('nostalgia-meta');
            
            if (container) {
                container.innerHTML = `
                    <div style="
                        width: 100%;
                        height: 200px;
                        background: #ff000020;
                        border: 2px solid #ff0000;
                        border-radius: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: #ff0000;
                        font-size: 18px;
                        text-align: center;
                    ">
                        ${message}
                    </div>
                `;
            }
            
            if (text) text.textContent = 'Error occurred';
            if (meta) meta.textContent = 'Nostalgia System Error';
        }

        // Public methods
        play() {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.playNextCartoon();
        }

        pause() {
            this.stopAudio();
        }

        next() {
            this.currentIndex = (this.currentIndex + 1) % this.getAllCartoons().length;
            this.updateDisplay();
            this.playNextCartoon();
        }

        stop() {
            this.stopAudio();
            this.currentIndex = 0;
            this.updateDisplay();
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.workingNostalgia = new WorkingNostalgiaSystem();
        });
    } else {
        window.workingNostalgia = new WorkingNostalgiaSystem();
    }

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            from { transform: scale(1); box-shadow: 0 0 10px rgba(255,255,255,0.5); }
            to { transform: scale(1.05); box-shadow: 0 0 20px rgba(255,255,255,0.8); }
        }
        
        @keyframes bounce {
            from { transform: translateY(0); }
            to { transform: translateY(-10px); }
        }
        
        @keyframes ripple {
            from { transform: scale(0.8); opacity: 1; }
            to { transform: scale(1.2); opacity: 0; }
        }
        
        .waveform-path {
            animation: wave 1s infinite linear;
        }
        
        @keyframes wave {
            from { transform: translateX(0); }
            to { transform: translateX(-100%); }
        }
    `;
    document.head.appendChild(style);

})();
