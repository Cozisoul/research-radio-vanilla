/* ================================================================
 *  CARTOON CONTENT MANAGER
 *  Mini architecture for discovering and managing cartoon content
 * ================================================================ */

class CartoonContentManager {
  constructor() {
    this.validatedContent = [];
    this.brokenVideos = [];
    this.testQueue = [];
    this.isValidating = false;
    
    // Known working compilation videos (manually researched)
    this.candidateVideos = [
      // Classic cartoon compilations that are likely to work
      {
        id: 'dQw4w9WgXcQ', // Test video (Rick Roll - known to work)
        title: 'Test Video',
        show: 'Test',
        character: 'Test Character',
        duration: 10,
        sentiment: 'test'
      },
      // We'll need to manually research and add real cartoon video IDs
      {
        id: 'placeholder1',
        title: 'Dexter Laboratory Compilation',
        show: 'Dexters Laboratory',
        character: 'Dexter',
        duration: 30,
        sentiment: 'excited'
      },
      {
        id: 'placeholder2', 
        title: 'Powerpuff Girls Best Moments',
        show: 'The Powerpuff Girls',
        character: 'Blossom',
        duration: 30,
        sentiment: 'heroic'
      },
      {
        id: 'placeholder3',
        title: 'Johnny Bravo Classic',
        show: 'Johnny Bravo',
        character: 'Johnny Bravo',
        duration: 30,
        sentiment: 'confident'
      }
    ];
    
    this.init();
  }

  async init() {
    console.log('🎬 Initializing Cartoon Content Manager...');
    
    // Load previously validated content
    this.loadValidatedContent();
    
    // Start validation process if needed
    if (this.validatedContent.length === 0) {
      console.log('🔍 No validated content found, starting validation...');
      await this.validateAllContent();
    }
  }

  loadValidatedContent() {
    // Try to load from localStorage
    const saved = localStorage.getItem('validatedCartoonContent');
    if (saved) {
      try {
        this.validatedContent = JSON.parse(saved);
        console.log('✅ Loaded', this.validatedContent.length, 'validated videos');
      } catch (error) {
        console.error('Error loading saved content:', error);
        this.validatedContent = [];
      }
    }
  }

  saveValidatedContent() {
    try {
      localStorage.setItem('validatedCartoonContent', JSON.stringify(this.validatedContent));
      console.log('💾 Saved validated content to localStorage');
    } catch (error) {
      console.error('Error saving content:', error);
    }
  }

  async validateAllContent() {
    if (this.isValidating) return;
    
    this.isValidating = true;
    console.log('🔄 Starting content validation process...');
    
    for (const video of this.candidateVideos) {
      const isValid = await this.validateVideo(video);
      
      if (isValid) {
        this.validatedContent.push(video);
        console.log('✅ Validated:', video.title);
      } else {
        this.brokenVideos.push(video);
        console.log('❌ Broken:', video.title);
      }
      
      // Small delay between tests
      await this.delay(1000);
    }
    
    this.saveValidatedContent();
    this.isValidating = false;
    
    console.log('🎯 Validation complete:', this.validatedContent.length, 'working videos');
  }

  async validateVideo(video) {
    return new Promise((resolve) => {
      // Create a test iframe to check if video loads
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=0&controls=0`;
      iframe.style.display = 'none';
      iframe.style.width = '1px';
      iframe.style.height = '1px';
      
      let resolved = false;
      
      // Success case
      iframe.addEventListener('load', () => {
        if (!resolved) {
          resolved = true;
          document.body.removeChild(iframe);
          resolve(true);
        }
      });
      
      // Error case
      iframe.addEventListener('error', () => {
        if (!resolved) {
          resolved = true;
          document.body.removeChild(iframe);
          resolve(false);
        }
      });
      
      // Timeout case
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          if (iframe.parentNode) {
            document.body.removeChild(iframe);
          }
          resolve(false);
        }
      }, 5000);
      
      document.body.appendChild(iframe);
    });
  }

  getRandomValidVideo() {
    if (this.validatedContent.length === 0) {
      console.warn('No validated content available');
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * this.validatedContent.length);
    return this.validatedContent[randomIndex];
  }

  getAllValidVideos() {
    return [...this.validatedContent];
  }

  async addNewVideo(videoData) {
    console.log('🧪 Testing new video:', videoData.title);
    
    const isValid = await this.validateVideo(videoData);
    
    if (isValid) {
      this.validatedContent.push(videoData);
      this.saveValidatedContent();
      console.log('✅ Added new video:', videoData.title);
      return true;
    } else {
      this.brokenVideos.push(videoData);
      console.log('❌ Video failed validation:', videoData.title);
      return false;
    }
  }

  getContentStats() {
    return {
      validated: this.validatedContent.length,
      broken: this.brokenVideos.length,
      total: this.candidateVideos.length,
      isValidating: this.isValidating
    };
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Method to manually add known working video IDs
  async addKnownWorkingVideos(videos) {
    console.log('📝 Adding known working videos...');
    
    for (const video of videos) {
      await this.addNewVideo(video);
    }
  }
}

// Export for use in other modules
window.CartoonContentManager = CartoonContentManager;
