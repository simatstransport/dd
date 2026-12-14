# Divya Dharshan — The Unforgettable Chapter

A cinematic 3D birthday experience built with React, Vite, Three.js (React Three Fiber + Drei), Framer Motion, GSAP, and Lenis.

## Adding Your Media

1. **Photos**: Drop `.jpg`, `.jpeg`, `.png`, or `.webp` files into `public/memories/photos/` (subfolders supported).
2. **Videos**: Drop `.mp4`, `.webm`, or `.mov` files into `public/memories/videos/` (subfolders supported).
3. **Background Videos (Optional)**: Place `intro.mp4`, `birthday.mp4`, `messages.mp4`, and `finale.mp4` in `public/memories/backgrounds/`.
4. **Music & Sound Effects (Optional)**: Place `background.mp3`, `transition.mp3`, and `fireworks.mp3` in `public/memories/music/`.
5. **Custom Captions & Exclusions (Optional)**: Edit `public/memories/metadata.json`.

After adding or updating media, regenerate the manifest:

```bash
npm run generate-manifest
```

## Development & Production Build

```bash
npm install
npm run dev
npm run build
```

## Deployment (Vercel & GitHub Pages)

- **Vercel**: Connect the repository and deploy with default Vite settings (`npm run build`, output `dist`).
- **GitHub Pages**: `vite.config.js` uses `base: './'` so all relative `./memories/...` paths work out of the box. Note that GitHub Pages has a 100 MB per-file limit and 1 GB recommended repo size; keep large videos compressed.
