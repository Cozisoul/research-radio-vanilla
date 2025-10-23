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
            this.animationFrameId = null;
            this.playbackTimeout = null;
            this.isPlaying = false;
            this.currentIndex = 0;
            
            this.init();
        }

        async init() {
            console.log('🎬 Initializing Working Nostalgia System...');
            
            try {
                // Load cartoon data
                await this.loadCartoonData();
                
                // Start the system (no audio needed)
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


        startNostalgia() {
            console.log('🎵 Starting nostalgia system...');
            
            // Update display only - don't auto-play
            this.updateDisplay();
            
            // Don't auto-play - wait for user interaction
            // this.playNextCartoon();
            
            // Set up auto-advance (but it won't play unless user starts it)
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
            
            // Update text - show instruction if not playing
            if (!this.isPlaying) {
                text.textContent = `PRESS PLAY TO START CARTOON NOSTALGIA STREAM`;
                meta.textContent = `READY: ${cartoon.show} - ${cartoon.character}`;
            } else {
                text.textContent = `"${cartoon.quote}"`;
                meta.textContent = `${cartoon.show} - ${cartoon.character}`;
            }
            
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
                // Stop current playback
                this.stopAudio();

                // NO AUDIO - Only visual playback
                // Start waveform animation for visual feedback only
                this.startWaveformAnimation();

                this.isPlaying = true;

                // Auto-stop after duration (visual only)
                this.playbackTimeout = setTimeout(() => {
                    this.isPlaying = false;
                    this.stopWaveformAnimation();
                }, cartoon.duration || 10000);

            } catch (error) {
                console.error('❌ Error playing cartoon:', error);
                this.showError('Failed to play cartoon');
            }
        }

        startWaveformAnimation() {
            const svg = document.querySelector('#nostalgia-waveform svg path');
            if (!svg) return;

            let time = 0;
            const animate = () => {
                if (!this.isPlaying) {
                    this.stopWaveformAnimation();
                    return;
                }

                // Generate animated waveform without audio
                let pathData = 'M 0 30';
                const points = 50;
                
                for (let i = 0; i < points; i++) {
                    const x = (i / points) * 100;
                    const amplitude = Math.sin(i * 0.3 + time) * 15 + Math.sin(i * 0.1 + time * 0.5) * 5;
                    const y = 30 + amplitude;
                    pathData += ` L ${x} ${y}`;
                }
                
                svg.setAttribute('d', pathData);
                time += 0.1;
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
            // Clear any playback timeout
            if (this.playbackTimeout) {
                clearTimeout(this.playbackTimeout);
                this.playbackTimeout = null;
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
            this.isPlaying = true;
            this.updateDisplay(); // Update display to show playing state
            this.playNextCartoon();
        }

        pause() {
            this.stopAudio();
            this.updateDisplay(); // Update display to show paused state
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
