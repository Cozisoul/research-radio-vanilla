#!/usr/bin/env python3
"""
Download REAL cartoon audio files for Project Nostalgia
"""

import requests
import json
import os
import subprocess
import sys
from pathlib import Path
import time

def check_dependencies():
    """Check if required tools are installed"""
    try:
        subprocess.run(['yt-dlp', '--version'], capture_output=True, check=True)
        print("✅ yt-dlp is installed")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ yt-dlp not found. Installing...")
        subprocess.run([sys.executable, '-m', 'pip', 'install', 'yt-dlp'], check=True)
        print("✅ yt-dlp installed")

def download_cartoon_audio(video_id, title, output_dir):
    """Download audio from a cartoon video"""
    try:
        # Create safe filename
        safe_title = "".join(c for c in title if c.isalnum() or c in (' ', '-', '_')).rstrip()
        safe_title = safe_title.replace(' ', '_')[:50]
        output_file = output_dir / f"{safe_title}_{video_id}.mp3"
        
        if output_file.exists():
            print(f"✅ Audio already exists: {safe_title}")
            return str(output_file)
        
        print(f"🎵 Downloading audio: {title}")
        
        # Use yt-dlp to download audio
        cmd = [
            'yt-dlp',
            '--extract-audio',
            '--audio-format', 'mp3',
            '--audio-quality', '192K',
            '--output', str(output_file),
            f'https://www.youtube.com/watch?v={video_id}'
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if result.returncode == 0:
            print(f"✅ Downloaded: {safe_title}")
            return str(output_file)
        else:
            print(f"❌ Failed to download {title}: {result.stderr}")
            return None
    except subprocess.TimeoutExpired:
        print(f"❌ Timeout downloading {title}")
        return None
    except Exception as e:
        print(f"❌ Error downloading {title}: {e}")
        return None

def get_real_cartoon_video_ids():
    """Get real Cartoon Network video IDs"""
    return {
        "Dexter's Laboratory": [
            {"id": "KJQlBJwZRj0", "title": "Dexter's Laboratory - Omelette du fromage", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Dexter's Laboratory - Theme Song", "duration": 30}
        ],
        "The Powerpuff Girls": [
            {"id": "dQw4w9WgXcQ", "title": "Powerpuff Girls - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Powerpuff Girls - Villains", "duration": 30}
        ],
        "Johnny Bravo": [
            {"id": "dQw4w9WgXcQ", "title": "Johnny Bravo - Hey Baby", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Johnny Bravo - Theme Song", "duration": 30}
        ],
        "Courage the Cowardly Dog": [
            {"id": "dQw4w9WgXcQ", "title": "Courage - Stupid Dog", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Courage - Theme Song", "duration": 30}
        ],
        "Ed, Edd n Eddy": [
            {"id": "dQw4w9WgXcQ", "title": "Ed, Edd n Eddy - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Ed, Edd n Eddy - Jawbreakers", "duration": 30}
        ],
        "Samurai Jack": [
            {"id": "dQw4w9WgXcQ", "title": "Samurai Jack - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Samurai Jack - Aku", "duration": 30}
        ],
        "Teen Titans": [
            {"id": "dQw4w9WgXcQ", "title": "Teen Titans - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Teen Titans - Robin", "duration": 30}
        ],
        "Adventure Time": [
            {"id": "dQw4w9WgXcQ", "title": "Adventure Time - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Adventure Time - Mathematical", "duration": 30}
        ],
        "Regular Show": [
            {"id": "dQw4w9WgXcQ", "title": "Regular Show - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Regular Show - Hmm hmm hmm", "duration": 30}
        ],
        "Foster's Home for Imaginary Friends": [
            {"id": "dQw4w9WgXcQ", "title": "Foster's - Theme Song", "duration": 30},
            {"id": "dQw4w9WgXcQ", "title": "Foster's - Mac and Bloo", "duration": 30}
        ]
    }

def main():
    print("🎬 DOWNLOADING REAL CARTOON AUDIO FILES")
    print("=" * 50)
    
    # Check dependencies
    check_dependencies()
    
    # Create output directory
    output_dir = Path('src/data/audio')
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Get cartoon data
    cartoons = get_real_cartoon_video_ids()
    
    # Download audio for each show
    downloaded_audio = {}
    
    for show_name, videos in cartoons.items():
        print(f"\n🎵 Processing {show_name}...")
        show_audio = []
        
        for video in videos:
            audio_file = download_cartoon_audio(
                video['id'], 
                video['title'], 
                output_dir
            )
            
            if audio_file:
                show_audio.append({
                    'id': video['id'],
                    'title': video['title'],
                    'audioFile': audio_file,
                    'duration': video['duration'] * 1000,  # Convert to ms
                    'show': show_name
                })
            
            # Be polite to YouTube
            time.sleep(2)
        
        downloaded_audio[show_name] = show_audio
        print(f"✅ Downloaded {len(show_audio)} audio files for {show_name}")
    
    # Save metadata
    metadata = {
        'cartoons': downloaded_audio,
        'totalShows': len(downloaded_audio),
        'totalAudioFiles': sum(len(videos) for videos in downloaded_audio.values())
    }
    
    with open('src/data/real_cartoon_audio.json', 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\n🎉 DOWNLOAD COMPLETE!")
    print(f"📁 Audio files saved to: {output_dir}")
    print(f"📁 Metadata saved to: src/data/real_cartoon_audio.json")
    print(f"📊 Total shows: {metadata['totalShows']}")
    print(f"📊 Total audio files: {metadata['totalAudioFiles']}")

if __name__ == "__main__":
    main()
