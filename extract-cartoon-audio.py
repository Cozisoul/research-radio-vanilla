#!/usr/bin/env python3
"""
Extract real cartoon audio and create GIFs for Project Nostalgia
"""

import requests
import json
import os
import subprocess
from pathlib import Path
import time

def download_audio_from_youtube(video_id, output_path):
    """Download audio from YouTube video"""
    try:
        # Use yt-dlp to download audio
        cmd = [
            'yt-dlp',
            '--extract-audio',
            '--audio-format', 'mp3',
            '--output', output_path,
            f'https://www.youtube.com/watch?v={video_id}'
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Downloaded audio for {video_id}")
            return True
        else:
            print(f"❌ Failed to download audio for {video_id}: {result.stderr}")
            return False
    except Exception as e:
        print(f"❌ Error downloading audio for {video_id}: {e}")
        return False

def create_gif_from_video(video_id, output_path, start_time=0, duration=5):
    """Create GIF from YouTube video"""
    try:
        # Use yt-dlp to download video segment
        temp_video = f"temp_{video_id}.mp4"
        cmd = [
            'yt-dlp',
            '--format', 'best[height<=480]',
            '--output', temp_video,
            f'https://www.youtube.com/watch?v={video_id}'
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"❌ Failed to download video for {video_id}")
            return False
        
        # Convert to GIF using ffmpeg
        gif_cmd = [
            'ffmpeg',
            '-i', temp_video,
            '-ss', str(start_time),
            '-t', str(duration),
            '-vf', 'fps=10,scale=320:-1:flags=lanczos',
            '-y',
            output_path
        ]
        
        result = subprocess.run(gif_cmd, capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Created GIF for {video_id}")
            # Clean up temp file
            os.remove(temp_video)
            return True
        else:
            print(f"❌ Failed to create GIF for {video_id}: {result.stderr}")
            # Clean up temp file
            if os.path.exists(temp_video):
                os.remove(temp_video)
            return False
    except Exception as e:
        print(f"❌ Error creating GIF for {video_id}: {e}")
        return False

def process_cartoon_data():
    """Process cartoon data and extract audio/GIFs"""
    print("🎬 Processing cartoon data for Project Nostalgia...")
    
    # Load cartoon data
    with open('src/data/cartoon_content.json', 'r') as f:
        data = json.load(f)
    
    cartoons = data.get('cartoons', [])
    print(f"📺 Found {len(cartoons)} cartoons to process")
    
    # Create output directories
    audio_dir = Path('src/data/audio')
    gif_dir = Path('src/data/gifs')
    audio_dir.mkdir(parents=True, exist_ok=True)
    gif_dir.mkdir(parents=True, exist_ok=True)
    
    processed_cartoons = []
    
    for i, cartoon in enumerate(cartoons[:5]):  # Process first 5 for testing
        print(f"\n🎬 Processing {i+1}/{min(5, len(cartoons))}: {cartoon['title']}")
        
        video_id = cartoon['id']
        title = cartoon['title']
        
        # Create safe filename
        safe_title = "".join(c for c in title if c.isalnum() or c in (' ', '-', '_')).rstrip()
        safe_title = safe_title.replace(' ', '_')[:50]
        
        # Download audio
        audio_path = audio_dir / f"{safe_title}_{video_id}.mp3"
        if not audio_path.exists():
            if download_audio_from_youtube(video_id, str(audio_path)):
                cartoon['audioPath'] = str(audio_path)
            else:
                cartoon['audioPath'] = None
        else:
            cartoon['audioPath'] = str(audio_path)
            print(f"✅ Audio already exists for {video_id}")
        
        # Create GIF
        gif_path = gif_dir / f"{safe_title}_{video_id}.gif"
        if not gif_path.exists():
            if create_gif_from_video(video_id, str(gif_path), start_time=0, duration=5):
                cartoon['gifPath'] = str(gif_path)
            else:
                cartoon['gifPath'] = None
        else:
            cartoon['gifPath'] = str(gif_path)
            print(f"✅ GIF already exists for {video_id}")
        
        processed_cartoons.append(cartoon)
        
        # Be polite to YouTube
        time.sleep(2)
    
    # Save processed data
    output_data = {'cartoons': processed_cartoons}
    with open('src/data/processed_cartoons.json', 'w') as f:
        json.dump(output_data, f, indent=2)
    
    print(f"\n🎉 Processing complete! Processed {len(processed_cartoons)} cartoons")
    print(f"📁 Audio files saved to: {audio_dir}")
    print(f"📁 GIF files saved to: {gif_dir}")
    print(f"📁 Processed data saved to: src/data/processed_cartoons.json")

if __name__ == "__main__":
    process_cartoon_data()
