# CamPlan Pro — Offline Desktop App

Security Camera Blueprint Editor. Place bullet, dome, and PTZ cameras on any PDF floorplan with full FOV visualisation. Works 100% offline after setup.

---

## Quick Start

### Requirements
- [Node.js](https://nodejs.org) v18 or newer

### 1. First-time Setup (needs internet once)

```bash
node setup.js
```

This downloads PDF.js, jsPDF, and Tailwind CSS into the `vendor/` folder, then installs Electron. After this the app **never needs internet**.

### 2. Run the App

```bash
npm start
```

---

## Building an Installer

To create a distributable `.exe` / `.dmg` / `.AppImage`:

```bash
# Windows installer
npm run build:win

# macOS DMG
npm run build:mac

# Linux AppImage
npm run build:linux
```

Output goes to the `dist/` folder.

> **Note:** Windows builds can be done on Windows. Mac builds on macOS. Linux builds on Linux or via CI.

---

## Features

| Feature | Details |
|---|---|
| PDF loading | Drag & drop or File → Open PDF |
| Camera types | Bullet (60°), Dome (90°), PTZ (360°) |
| FOV cone | Adjustable angle, range, rotation, size |
| Color picker | Per-annotation color |
| Text notes | Click anywhere to place a label |
| Undo / Redo | Full history per page |
| Multi-page | Annotations per page, all pages saved |
| Export PNG | Native save dialog |
| Export PDF | Annotated blueprint as PDF |
| Save project | `.json` file, reload any time |
| Dark mode | Auto-detects system preference |
| Offline | 100% — no internet after setup |

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Ctrl+O` | Open PDF |
| `Ctrl+S` | Save project |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+D` | Duplicate selected |
| `Delete` | Remove selected annotation |
| `Escape` | Deselect |
| `V` | Pan tool |
| `S` | Select tool |
| `1` | Bullet camera |
| `2` | Dome camera |
| `3` | PTZ camera |
| `T` | Text note |

---

## Project Structure

```
camplan-pro/
├── main.js          # Electron main process (window, menus, IPC)
├── preload.js       # Secure bridge between Electron and renderer
├── index.html       # The full app UI + logic
├── setup.js         # First-time setup: downloads vendor libs
├── package.json     # npm config + electron-builder config
├── vendor/          # Local copies of libraries (created by setup.js)
│   ├── pdfjs.js
│   ├── pdfjs-worker.js
│   ├── jspdf.js
│   └── tailwind.js
└── assets/          # App icons (add icon.ico / icon.png / icon.icns)
```

---

## Adding App Icons

Place icon files in `assets/`:
- `icon.ico` — Windows
- `icon.png` — Linux (512×512 recommended)
- `icon.icns` — macOS

---

## Troubleshooting

**`vendor/` files missing / blank screen?**
Run `node setup.js` again.

**Electron version mismatch?**
Delete `node_modules/` and run `npm install` again.

**PDF won't load?**
Make sure the file is a valid PDF (not password-protected).
