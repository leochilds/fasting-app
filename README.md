# FastTrack - Water Fasting Tracker

A Progressive Web App (PWA) for tracking extended water fasting sessions. Built with mobile-first design principles and optimized for Android home screen installation.

## 🌊 Features

- **Timer Tracking**: Precise timing of fasting sessions with pause/resume functionality
- **Goal Setting**: Set custom fasting duration goals (up to 168 hours)
- **Progress Visualization**: Real-time progress bar showing goal completion
- **History Tracking**: Records of past fasting sessions with durations
- **Offline Functionality**: Works without internet connection using service workers
- **PWA Installation**: Can be installed on Android devices as a home screen app
- **Mobile-First Design**: Optimized for mobile devices with touch interactions
- **Data Persistence**: All data stored locally in browser storage

## 🚀 Quick Start

### Option 1: Visit the Live App
The app is deployed at: https://leochilds.github.io/fasting-app

### Option 2: Run Locally
```bash
# Clone the repository
git clone https://github.com/leochilds/fasting-app.git
cd fasting-app

# Serve locally (Python 3)
python -m http.server 8000

# Or with Node.js
npx serve .

# Visit http://localhost:8000
```

## 📱 Installing on Android

1. Visit the app in Chrome on your Android device
2. Wait 30 seconds for the install prompt to appear, or
3. Tap the three dots menu → "Add to Home screen"
4. Confirm installation
5. Launch from your home screen like any other app

## 🛠️ Development

### Project Structure
```
fasting-app/
├── index.html          # Main app interface
├── styles.css          # Mobile-first responsive styles
├── app.js              # Core fasting functionality
├── manifest.json       # PWA configuration
├── sw.js               # Service worker for offline support
├── icons/              # App icons in multiple sizes
└── .github/workflows/  # GitHub Actions for deployment
```

### Key Technologies
- **Vanilla JavaScript**: No framework dependencies for minimal size
- **CSS Grid & Flexbox**: Modern responsive layouts
- **Service Workers**: Offline functionality and caching
- **Web App Manifest**: PWA installation capabilities
- **LocalStorage**: Client-side data persistence

### Building Icons
Icons are generated from SVG sources. To regenerate:

```bash
node generate-icons.js
```

For production PNG icons:
```bash
cd icons
for svg in *.svg; do
  convert "$svg" "${svg%.svg}.png"
done
```

## 📋 Features in Detail

### Timer Functionality
- **Start**: Begin a new fasting session
- **Pause**: Pause the current session (time accumulates)
- **Resume**: Continue a paused session
- **End**: Complete the current session and save to history

### Data Storage
- Current fast state persists across browser sessions
- Fast history stored locally (last 20 sessions)
- Goal preferences remembered
- No data sent to external servers

### Safety Features
- Health disclaimer prominently displayed
- Vibration feedback for important actions
- Visual status indicators
- Pause functionality for emergencies

## 🔧 Deployment

The app automatically deploys to GitHub Pages via GitHub Actions on pushes to the main branch.

### Manual Deployment
1. Push to the main branch
2. GitHub Actions will build and deploy automatically
3. App available at `https://<username>.github.io/fasting-app`

### Custom Domain
To use a custom domain, add a `CNAME` file with your domain name.

## 🎨 Customization

### Styling
- Modify `styles.css` for visual changes
- CSS custom properties for easy theming
- Responsive breakpoints at 480px and 768px

### Functionality
- Adjust timer intervals in `app.js`
- Modify default goals and limits
- Add new features to the FastingTracker class

## ⚠️ Health Disclaimer

This app is for tracking purposes only. Extended fasting should be done under medical supervision. Consult your healthcare provider before beginning any fasting regimen, especially if you have health conditions, take medications, or are pregnant/nursing.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Test on mobile devices
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- **Live App**: https://leochilds.github.io/fasting-app
- **Repository**: https://github.com/leochilds/fasting-app
- **Issues**: https://github.com/leochilds/fasting-app/issues