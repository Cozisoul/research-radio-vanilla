// ================================================================
//  SENSOR EFFECTS MODULE
//  Handles all video effects and real-time processing
// ================================================================

// Effect parameters
let effectParams = {
  chromaticOffset: 5,
  datamoshBlocks: 20,
  halftoneSize: 4,
  kaleidoscopeSegments: 8,
  waveIntensity: 10
};

// Real-time processing variables
let realTimeCanvas = null;
let realTimeCtx = null;
let realTimeInterval = null;
let lastFrameTime = 0;
const TARGET_FPS = 15;

// ================================================================
//  EFFECT PROCESSING FUNCTIONS
// ================================================================

function isAdvancedEffect(effect) {
  const advancedEffects = ['chromatic-aberration', 'datamosh', 'halftone', 'kaleidoscope', 'wave-distort'];
  return advancedEffects.includes(effect);
}

function applyEffectToVideo(video, effect) {
  // Remove existing effect classes
  video.className = video.className.replace(/effect-\w+/g, '');
  
  // Apply new effect
  if (effect && effect !== 'none') {
    video.classList.add(`effect-${effect}`);
  }
  
  console.log(`Applied effect: ${effect} to video`);
  
  // Start real-time canvas processing for advanced effects
  if (effect && effect !== 'none' && isAdvancedEffect(effect)) {
    startRealTimeProcessing(video, effect);
  } else {
    stopRealTimeProcessing();
  }
}

function startRealTimeProcessing(video, effect) {
  stopRealTimeProcessing();
  
  // Create canvas overlay
  const webcamItem = video.closest('.webcam-item');
  if (!webcamItem) return;
  
  realTimeCanvas = document.createElement('canvas');
  realTimeCanvas.style.position = 'absolute';
  realTimeCanvas.style.top = '0';
  realTimeCanvas.style.left = '0';
  realTimeCanvas.style.width = '100%';
  realTimeCanvas.style.height = '100%';
  realTimeCanvas.style.pointerEvents = 'none';
  realTimeCanvas.style.zIndex = '10';
  
  realTimeCtx = realTimeCanvas.getContext('2d', { willReadFrequently: true });
  webcamItem.appendChild(realTimeCanvas);
  
  // Start processing loop with requestAnimationFrame for better performance
  function processFrame(currentTime) {
    if (video.videoWidth && video.videoHeight && realTimeCanvas) {
      // Frame rate limiting
      if (currentTime - lastFrameTime >= 1000 / TARGET_FPS) {
        realTimeCanvas.width = video.videoWidth;
        realTimeCanvas.height = video.videoHeight;
        
        // Draw video frame
        realTimeCtx.drawImage(video, 0, 0, realTimeCanvas.width, realTimeCanvas.height);
        
        // Apply advanced effect
        applyAdvancedEffectToCanvas(realTimeCtx, realTimeCanvas.width, realTimeCanvas.height, effect);
        
        lastFrameTime = currentTime;
      }
      
      // Continue processing
      realTimeInterval = requestAnimationFrame(processFrame);
    }
  }
  
  // Start processing
  processFrame();
}

function stopRealTimeProcessing() {
  if (realTimeInterval) {
    cancelAnimationFrame(realTimeInterval);
    realTimeInterval = null;
  }
  
  if (realTimeCanvas && realTimeCanvas.parentNode) {
    realTimeCanvas.parentNode.removeChild(realTimeCanvas);
    realTimeCanvas = null;
    realTimeCtx = null;
  }
}

function clearAllEffects() {
  const video = document.getElementById('webcam1');
  if (video) {
    // Remove all effect classes
    video.className = video.className.replace(/effect-\w+/g, '');
    console.log('All effects cleared');
  }
  
  // Stop real-time processing
  stopRealTimeProcessing();
  
  // Reset current effect
  currentEffect = 'none';
  
  // Update active button
  document.querySelectorAll('.effect-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.effect === 'none') {
      btn.classList.add('active');
    }
  });
  
  // Hide parameter controls
  const parametersDiv = document.getElementById('effectParameters');
  if (parametersDiv) {
    parametersDiv.style.display = 'none';
  }
}

// ================================================================
//  ADVANCED EFFECT ALGORITHMS
// ================================================================

