#!/usr/bin/env python3
"""
Project Nostalgia Development Notebook Starter
Starts Jupyter notebook with the ai-chatbot conda environment
"""

import subprocess
import sys
import os
from pathlib import Path

def main():
    # Get the directory of this script
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    print("🎬 Starting Project Nostalgia Development Notebook...")
    print("=" * 50)
    print("📁 Working directory:", script_dir)
    print("📚 Notebook file: nostalgia_development.ipynb")
    print("🐍 Using conda environment: ai-chatbot")
    print("=" * 50)
    
    # Check if we're in the right conda environment
    conda_env = os.environ.get('CONDA_DEFAULT_ENV', 'unknown')
    if conda_env != 'ai-chatbot':
        print("⚠️  WARNING: Not in ai-chatbot environment!")
        print("   Please run: conda activate ai-chatbot")
        print("   Then run this script again")
        return
    
    try:
        # Start Jupyter notebook
        subprocess.run([sys.executable, "-m", "jupyter", "notebook", "nostalgia_development.ipynb"])
    except KeyboardInterrupt:
        print("\n🛑 Notebook stopped by user")
    except Exception as e:
        print(f"❌ Error starting notebook: {e}")
        print("\n💡 Try running manually:")
        print("   conda activate ai-chatbot")
        print("   jupyter notebook nostalgia_development.ipynb")

if __name__ == "__main__":
    main()
