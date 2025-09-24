
// SVG Waveform Generator for Project Nostalgia
class SVGWaveformGenerator {
    constructor() {
        this.width = 800;
        this.height = 200;
    }
    
    generateWaveformSVG(audio, sr, title = "Audio Waveform") {
        const step = Math.floor(audio.length / this.width);
        const downsampled = [];
        
        for (let i = 0; i < this.width; i++) {
            const index = i * step;
            if (index < audio.length) {
                downsampled.push(audio[index]);
            }
        }
        
        // Normalize to SVG coordinates
        const normalized = downsampled.map(sample => (sample + 1) / 2);
        const yCoords = normalized.map(n => this.height - (n * this.height));
        
        // Create SVG path
        let pathData = `M 0,${yCoords[0]}`;
        for (let i = 1; i < yCoords.length; i++) {
            pathData += ` L ${i},${yCoords[i]}`;
        }
        
        const svg = `<svg width="${this.width}" height="${this.height}" xmlns="http://www.w3.org/2000/svg">
<rect width="${this.width}" height="${this.height}" fill="#1a1a1a"/>
<path d="${pathData}" stroke="#00ff00" stroke-width="2" fill="none"/>
<text x="10" y="20" fill="white" font-family="monospace" font-size="12">${title}</text>
</svg>`;
        
        return svg;
    }
    
    saveSVG(svg, filename) {
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize SVG generator
window.svgGenerator = new SVGWaveformGenerator();
console.log("SVG waveform generation ready!");
