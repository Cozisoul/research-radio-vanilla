#!/bin/bash

# Research Radio v1.0 - Setup Script
# Run this script to set up the project on a new machine

echo "🎯 Research Radio v1.0 - Setup Script"
echo "======================================"

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: Please run this script from the research-radio-vanilla directory"
    exit 1
fi

echo "✅ Found Research Radio project files"

# Check if Python is available for local server
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 found - can run local server"
    echo "   Run: python3 -m http.server 8000"
elif command -v python &> /dev/null; then
    echo "✅ Python found - can run local server"
    echo "   Run: python -m http.server 8000"
else
    echo "⚠️  Python not found - you can still open index.html directly"
fi

# Check if Node.js is available
if command -v node &> /dev/null; then
    echo "✅ Node.js found - can run npm commands"
    if [ -f "package.json" ]; then
        echo "   Run: npm install (if needed)"
    fi
else
    echo "⚠️  Node.js not found - not needed for vanilla JS version"
fi

echo ""
echo "🚀 Quick Start:"
echo "1. Open index.html in your browser"
echo "2. Or run: python3 -m http.server 8000"
echo "3. Open: http://localhost:8000"
echo ""
echo "🧪 Testing:"
echo "1. Open test-iframe.html for comprehensive testing"
echo "2. Open test-direct.html for simple testing"
echo "3. Open test-responsive.html for responsive testing"
echo ""
echo "📁 Project Structure:"
echo "- index.html: Main application"
echo "- src/css/style.css: TMM-OS v3.0 CSS system"
echo "- src/js/main.js: Application logic"
echo "- src/js/content.js: Content management"
echo "- test-*.html: Comprehensive test suite"
echo ""
echo "🎨 Design System:"
echo "- Typography: Inter, JetBrains Mono, DM Serif Display"
echo "- Colors: Light/Dark mode with systematic palette"
echo "- Layout: Responsive grid (3-col desktop, 2-col tablet, 1-col mobile)"
echo "- Spacing: 8px systematic scale"
echo ""
echo "✅ Setup complete! The project is ready to use."
echo ""
echo "🔗 For more info, see README.md"
