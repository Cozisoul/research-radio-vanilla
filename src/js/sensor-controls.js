// ================================================================
//  SENSOR CONTROLS MODULE
//  Handles webcam initialization, computer vision, and downloads
// ================================================================

// Sensor state variables
let isSensorModalOpen = false;
let currentEffect = 'none';
let isCyclingEffects = false;
let effectCycleInterval = null;
let webcamStreams = [];
let computerVisionEnabled = false;
let faceDetectionEnabled = false;
let objectDetectionEnabled = false;
let emotionDetectionEnabled = false;
let poseDetectionEnabled = false;

// ================================================================
//  WEBCAM FUNCTIONS
// ================================================================

async function initializeWebcams() {
  console.log('Initializing webcams...');
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false
    });
    
    const video = document.getElementById('webcam1');
    if (video) {
      video.srcObject = stream;
      video.play();
      
      // Apply current effect
      if (window.SensorEffects) {
        window.SensorEffects.applyEffectToVideo(video, currentEffect);
      }
      
      console.log('Webcam initialized');
    }
    
    // Store stream for cleanup
    webcamStreams.push(stream);
    
    // Update sensor status
    const sensorStatus = document.getElementById('sensor-status');
    if (sensorStatus) {
      sensorStatus.textContent = '* SENSOR/FX: ONLINE';
      sensorStatus.style.color = 'var(--clr-success)';
    }
    
    console.log('Webcam access granted');
  } catch (error) {
    console.error('Error accessing webcam:', error);
    const sensorStatus = document.getElementById('sensor-status');
    if (sensorStatus) {
      sensorStatus.textContent = '* SENSOR/FX: ERROR';
      sensorStatus.style.color = 'var(--clr-error)';
    }
  }
}

function stopWebcams() {
  console.log('Stopping webcams...');
  
  // Stop all webcam streams
  webcamStreams.forEach(stream => {
    stream.getTracks().forEach(track => track.stop());
  });
  webcamStreams = [];
  
  // Stop real-time processing
  if (window.SensorEffects) {
    window.SensorEffects.stopRealTimeProcessing();
  }
  
  // Clear video element
  const video = document.getElementById('webcam1');
  if (video) {
    video.srcObject = null;
    video.style.background = 'var(--clr-border)';
    video.style.display = 'block';
    video.innerHTML = '';
  }
  
  // Update sensor status
  const sensorStatus = document.getElementById('sensor-status');
  if (sensorStatus) {
    sensorStatus.textContent = '* SENSOR/FX: OFFLINE';
    sensorStatus.style.color = 'var(--clr-muted)';
  }
}

// ================================================================
//  EFFECT CONTROLS
// ================================================================

function handleEffectChange(effect) {
  currentEffect = effect;
  console.log(`Changing effect to: ${effect}`);
  
  // Update active button
  document.querySelectorAll('.effect-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.effect === effect) {
      btn.classList.add('active');
    }
  });
  
  // Show/hide parameter controls
  showEffectParameters(effect);
  
  // Apply effect to the single webcam video
  const video = document.getElementById('webcam1');
  if (video && window.SensorEffects) {
    window.SensorEffects.applyEffectToVideo(video, effect);
  }
}

function showEffectParameters(effect) {
  const parametersDiv = document.getElementById('effectParameters');
  if (!parametersDiv) return;
  
  // Hide all parameter groups
  document.querySelectorAll('.parameter-group').forEach(group => {
    group.style.display = 'none';
  });
  
  // Show parameters for current effect
  if (effect === 'none') {
    parametersDiv.style.display = 'none';
  } else {
    parametersDiv.style.display = 'block';
    const paramGroup = document.getElementById(`${effect.replace('-', '')}Params`);
    if (paramGroup) {
      paramGroup.style.display = 'block';
    }
  }
}

function handleCycleEffects() {
  isCyclingEffects = !isCyclingEffects;
  
  if (isCyclingEffects) {
    const cycleBtn = document.getElementById('cycleEffects');
    if (cycleBtn) {
      cycleBtn.classList.add('active');
    }
    const effects = ['none', 'chromatic-aberration', 'datamosh', 'halftone', 'kaleidoscope', 'wave-distort'];
    let effectIndex = 0;
    
    effectCycleInterval = setInterval(() => {
      handleEffectChange(effects[effectIndex]);
      effectIndex = (effectIndex + 1) % effects.length;
    }, 2000);
  } else {
    const cycleBtn = document.getElementById('cycleEffects');
    if (cycleBtn) {
      cycleBtn.classList.remove('active');
    }
    if (effectCycleInterval) {
      clearInterval(effectCycleInterval);
      effectCycleInterval = null;
    }
  }
}

// ================================================================
//  COMPUTER VISION FUNCTIONS
// ================================================================

