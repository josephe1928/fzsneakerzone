# fzsneakerzone — Minimalist Streetwear & Sneakers Store

A complete, mobile-first monochrome e-commerce storefront built with **React + Vite**, **Vanilla CSS**, **WhatsApp ordering**, and live **Firebase Firestore** sync (with automatic `localStorage` fallback).

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Admin Dashboard

- Access via the **Admin** button in the top navigation bar or directly at `/admin`.
- **Default Admin Code:** `3333` (configurable under **Store Settings**).
- **Manage Products:** Add, edit, toggle stock status, upload & auto-compress product photos (or paste an image URL), and delete items with confirmation.
- **Store Settings:** Update Shop Name, Currency (`DA`), WhatsApp Order Number, Announcement Banner text, Admin Code, and Instagram / TikTok / Facebook links.

## Connecting Free Firebase Firestore (Live Cloud Sync)

1. Open [Firebase Console](https://console.firebase.google.com/) and create a free project (Spark plan).
2. Add a **Web App** (`</>`) and copy the generated `firebaseConfig`.
3. Paste those keys into `src/services/firebase.js` (top of the file).
4. In Firebase Console, go to **Build → Firestore Database → Create database** (start in Test mode while testing, then add security rules before public launch).
5. Restart / redeploy — the app automatically detects your live Firebase project, seeds the 6 sample streetwear products if empty, and syncs all admin edits live across every customer device.
