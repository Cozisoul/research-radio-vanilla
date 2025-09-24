#!/usr/bin/env python3
"""
Quick test script to validate YouTube video IDs
"""

import requests
import json
import time
from pathlib import Path

def test_video_id(video_id, title="Unknown"):
    """Test if a YouTube video ID is accessible"""
    try:
        embed_url = f"https://www.youtube-nocookie.com/embed/{video_id}"
        response = requests.head(embed_url, timeout=10)
        
        if response.status_code == 200:
            return True, "✅ Working"
        else:
            return False, f"❌ HTTP {response.status_code}"
    except Exception as e:
        return False, f"❌ Error: {str(e)}"

def main():
    print("🎬 Testing YouTube Video IDs for Project Nostalgia")
    print("=" * 50)
    
    # Load video IDs from our JSON file
    json_file = Path("../data/real_cartoon_videos.json")
    
    if not json_file.exists():
        print("❌ JSON file not found!")
        return
    
    with open(json_file, 'r') as f:
        data = json.load(f)
    
    videos = data['cartoon_compilations']
    
    print(f"📊 Testing {len(videos)} video IDs...")
    print()
    
    working_videos = []
    broken_videos = []
    
    for i, video in enumerate(videos, 1):
        print(f"{i:2d}. Testing: {video['title']} ({video['id']})")
        
        is_working, message = test_video_id(video['id'], video['title'])
        print(f"    {message}")
        
        if is_working:
            working_videos.append(video)
        else:
            broken_videos.append(video)
        
        # Small delay to be nice to YouTube
        time.sleep(0.5)
    
    print()
    print("📊 RESULTS:")
    print(f"✅ Working videos: {len(working_videos)}")
    print(f"❌ Broken videos: {len(broken_videos)}")
    print(f"📝 Total tested: {len(videos)}")
    
    if working_videos:
        print("\n🎬 WORKING VIDEOS:")
        for i, video in enumerate(working_videos, 1):
            print(f"{i:2d}. {video['title']} ({video['id']})")
    
    if broken_videos:
        print("\n💥 BROKEN VIDEOS:")
        for i, video in enumerate(broken_videos, 1):
            print(f"{i:2d}. {video['title']} ({video['id']})")
    
    # Save working videos to a new file
    working_data = {
        'cartoon_compilations': working_videos,
        'metadata': {
            'total_videos': len(working_videos),
            'last_updated': '2025-01-01',
            'note': 'Validated working video IDs'
        }
    }
    
    with open('../data/working_videos.json', 'w') as f:
        json.dump(working_data, f, indent=2)
    
    print(f"\n💾 Saved {len(working_videos)} working videos to working_videos.json")

if __name__ == "__main__":
    main()
