# Project Nostalgia Development Notebooks

This directory contains Jupyter notebooks for developing and testing the Project Nostalgia system locally before integrating it into the main site.

## Setup

### Option 1: Use Conda Environment (Recommended)

1. **Activate the ai-chatbot environment:**
   ```bash
   conda activate ai-chatbot
   ```

2. **Start the notebook:**
   ```bash
   python start_notebook.py
   ```
   OR on Windows: `start_notebook.bat`

### Option 2: Manual Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Start Jupyter notebook:**
   ```bash
   jupyter notebook
   ```

3. **Open the development notebook:**
   - `nostalgia_development.ipynb` - Main development notebook

## Features

### 🎬 YouTube Video Validation
- Test video IDs for accessibility
- Extract video IDs from URLs
- Validate embedding capabilities
- Track working vs broken videos

### 🎵 Audio Analysis
- Generate test audio signals
- Analyze frequency content
- Extract audio features (RMS, peak, dominant frequencies)
- Generate SVG waveforms

### 📚 Content Management
- Store validated video data
- Random video selection
- Export to JSON for web integration
- Track metadata and statistics

### 🔧 Development Tools
- Interactive testing environment
- Real-time validation results
- Easy export to web format
- Comprehensive logging

## Usage

### Testing Video IDs
```python
# Test a single video
validator.test_video('VIDEO_ID', 'Video Title')

# Test multiple videos
for video_id, title in test_videos:
    validator.test_video(video_id, title)

# Display results
validator.display_results()
```

### Managing Content
```python
# Add video to database
video_data = {
    'id': 'VIDEO_ID',
    'title': 'Video Title',
    'show': 'Show Name',
    'character': 'Character Name',
    'duration': 30,
    'sentiment': 'nostalgic'
}
content_manager.add_video(video_data, is_valid=True)

# Get random video
random_video = content_manager.get_random_video()

# Export for web
content_manager.export_to_json('nostalgia_content.json')
```

### Audio Analysis
```python
# Generate test audio
signal, t = audio_analyzer.generate_test_audio(frequency=440, duration=5)

# Analyze audio
analysis = audio_analyzer.analyze_audio(signal)

# Generate SVG waveform
svg = audio_analyzer.generate_waveform_svg(signal)
display(HTML(svg))
```

## Research Targets

The notebook includes research targets for classic Cartoon Network shows:

1. Dexter's Laboratory
2. The Powerpuff Girls
3. Johnny Bravo
4. Courage the Cowardly Dog
5. Ed, Edd n Eddy
6. Samurai Jack
7. Teen Titans
8. Adventure Time
9. Regular Show
10. Foster's Home for Imaginary Friends

## Next Steps

1. **Research real cartoon video IDs** - Use the validator to test actual YouTube videos
2. **Build audio processing pipeline** - Implement real-time audio analysis
3. **Create SVG generation system** - Build dynamic waveform visualizations
4. **Test web integration** - Ensure everything works in the browser
5. **Optimize performance** - Make sure real-time processing is smooth

## Files

- `nostalgia_development.ipynb` - Main development notebook
- `requirements.txt` - Python dependencies
- `README.md` - This file
- `data/` - Exported data files (created by notebook)