function applyAdvancedEffectToCanvas(ctx, width, height, effect) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  switch (effect) {
    case 'chromatic-aberration':
      applyChromaticAberration(data, width, height);
      break;
    case 'datamosh':
      applyDatamosh(data, width, height);
      break;
    case 'halftone':
      applyHalftone(data, width, height);
      break;
    case 'kaleidoscope':
      applyKaleidoscope(data, width, height);
      break;
    case 'wave-distort':
      applyWaveDistort(data, width, height);
      break;
  }
  
  ctx.putImageData(imageData, 0, 0);
}

function applyChromaticAberration(data, width, height) {
  const offset = effectParams.chromaticOffset;
  const newData = new Uint8ClampedArray(data);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      
      // Red channel offset right
      const rX = Math.min(width - 1, x + offset);
      const rI = (y * width + rX) * 4;
      
      // Blue channel offset left
      const bX = Math.max(0, x - offset);
      const bI = (y * width + bX) * 4;
      
      newData[i] = data[rI];
      newData[i + 1] = data[i + 1];
      newData[i + 2] = data[bI + 2];
    }
  }
  
  data.set(newData);
}

function applyDatamosh(data, width, height) {
  // Reduced complexity for better performance
  const maxBlocks = Math.min(effectParams.datamoshBlocks, 8); // Cap at 8 blocks max
  for (let i = 0; i < maxBlocks; i++) {
    const blockSize = Math.random() * 20 + 5; // Smaller blocks
    const sourceX = Math.floor(Math.random() * (width - blockSize));
    const sourceY = Math.floor(Math.random() * (height - blockSize));
    const targetX = Math.floor(Math.random() * (width - blockSize));
    const targetY = Math.floor(Math.random() * (height - blockSize));
    
    // Copy block with bounds checking
    for (let y = 0; y < blockSize; y++) {
      for (let x = 0; x < blockSize; x++) {
        const sourceI = ((sourceY + y) * width + (sourceX + x)) * 4;
        const targetI = ((targetY + y) * width + (targetX + x)) * 4;
        
        if (sourceI >= 0 && sourceI < data.length - 3 && targetI >= 0 && targetI < data.length - 3) {
          data[targetI] = data[sourceI];
          data[targetI + 1] = data[sourceI + 1];
          data[targetI + 2] = data[sourceI + 2];
        }
      }
    }
  }
}

function applyHalftone(data, width, height) {
  const dotSize = effectParams.halftoneSize;
  const spacing = 8;
  
  for (let y = 0; y < height; y += spacing) {
    for (let x = 0; x < width; x += spacing) {
      // Sample average brightness in this area
      let totalBrightness = 0;
      let sampleCount = 0;
      
      for (let dy = 0; dy < spacing && y + dy < height; dy++) {
        for (let dx = 0; dx < spacing && x + dx < width; dx++) {
          const i = ((y + dy) * width + (x + dx)) * 4;
          const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
          totalBrightness += brightness;
          sampleCount++;
        }
      }
      
      const avgBrightness = totalBrightness / sampleCount;
      const dotRadius = (avgBrightness / 255) * dotSize;
      
      // Draw halftone dot
      for (let dy = 0; dy < spacing && y + dy < height; dy++) {
        for (let dx = 0; dx < spacing && x + dx < width; dx++) {
          const i = ((y + dy) * width + (x + dx)) * 4;
          const centerX = x + spacing / 2;
          const centerY = y + spacing / 2;
          const distance = Math.sqrt((x + dx - centerX) ** 2 + (y + dy - centerY) ** 2);
          
          if (distance <= dotRadius) {
            data[i] = 0;     // R
            data[i + 1] = 0; // G
            data[i + 2] = 0; // B
          } else {
            data[i] = 255;     // R
            data[i + 1] = 255; // G
            data[i + 2] = 255; // B
          }
        }
      }
    }
  }
}

function applyKaleidoscope(data, width, height) {
  const centerX = width / 2;
  const centerY = height / 2;
  const segments = effectParams.kaleidoscopeSegments;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      
      // Calculate angle and distance from center
      const dx = x - centerX;
      const dy = y - centerY;
      const angle = Math.atan2(dy, dx);
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Map to segment
      const segmentAngle = (2 * Math.PI) / segments;
      const normalizedAngle = ((angle % segmentAngle) + segmentAngle) % segmentAngle;
      const mappedAngle = normalizedAngle;
      
      // Calculate source coordinates
      const sourceX = Math.floor(centerX + distance * Math.cos(mappedAngle));
      const sourceY = Math.floor(centerY + distance * Math.sin(mappedAngle));
      
      if (sourceX >= 0 && sourceX < width && sourceY >= 0 && sourceY < height) {
        const sourceI = (sourceY * width + sourceX) * 4;
        data[i] = data[sourceI];
        data[i + 1] = data[sourceI + 1];
        data[i + 2] = data[sourceI + 2];
      }
    }
  }
}