function initializeComputerVision() {
  console.log('Initializing Computer Vision...');
  
  // Check if browser supports required APIs
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('Computer Vision requires camera access');
    return false;
  }
  
  // Only start if not already enabled
  if (!computerVisionEnabled) {
    computerVisionEnabled = true;
    startComputerVisionAnalysis();
    console.log('Computer Vision analysis started');
  }
  return true;
}

function startComputerVisionAnalysis() {
  if (!computerVisionEnabled) return;
  
  const video = document.getElementById('webcam1');
  if (video && video.srcObject) {
    analyzeVideoFrame(video, 0);
  }
  requestAnimationFrame(startComputerVisionAnalysis);
}

function analyzeVideoFrame(video, camIndex) {
  if (!video || !video.videoWidth || !video.videoHeight) return;
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  const detections = [];
  
  if (faceDetectionEnabled) {
    const faces = detectFaces(imageData, canvas.width, canvas.height, camIndex);
    detections.push(...faces);
  }
  
  if (objectDetectionEnabled) {
    const objects = detectObjects(imageData, canvas.width, canvas.height, camIndex);
    detections.push(...objects);
  }
  
  if (emotionDetectionEnabled) {
    const emotions = detectEmotions(imageData, canvas.width, canvas.height, camIndex);
    detections.push(...emotions);
  }
  
  if (poseDetectionEnabled) {
    const poses = detectPoses(imageData, canvas.width, canvas.height, camIndex);
    detections.push(...poses);
  }
  
  // Draw detection overlays
  if (detections.length > 0) {
    drawDetectionOverlay(camIndex, detections, 'mixed');
  }
  
  // Analyze colors and motion
  analyzeColors(imageData, canvas.width, canvas.height, camIndex);
  detectMotion(imageData, canvas.width, canvas.height, camIndex);
}

function detectFaces(imageData, width, height, camIndex) {
  const faces = [];
  const data = imageData.data;
  
  // Simple face detection using brightness patterns
  for (let y = 0; y < height - 50; y += 10) {
    for (let x = 0; x < width - 50; x += 10) {
      const faceScore = analyzeFacePattern(data, width, x, y);
      if (faceScore > 0.7) {
        faces.push({
          type: 'face',
          x: x,
          y: y,
          width: 50,
          height: 50,
          confidence: faceScore
        });
      }
    }
  }
  
  return faces;
}

function analyzeFacePattern(data, width, startX, startY) {
  let totalBrightness = 0;
  let sampleCount = 0;
  
  for (let y = startY; y < startY + 50; y++) {
    for (let x = startX; x < startX + 50; x++) {
      const i = (y * width + x) * 4;
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      totalBrightness += brightness;
      sampleCount++;
    }
  }
  
  const avgBrightness = totalBrightness / sampleCount;
  return avgBrightness / 255;
}

function detectObjects(imageData, width, height, camIndex) {
  const objects = [];
  const data = imageData.data;
  
  // Simple object detection using edge detection
  for (let y = 0; y < height - 30; y += 15) {
    for (let x = 0; x < width - 30; x += 15) {
      const edgeScore = calculateEdgeScore(data, width, x, y, 30, 30);
      if (edgeScore > 0.6) {
        objects.push({
          type: 'object',
          x: x,
          y: y,
          width: 30,
          height: 30,
          confidence: edgeScore
        });
      }
    }
  }
  
  return objects;
}

function calculateEdgeScore(data, width, startX, startY, objWidth, objHeight) {
  let edgeCount = 0;
  let totalPixels = 0;
  
  for (let y = startY; y < startY + objHeight; y++) {
    for (let x = startX; x < startX + objWidth; x++) {
      const i = (y * width + x) * 4;
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      
      // Check neighboring pixels for edges
      if (x > startX && x < startX + objWidth - 1 && y > startY && y < startY + objHeight - 1) {
        const rightI = (y * width + (x + 1)) * 4;
        const rightBrightness = (data[rightI] + data[rightI + 1] + data[rightI + 2]) / 3;
        const bottomI = ((y + 1) * width + x) * 4;
        const bottomBrightness = (data[bottomI] + data[bottomI + 1] + data[bottomI + 2]) / 3;
        
        if (Math.abs(brightness - rightBrightness) > 30 || Math.abs(brightness - bottomBrightness) > 30) {
          edgeCount++;
        }
      }
      
      totalPixels++;
    }
  }
  
  return edgeCount / totalPixels;
}

function detectEmotions(imageData, width, height, camIndex) {
  const emotions = [];
  const data = imageData.data;
  
  // Simple emotion detection based on color dominance
  let redCount = 0, greenCount = 0, blueCount = 0;
  let totalPixels = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    if (r > g && r > b) redCount++;
    else if (g > r && g > b) greenCount++;
    else if (b > r && b > g) blueCount++;
    
    totalPixels++;
  }
  
  const redRatio = redCount / totalPixels;
  const greenRatio = greenCount / totalPixels;
  const blueRatio = blueCount / totalPixels;
  
  if (redRatio > 0.4) {
    emotions.push({
      type: 'emotion',
      x: width / 2,
      y: height / 2,
      width: 50,
      height: 50,
      confidence: redRatio,
      emotion: 'excited'
    });
  }
  
  return emotions;
}

