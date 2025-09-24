
// Continuous Playback System for Project Nostalgia
class ContinuousPlaybackSystem {
    constructor() {
        this.isPlaying = false;
        this.currentClip = null;
        this.clipQueue = [];
        this.playbackHistory = [];
    }
    
    loadClips(clips) {
        this.clipQueue = clips;
        console.log(`Loaded ${this.clipQueue.length} clips`);
    }
    
    getRandomClip() {
        if (this.clipQueue.length === 0) return null;
        
        // Avoid recently played clips
        const availableClips = this.clipQueue.filter(clip => 
            !this.playbackHistory.slice(-5).includes(clip.id)
        );
        
        const clipsToUse = availableClips.length > 0 ? availableClips : this.clipQueue;
        const clip = clipsToUse[Math.floor(Math.random() * clipsToUse.length)];
        
        this.playbackHistory.push(clip.id);
        return clip;
    }
    
    async playClip(clip) {
        console.log(`Playing: ${clip.title}`);
        console.log(`   Show: ${clip.show}`);
        console.log(`   Duration: ${clip.duration}s`);
        
        // In real implementation, this would play the actual video
        return new Promise(resolve => {
            setTimeout(() => {
                console.log(`Finished playing: ${clip.title}`);
                resolve();
            }, 2000); // Simulate 2 second playback
        });
    }
    
    async startContinuousPlayback() {
        this.isPlaying = true;
        console.log("Starting continuous playback...");
        
        while (this.isPlaying) {
            const clip = this.getRandomClip();
            if (clip) {
                this.currentClip = clip;
                await this.playClip(clip);
            } else {
                console.log("No clips available");
                break;
            }
        }
    }
    
    stopPlayback() {
        this.isPlaying = false;
        console.log("Playback stopped");
    }
}

// Initialize playback system
window.playbackSystem = new ContinuousPlaybackSystem();
console.log("Continuous playback system ready!");
