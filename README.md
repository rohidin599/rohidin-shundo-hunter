# ROHIDIN SHUNDO HUNTER — v0.2

PWA companion app prototype for Android 15.

## Deploy (recommended: GitHub Pages)
1. Extract this ZIP on a computer or phone.
2. Create a GitHub account and a new **public** repository named `rohidin-shundo-hunter`.
3. Upload all files inside the `rohidin-shundo-hunter` folder to the repository root (not the enclosing folder).
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the HTTPS site.

## Install on Android 15
1. Open the published HTTPS address in Chrome.
2. Open Chrome's ⋮ menu and choose **Install app** (or **Add to Home screen**).
3. Confirm installation. Launch **Shundo Hunter** from the home screen.

## Current features
- Responsive Pokémon Classic-inspired dashboard
- Pokédex loader using PokéAPI (up to 1,025 entries)
- Search by name or Pokédex number; type, Legendary and Mythical filters
- Local Shundo wishlist
- Basic IV input estimator (approximate only; not an official appraisal)
- PWA manifest with 192/512 PNG icons
- Offline app-shell caching and cache-version updates
- Limited concurrent API requests to reduce request spikes

## Important notes
- Unofficial fan-made companion; not affiliated with Niantic or The Pokémon Company.
- Pokémon data/artwork are fetched from PokéAPI and require internet access for first data load.
- Wishlist is stored in this browser on this device only; clearing browser data may erase it.
- IV estimator is a rough indicator, not a real Pokémon GO IV calculation. Exact IV identification requires additional game data and appraisal details.
- This is a PWA project, not an APK. GitHub Pages hosting is required for easy installation through Chrome.
