/**
 * REAL Project Nostalgia System
 * Actually plays the scraped YouTube videos
 */

class RealNostalgia {
    constructor() {
        this.videos = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.player = null;
        this.loadVideos();
    }
    
    async loadVideos() {
        try {
            // Load the REAL scraped data
            const response = await fetch('./src/data/cartoon_content.json');
            const data = await response.json();
            this.videos = data.cartoons || [];
            console.log(`✅ Loaded ${this.videos.length} REAL cartoon videos`);
            this.start();
        } catch (error) {
            console.error('❌ Failed to load videos:', error);
            // Fallback to known working videos
            this.videos = [
                {
                    id: "dQw4w9WgXcQ",
                    title: "Rick Astley - Never Gonna Give You Up",
                    show: "Music Video",
                    duration: 30000
                }
            ];
            this.start();
        }
    }
    
    start() {
        if (this.videos.length === 0) return;
        
        console.log('🎬 Starting REAL Project Nostalgia...');
        this.isPlaying = true;
        this.playCurrentVideo();
        
        // Auto-advance every 30 seconds
        setInterval(() => {
            if (this.isPlaying) {
                this.nextVideo();
            }
        }, 30000);
    }
    
    playCurrentVideo() {
        if (this.videos.length === 0) return;
        
        const video = this.videos[this.currentIndex];
        console.log(`🎬 Playing REAL video: ${video.title}`);
        
        // Update display
        this.updateDisplay(video);
        
        // Create YouTube player
        this.createPlayer(video);
    }
    
    updateDisplay(video) {
        const title = document.getElementById('nostalgia-text');
        const meta = document.getElementById('nostalgia-meta');
        
        if (title) {
            title.textContent = video.title.toUpperCase();
        }
        
        if (meta) {
            meta.textContent = `SHOW: ${video.show.toUpperCase()} | DURATION: ${Math.round(video.duration/1000)}S`;
        }
    }
    
    createPlayer(video) {
        // Remove existing player
        this.removePlayer();
        
        const container = document.getElementById('nostalgia-gif');
        if (!container) return;
        
        // Create iframe
        const iframe = document.createElement('iframe');
        iframe.id = 'youtube-player';
        iframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&mute=0&controls=1&modestbranding=1&rel=0&start=0&end=${Math.floor(video.duration/1000)}`;
        iframe.width = '100%';
        iframe.height = '200';
        iframe.frameBorder = '0';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.style.borderRadius = '8px';
        
        container.innerHTML = '';
        container.appendChild(iframe);
        
        this.player = iframe;
        
        // Add event listeners
        iframe.addEventListener('load', () => {
            console.log('✅ YouTube player loaded successfully');
        });
        
        iframe.addEventListener('error', () => {
            console.log('❌ YouTube player failed to load');
        });
    }
    
    removePlayer() {
        if (this.player) {
            this.player.remove();
            this.player = null;
        }
    }
    
    nextVideo() {
        this.currentIndex = (this.currentIndex + 1) % this.videos.length;
        this.playCurrentVideo();
    }
    
    previousVideo() {
        this.currentIndex = (this.currentIndex - 1 + this.videos.length) % this.videos.length;
        this.playCurrentVideo();
    }
    
    togglePlay() {
        this.isPlaying = !this.isPlaying;
        if (this.isPlaying) {
            this.playCurrentVideo();
        } else {
            this.removePlayer();
        }
    }
    
    stop() {
        this.isPlaying = false;
        this.removePlayer();
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.realNostalgia = new RealNostalgia();
});

// Export for global access
window.RealNostalgia = RealNostalgia;
