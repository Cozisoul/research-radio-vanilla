# Research Radio v1.0

A laboratory for systematic-poetic inquiry built with vanilla JavaScript, implementing the TMM-OS v3.0 design system.

## 🎯 Features

- **Systematic-Poetic Design**: Digital Brutalism with Material Honesty
- **Responsive Layout**: 3-column desktop, 2-column tablet, 1-column mobile
- **Theme Toggle**: Light/Dark mode with system preference detection
- **Interactive Components**: 
  - Project Nostalgia (Cartoon dialogue engine)
  - Space Impact Game
  - Live Data & Sensors
  - Essay Modals with Animated SVG Figures
- **Comprehensive Testing Suite**: Multiple test files for all components

## 🎨 Design System

### Typography
- **Primary**: Inter (Systematic Voice)
- **Monospace**: JetBrains Mono (Technical Voice)  
- **Signature**: DM Serif Display (Poetic Voice)

### Colors
- **Light Mode**: Cream background (#FFF8e7), Dark text (#111111), Blue accent (#0000FF)
- **Dark Mode**: Dark background (#111111), Cream text (#FFF8e7), Orange accent (#FF4500)

### Layout
- **Grid System**: CSS Grid with intentional asymmetry
- **Spacing**: Systematic 8px scale (4px, 8px, 16px, 24px, 32px, 48px, 64px, 96px)
- **Responsive**: Mobile-first with breakpoints at 768px, 1200px

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd research-radio-vanilla
   ```

2. **Open in browser**
   ```bash
   open index.html
   # or
   python -m http.server 8000
   ```

3. **Run tests**
   ```bash
   open test-iframe.html
   ```

## 📁 Project Structure

```
research-radio-vanilla/
├── index.html              # Main application
├── src/
│   ├── css/
│   │   └── style.css       # TMM-OS v3.0 CSS system
│   ├── js/
│   │   ├── main.js         # Application logic
│   │   ├── content.js      # Content management
│   │   └── p5-modules.js   # P5.js integration
│   └── assets/
│       ├── svgs/           # Animated SVG figures
│       └── fonts/          # Custom fonts
├── test-*.html             # Comprehensive test suite
└── README.md
```

## 🧪 Testing

The project includes a comprehensive testing suite:

- **`test-iframe.html`** - Tests actual application via iframe
- **`test-direct.html`** - Simple direct testing
- **`test-ui-comprehensive.html`** - Complete UI component testing
- **`test-responsive.html`** - Responsive design testing

## 🎮 Components

### Theme Toggle
- Light/Dark mode switching
- System preference detection
- Persistent theme storage

### Project Nostalgia
- Random cartoon dialogue engine
- Text-to-speech integration
- Filter by character/show
- Animated GIF display

### Space Impact Game
- Embedded HTML5 Canvas game
- Fullscreen functionality
- Responsive controls

### Essay Modals
- Animated SVG figures
- Marginalia layout
- Keyboard navigation (ESC to close)

### Live Data
- Geolocation
- Weather data
- Battery status
- Network information

## 🔧 Development

### CSS Variables
All styling uses TMM-OS v3.0 design tokens:

```css
:root {
  --clr-bg: #FFF8e7;
  --clr-fg: #111111;
  --clr-accent: #0000FF;
  --ff-primary: 'Inter', sans-serif;
  --ff-mono: 'JetBrains Mono', monospace;
  --space-1: 4px;
  --space-2: 8px;
  /* ... */
}
```

### JavaScript Modules
- **main.js**: Core application logic
- **content.js**: Content management system
- **p5-modules.js**: P5.js sensor integration

## 📱 Responsive Design

- **Mobile (320px-767px)**: Single column layout
- **Tablet (768px-1199px)**: Two column layout
- **Desktop (1200px+)**: Three column layout

## 🎯 Use Cases

1. **Digital Journal**: Systematic documentation of research
2. **Project Showcase**: Portfolio of creative work
3. **Interactive Experience**: Engaging user interactions
4. **Content Management**: Dynamic content loading

## 📄 License

This project is part of the TMM-OS ecosystem and follows the Systematic-Poetic philosophy.

## 🔗 Links

- **Live Demo**: [researchradio.co.za](https://researchradio.co.za)
- **TMM-OS**: [github.com/Cozisoul/tmm-os](https://github.com/Cozisoul/tmm-os)

---

*Built with intention. Designed with purpose. Coded with care.*
