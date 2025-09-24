#!/usr/bin/env python3
"""
Real Cartoon Content Scraper
Scrapes actual cartoon compilation videos from YouTube
"""

import requests
import json
import time
import re
from pathlib import Path
from urllib.parse import urlencode
import random

class CartoonScraper:
    def __init__(self):
        self.base_url = "https://www.youtube.com/results"
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        self.cartoon_content = []
        
        # Search terms for cartoon compilations
        self.search_terms = [
            "cartoon compilation classic",
            "looney tunes compilation",
            "tom and jerry compilation", 
            "mickey mouse classic cartoons",
            "popeye the sailor cartoons",
            "betty boop classic cartoons",
            "bugs bunny compilation",
            "daffy duck cartoons",
            "classic animation compilation",
            "vintage cartoon collection"
        ]
    
    def search_youtube(self, query, max_results=5):
        """Search YouTube for cartoon videos"""
        params = {
            'search_query': query,
            'sp': 'EgIQAQ%253D%253D'  # Sort by relevance
        }
        
        url = f"{self.base_url}?{urlencode(params)}"
        
        try:
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            
            # Extract video IDs from the response
            video_ids = self.extract_video_ids(response.text)
            return video_ids[:max_results]
            
        except Exception as e:
            print(f"Error searching for '{query}': {e}")
            return []
    
    def extract_video_ids(self, html):
        """Extract YouTube video IDs from HTML"""
        # Multiple patterns to catch different YouTube URL formats
        patterns = [
            r'"videoId":"([a-zA-Z0-9_-]{11})"',
            r'watch\?v=([a-zA-Z0-9_-]{11})',
            r'youtu\.be/([a-zA-Z0-9_-]{11})',
            r'embed/([a-zA-Z0-9_-]{11})'
        ]
        
        video_ids = set()
        for pattern in patterns:
            matches = re.findall(pattern, html)
            video_ids.update(matches)
        
        return list(video_ids)
    
    def get_video_data(self, video_id):
        """Get video metadata using YouTube oEmbed API"""
        oembed_url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
        
        try:
            response = requests.get(oembed_url, timeout=5)
            response.raise_for_status()
            data = response.json()
            
            return {
                'id': video_id,
                'title': data.get('title', 'Unknown Title'),
                'thumbnail': data.get('thumbnail_url', ''),
                'duration': self.generate_random_duration(),
                'sentiment': self.determine_sentiment(data.get('title', '')),
                'color': self.generate_color(),
                'show': self.determine_show(data.get('title', '')),
                'scraped_at': time.time()
            }
            
        except Exception as e:
            print(f"Error getting data for video {video_id}: {e}")
            return None
    
    def generate_random_duration(self):
        """Generate random duration between 10-40 seconds"""
        return random.randint(10000, 40000)
    
    def determine_sentiment(self, title):
        """Determine sentiment based on title keywords"""
        title_lower = title.lower()
        
        if any(word in title_lower for word in ['funny', 'comedy', 'laugh', 'hilarious']):
            return 'playful'
        elif any(word in title_lower for word in ['classic', 'vintage', 'old', 'retro']):
            return 'nostalgic'
        elif any(word in title_lower for word in ['adventure', 'action', 'exciting', 'thrilling']):
            return 'exciting'
        else:
            return 'cheerful'
    
    def determine_show(self, title):
        """Determine show name based on title keywords"""
        title_lower = title.lower()
        
        if any(word in title_lower for word in ['looney', 'bugs', 'daffy', 'porky']):
            return 'Looney Tunes'
        elif any(word in title_lower for word in ['tom', 'jerry']) and 'tom' in title_lower and 'jerry' in title_lower:
            return 'Tom and Jerry'
        elif any(word in title_lower for word in ['mickey', 'disney']):
            return 'Disney'
        elif any(word in title_lower for word in ['popeye']):
            return 'Popeye'
        elif any(word in title_lower for word in ['betty', 'boop']):
            return 'Betty Boop'
        else:
            return 'Classic Cartoons'
    
    def generate_color(self):
        """Generate random color for visual theme"""
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3', '#54A0FF', '#5F27CD']
        return random.choice(colors)
    
    def scrape_all(self):
        """Scrape cartoon content from all search terms"""
        print("🔍 Starting cartoon content scraping...")
        
        for i, query in enumerate(self.search_terms):
            print(f"📡 Searching: {query}")
            
            video_ids = self.search_youtube(query, max_results=3)
            
            for video_id in video_ids:
                if len(self.cartoon_content) >= 30:  # Limit to 30 videos
                    break
                    
                video_data = self.get_video_data(video_id)
                if video_data and not any(v['id'] == video_id for v in self.cartoon_content):
                    self.cartoon_content.append(video_data)
                    print(f"  ✅ Added: {video_data['title']}")
                
                time.sleep(1)  # Be polite to YouTube
            
            if len(self.cartoon_content) >= 30:
                break
            
            time.sleep(2)  # Delay between searches
        
        print(f"🎉 Scraping complete! Found {len(self.cartoon_content)} videos")
        return self.cartoon_content
    
    def save_to_json(self, filename='cartoon_content.json'):
        """Save scraped content to JSON file"""
        data = {
            'cartoons': self.cartoon_content,
            'scraped_at': time.strftime('%Y-%m-%d %H:%M:%S'),
            'total_videos': len(self.cartoon_content)
        }
        
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        print(f"💾 Saved to {filename}")
    
    def load_from_json(self, filename='cartoon_content.json'):
        """Load content from JSON file"""
        try:
            with open(filename, 'r', encoding='utf-8') as f:
                data = json.load(f)
                self.cartoon_content = data.get('cartoons', [])
                print(f"📚 Loaded {len(self.cartoon_content)} cartoons from {filename}")
                return True
        except FileNotFoundError:
            print(f"⚠️ File {filename} not found")
            return False

def main():
    """Main function to run the scraper"""
    scraper = CartoonScraper()
    
    # Try to load existing content first
    if not scraper.load_from_json():
        # If no existing content, scrape new content
        scraper.scrape_all()
        scraper.save_to_json()
    
    # Also save to web directory
    web_path = Path('src/data/cartoon_content.json')
    web_path.parent.mkdir(parents=True, exist_ok=True)
    scraper.save_to_json(str(web_path))
    
    print("\n🎬 Cartoon content ready for Project Nostalgia!")
    print(f"📊 Total videos: {len(scraper.cartoon_content)}")
    
    # Show sample of content
    if scraper.cartoon_content:
        print("\n📺 Sample content:")
        for i, cartoon in enumerate(scraper.cartoon_content[:5]):
            print(f"  {i+1}. {cartoon['title']} ({cartoon['show']})")

if __name__ == "__main__":
    main()