function detectPoses(imageData, width, height, camIndex) {
  const poses = [];
  const data = imageData.data;
  
  // Simple pose detection using human shape patterns
  for (let y = 0; y < height - 100; y += 20) {
    for (let x = 0; x < width - 50; x += 20) {
      const poseScore = analyzePosePattern(data, width, x, y);
      if (poseScore > 0.5) {
        poses.push({
          type: 'pose',
          x: x,
          y: y,
          width: 50,
          height: 100,
          confidence: poseScore
        });
      }
    }
  }
  
  return poses;
}

function analyzePosePattern(data, width, startX, startY) {
  let bodyScore = 0;
  let sampleCount = 0;
  
  // Check for vertical body shape
  for (let y = startY; y < startY + 100; y += 5) {
    for (let x = startX; x < startX + 50; x += 5) {
      const i = (y * width + x) * 4;
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      
      // Look for skin-like colors (flesh tones)
      if (data[i] > 100 && data[i + 1] > 80 && data[i + 2] > 60 && data[i] > data[i + 2]) {
        bodyScore++;
      }
      
      sampleCount++;
    }
  }
  
  return bodyScore / sampleCount;
}

function analyzeColors(imageData, width, height, camIndex) {
  const data = imageData.data;
  let r = 0, g = 0, b = 0;
  let pixelCount = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    pixelCount++;
  }
  
  const avgR = Math.round(r / pixelCount);
  const avgG = Math.round(g / pixelCount);
  const avgB = Math.round(b / pixelCount);
  
  updateColorDisplay(camIndex, { r: avgR, g: avgG, b: avgB });
}

let previousFrame = null;

function detectMotion(imageData, width, height, camIndex) {
  if (!previousFrame) {
    previousFrame = new Uint8ClampedArray(imageData.data);
    return;
  }
  
  const data = imageData.data;
  let motionPixels = 0;
  let totalPixels = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    const currentBrightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const previousBrightness = (previousFrame[i] + previousFrame[i + 1] + previousFrame[i + 2]) / 3;
    
    if (Math.abs(currentBrightness - previousBrightness) > 30) {
      motionPixels++;
    }
    
    totalPixels++;
  }
  
  const motionLevel = motionPixels / totalPixels;
  updateMotionDisplay(camIndex, motionLevel);
  
  // Update previous frame
  previousFrame.set(data);
}

function drawDetectionOverlay(camIndex, detections, type) {
  const webcamItem = document.querySelector(`[data-cam="${camIndex + 1}"]`);
  if (!webcamItem) return;
  
  // Remove existing overlay
  const existingOverlay = webcamItem.querySelector('.detection-overlay');
  if (existingOverlay) {
    existingOverlay.remove();
  }
  
  // Create new overlay
  const overlay = document.createElement('div');
  overlay.className = 'detection-overlay';
  overlay.style.position = 'absolute';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '5';
  
  detections.forEach(detection => {
    const box = document.createElement('div');
    box.className = `detection-box ${detection.type}`;
    box.style.position = 'absolute';
    box.style.left = `${(detection.x / 640) * 100}%`;
    box.style.top = `${(detection.y / 480) * 100}%`;
    box.style.width = `${(detection.width / 640) * 100}%`;
    box.style.height = `${(detection.height / 480) * 100}%`;
    box.style.border = '2px solid #00ff00';
    box.style.borderRadius = '4px';
    
    const label = document.createElement('div');
    label.className = 'detection-label';
    label.textContent = `${detection.type.toUpperCase()} ${Math.round(detection.confidence * 100)}%`;
    label.style.position = 'absolute';
    label.style.top = '-20px';
    label.style.left = '0';
    label.style.background = '#00ff00';
    label.style.color = '#000';
    label.style.padding = '2px 4px';
    label.style.fontSize = '10px';
    label.style.fontFamily = 'monospace';
    
    box.appendChild(label);
    overlay.appendChild(box);
  });
  
  webcamItem.appendChild(overlay);
}

function updateColorDisplay(camIndex, color) {
  const colorDisplay = document.querySelector(`[data-cam="${camIndex + 1}"] .color-display`);
  if (!colorDisplay) return;
  
  colorDisplay.innerHTML = `
    <div class="color-swatch" style="background: rgb(${color.r}, ${color.g}, ${color.b})"></div>
    <div class="color-text">R: ${color.r} G: ${color.g} B: ${color.b}</div>
  `;
}