function applyWaveDistort(data, width, height) {
  const newData = new Uint8ClampedArray(data);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      
      // Calculate wave distortion
      const waveX = Math.sin(y * 0.05) * effectParams.waveIntensity;
      const waveY = Math.cos(x * 0.03) * (effectParams.waveIntensity / 2);
      
      const newX = Math.max(0, Math.min(width - 1, x + waveX));
      const newY = Math.max(0, Math.min(height - 1, y + waveY));
      
      const newI = (newY * width + newX) * 4;
      
      if (newI >= 0 && newI < data.length - 3) {
        newData[i] = data[newI];
        newData[i + 1] = data[newI + 1];
        newData[i + 2] = data[newI + 2];
        newData[i + 3] = data[newI + 3];
      }
    }
  }
  
  data.set(newData);
}

// ================================================================
//  EFFECT PARAMETER CONTROLS
// ================================================================

function initializeEffectParameters() {
  // Chromatic aberration slider
  const chromaticSlider = document.getElementById('chromaticSlider');
  const chromaticValue = document.getElementById('chromaticValue');
  if (chromaticSlider && chromaticValue) {
    chromaticSlider.addEventListener('input', (e) => {
      effectParams.chromaticOffset = parseInt(e.target.value);
      chromaticValue.textContent = effectParams.chromaticOffset;
      if (currentEffect === 'chromatic-aberration') {
        // Reapply effect with new parameters
        const video = document.getElementById('webcam1');
        if (video) {
          applyEffectToVideo(video, currentEffect);
        }
      }
    });
  }
  
  // Datamosh slider
  const datamoshSlider = document.getElementById('datamoshSlider');
  const datamoshValue = document.getElementById('datamoshValue');
  if (datamoshSlider && datamoshValue) {
    datamoshSlider.addEventListener('input', (e) => {
      effectParams.datamoshBlocks = parseInt(e.target.value);
      datamoshValue.textContent = effectParams.datamoshBlocks;
      if (currentEffect === 'datamosh') {
        const video = document.getElementById('webcam1');
        if (video) {
          applyEffectToVideo(video, currentEffect);
        }
      }
    });
  }
  
  // Halftone slider
  const halftoneSlider = document.getElementById('halftoneSlider');
  const halftoneValue = document.getElementById('halftoneValue');
  if (halftoneSlider && halftoneValue) {
    halftoneSlider.addEventListener('input', (e) => {
      effectParams.halftoneSize = parseInt(e.target.value);
      halftoneValue.textContent = effectParams.halftoneSize;
      if (currentEffect === 'halftone') {
        const video = document.getElementById('webcam1');
        if (video) {
          applyEffectToVideo(video, currentEffect);
        }
      }
    });
  }
  
  // Kaleidoscope slider
  const kaleidoscopeSlider = document.getElementById('kaleidoscopeSlider');
  const kaleidoscopeValue = document.getElementById('kaleidoscopeValue');
  if (kaleidoscopeSlider && kaleidoscopeValue) {
    kaleidoscopeSlider.addEventListener('input', (e) => {
      effectParams.kaleidoscopeSegments = parseInt(e.target.value);
      kaleidoscopeValue.textContent = effectParams.kaleidoscopeSegments;
      if (currentEffect === 'kaleidoscope') {
        const video = document.getElementById('webcam1');
        if (video) {
          applyEffectToVideo(video, currentEffect);
        }
      }
    });
  }
  
  // Wave distort slider
  const waveSlider = document.getElementById('waveSlider');
  const waveValue = document.getElementById('waveValue');
  if (waveSlider && waveValue) {
    waveSlider.addEventListener('input', (e) => {
      effectParams.waveIntensity = parseInt(e.target.value);
      waveValue.textContent = effectParams.waveIntensity;
      if (currentEffect === 'wave-distort') {
        const video = document.getElementById('webcam1');
        if (video) {
          applyEffectToVideo(video, currentEffect);
        }
      }
    });
  }
}

// Export functions for use in main.js
window.SensorEffects = {
  applyEffectToVideo,
  clearAllEffects,
  initializeEffectParameters,
  stopRealTimeProcessing,
  effectParams
};
