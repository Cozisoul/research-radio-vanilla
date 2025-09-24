/* ================================================================
 *  CARTOON RESEARCH HELPER
 *  Tool for manually adding and testing known cartoon video IDs
 * ================================================================ */

// Known working video IDs that need to be manually researched and added
const RESEARCH_TARGET_SHOWS = [
  'Dexter\'s Laboratory',
  'The Powerpuff Girls', 
  'Johnny Bravo',
  'Courage the Cowardly Dog',
  'Ed, Edd n Eddy',
  'Samurai Jack',
  'Teen Titans',
  'Adventure Time',
  'Regular Show',
  'Foster\'s Home for Imaginary Friends'
];

// Helper function to add manually researched video IDs
async function addKnownWorkingVideos() {
  const contentManager = window.nostalgiaEngine?.contentManager;
  
  if (!contentManager) {
    console.error('Content manager not available');
    return;
  }
  
  // These would need to be manually researched and verified
  const knownWorkingVideos = [
    {
      id: 'dQw4w9WgXcQ', // Test video (Rick Roll - known to work)
      title: 'Test Video (Rick Roll)',
      show: 'Test',
      character: 'Rick Astley',
      duration: 10,
      sentiment: 'test',
      note: 'Test video for validation system'
    }
    // TODO: Add real cartoon video IDs here after manual research
  ];
  
  console.log('🔬 Adding manually researched videos...');
  
  for (const video of knownWorkingVideos) {
    const success = await contentManager.addNewVideo(video);
    console.log(success ? '✅' : '❌', video.title);
  }
  
  console.log('📊 Content stats:', contentManager.getContentStats());
}

// Helper function to test a single video ID
async function testVideoID(videoId, title = 'Test Video') {
  const contentManager = window.nostalgiaEngine?.contentManager;
  
  if (!contentManager) {
    console.error('Content manager not available');
    return false;
  }
  
  const testVideo = {
    id: videoId,
    title: title,
    show: 'Manual Test',
    character: 'Unknown',
    duration: 30,
    sentiment: 'unknown'
  };
  
  console.log('🧪 Testing video ID:', videoId);
  const result = await contentManager.addNewVideo(testVideo);
  console.log(result ? '✅ Working!' : '❌ Broken!');
  
  return result;
}

// Helper function to show research targets
function showResearchTargets() {
  console.log('🎯 RESEARCH TARGETS:');
  console.log('===================');
  
  RESEARCH_TARGET_SHOWS.forEach((show, index) => {
    console.log(`${index + 1}. ${show}`);
  });
  
  console.log('\n📋 TO DO:');
  console.log('1. Search YouTube for each show');
  console.log('2. Find compilation videos or official clips');
  console.log('3. Extract video IDs from URLs');
  console.log('4. Test each ID using testVideoID(id, title)');
  console.log('5. Add working IDs to knownWorkingVideos array');
  
  console.log('\n🔧 USAGE:');
  console.log('testVideoID("VIDEO_ID", "Video Title")');
  console.log('addKnownWorkingVideos()');
  console.log('showContentStats()');
}

// Helper function to show current content stats
function showContentStats() {
  const contentManager = window.nostalgiaEngine?.contentManager;
  
  if (!contentManager) {
    console.error('Content manager not available');
    return;
  }
  
  const stats = contentManager.getContentStats();
  console.log('📊 CONTENT STATISTICS:');
  console.log('======================');
  console.log('✅ Validated videos:', stats.validated);
  console.log('❌ Broken videos:', stats.broken);
  console.log('📝 Total tested:', stats.total);
  console.log('🔄 Currently validating:', stats.isValidating);
  
  if (stats.validated > 0) {
    console.log('\n🎬 VALIDATED CONTENT:');
    const videos = contentManager.getAllValidVideos();
    videos.forEach((video, index) => {
      console.log(`${index + 1}. ${video.title} (${video.id})`);
    });
  }
}

// Make functions available globally for console use
window.cartoonResearchHelper = {
  addKnownWorkingVideos,
  testVideoID,
  showResearchTargets,
  showContentStats,
  RESEARCH_TARGET_SHOWS
};

// Auto-run when loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('🔬 Cartoon Research Helper loaded!');
  console.log('Use cartoonResearchHelper.showResearchTargets() to get started');
});
