# PASIYA SENSI 3D — iOS & Android Mobile App (Capacitor)

3D Spatial iOS Gaming Optimizer & Aim Calibration mobile app built with **React 19 + TypeScript + Tailwind CSS v4 + Framer Motion + Capacitor 7**.

## Features
- **3D Interactive Core Reactor**: Real-time 3D geodesic core with gyroscopic orbital rings — drag to spin 360°, reacts to AI Boost, Cool Shield, and Performance Modes.
- **3D Spatial Tilt Cards**: Spring-physics pointer + iOS Gyroscope (`DeviceOrientationEvent`) tilt cards with dynamic specular glass glare and Z-depth layers.
- **3D Holographic Aim Calibration**: 360° rotatable 3D tactical mannequin with vertical laser scan, orbital target lock reticle, and animated Auto-Drag head-lift trajectory.
- **Native iOS & Android Integration (Capacitor)**:
  - `@capacitor/haptics` for iOS Taptic Engine feedback on buttons, toggles, and presets
  - `@capacitor/device` for live device & battery detection
  - `@capacitor/status-bar` & `@capacitor/splash-screen` for full-bleed iOS dark HUD chrome
  - iOS safe-area insets + Dynamic Island ready layout + installable iOS PWA manifest

## Quick Start
```bash
npm install
npm run dev
```

## Build & Sync Native Mobile Platforms
```bash
npm run build
npx cap add ios
npx cap add android
npx cap sync
```

## Open Native Projects
- **iOS (requires macOS + Xcode):**
  ```bash
  npm run cap:ios
  ```
- **Android (Windows / macOS + Android Studio):**
  ```bash
  npm run cap:android
  ```