function updateMotionDisplay(camIndex, motionLevel) {
  const motionDisplay = document.querySelector(`[data-cam="${camIndex + 1}"] .motion-display`);
  if (!motionDisplay) return;
  
  const motionPercent = Math.round(motionLevel * 100);
  motionDisplay.innerHTML = `
    <div class="motion-bar">
      <div class="motion-fill" style="width: ${motionPercent}%"></div>
    </div>
    <div class="motion-text">Motion: ${motionPercent}%</div>
  `;
}

function toggleComputerVision(cvType) {
  const button = document.querySelector(`[data-cv="${cvType}"]`);
  if (!button) return;
  
  console.log(`Toggling ${cvType}...`);
  
  switch (cvType) {
    case 'face-detection':
      faceDetectionEnabled = !faceDetectionEnabled;
      break;
    case 'object-detection':
      objectDetectionEnabled = !objectDetectionEnabled;
      break;
    case 'emotion-detection':
      emotionDetectionEnabled = !emotionDetectionEnabled;
      break;
    case 'pose-detection':
      poseDetectionEnabled = !poseDetectionEnabled;
      break;
  }
  
  // Update button state
  if (faceDetectionEnabled || objectDetectionEnabled || emotionDetectionEnabled || poseDetectionEnabled) {
    button.classList.add('active');
    if (!computerVisionEnabled) {
      initializeComputerVision();
    }
  } else {
    button.classList.remove('active');
    if (!faceDetectionEnabled && !objectDetectionEnabled && !emotionDetectionEnabled && !poseDetectionEnabled) {
      computerVisionEnabled = false;
    }
  }
  
  console.log(`Computer Vision - ${cvType}: ${button.classList.contains('active') ? 'ON' : 'OFF'}`);
  console.log(`CV Status - Faces: ${faceDetectionEnabled}, Objects: ${objectDetectionEnabled}, Emotions: ${emotionDetectionEnabled}, Poses: ${poseDetectionEnabled}`);
}

// ================================================================
//  DOWNLOAD FUNCTIONS
// ================================================================

function downloadWebcamFrame(camId, withEffects = true) {
  const video = document.getElementById(`webcam${camId}`);
  if (!video || !video.srcObject) {
    console.log('No webcam feed available for download');
    return;
  }
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth || 320;
  canvas.height = video.videoHeight || 240;
  
  // Draw video frame
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  // Apply effects if requested
  if (withEffects && currentEffect !== 'none') {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyAdvancedEffectToCanvas(ctx, canvas.width, canvas.height, currentEffect);
  }
  
  // Convert to blob and download
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webcam-${camId}-${withEffects ? 'processed' : 'raw'}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    console.log(`Downloaded ${withEffects ? 'processed' : 'raw'} frame from webcam ${camId}`);
  }, 'image/png');
}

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

// Import effect functions from sensor-effects.js
function applyChromaticAberration(data, width, height) {
  if (window.SensorEffects) {
    window.SensorEffects.applyChromaticAberration(data, width, height);
  }
}

function applyDatamosh(data, width, height) {
  if (window.SensorEffects) {
    window.SensorEffects.applyDatamosh(data, width, height);
  }
}

function applyHalftone(data, width, height) {
  if (window.SensorEffects) {
    window.SensorEffects.applyHalftone(data, width, height);
  }
}

function applyKaleidoscope(data, width, height) {
  if (window.SensorEffects) {
    window.SensorEffects.applyKaleidoscope(data, width, height);
  }
}

function applyWaveDistort(data, width, height) {
  if (window.SensorEffects) {
    window.SensorEffects.applyWaveDistort(data, width, height);
  }
}

// ================================================================
//  MODAL FUNCTIONS
// ================================================================

function openSensorModal() {
  const modal = document.getElementById('sensorModal');
  if (modal) {
    modal.style.display = 'flex';
    isSensorModalOpen = true;
    
    // Initialize webcams
    initializeWebcams();
    
    // Initialize computer vision
    initializeComputerVision();
    
    console.log('Sensor modal opened');
  }
}

function closeSensorModal() {
  const modal = document.getElementById('sensorModal');
  if (modal) {
    modal.style.display = 'none';
    isSensorModalOpen = false;
    
    // Stop webcams
    stopWebcams();
    
    // Stop computer vision
    computerVisionEnabled = false;
    
    console.log('Sensor modal closed');
  }
}

// Export functions for use in main.js
window.SensorControls = {
  initializeWebcams,
  stopWebcams,
  handleEffectChange,
  showEffectParameters,
  handleCycleEffects,
  initializeComputerVision,
  toggleComputerVision,
  downloadWebcamFrame,
  openSensorModal,
  closeSensorModal,
  clearAllEffects: () => {
    if (window.SensorEffects) {
      window.SensorEffects.clearAllEffects();
    }
  }
};
