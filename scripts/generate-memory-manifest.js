#!/usr/bin/env node
/**
 * Memory Manifest Generator
 * Scans public/memories/photos and public/memories/videos (including subfolders),
 * validates supported extensions, detects dimensions/durations via ffprobe if available,
 * generates video thumbnails via ffmpeg if available, and writes src/data/memories.js.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MEMORIES_DIR = path.join(PUBLIC_DIR, 'memories');
const PHOTOS_DIR = path.join(MEMORIES_DIR, 'photos');
const VIDEOS_DIR = path.join(MEMORIES_DIR, 'videos');
const THUMBNAILS_DIR = path.join(MEMORIES_DIR, 'thumbnails');
const BACKGROUNDS_DIR = path.join(MEMORIES_DIR, 'backgrounds');
const MUSIC_DIR = path.join(MEMORIES_DIR, 'music');
const MONTAGES_DIR = path.join(MEMORIES_DIR, 'montages');
const METADATA_PATH = path.join(MEMORIES_DIR, 'metadata.json');
const OUTPUT_PATH = path.join(ROOT, 'src', 'data', 'memories.js');

const PHOTO_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);

function hasBinary(cmd) {
  try {
    execFileSync(cmd, ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const HAS_FFMPEG = hasBinary('ffmpeg');
const HAS_FFPROBE = hasBinary('ffprobe');

function walkDir(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDir(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
      results.push({ fullPath, relPath, name: entry.name });
    }
  }
  return results;
}

function formatCaptionFromFilename(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getVideoMetadata(fullPath) {
  if (!HAS_FFPROBE) return { duration: null, width: null, height: null };
  try {
    const out = execFileSync(
      'ffprobe',
      [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_streams',
        '-show_format',
        fullPath,
      ],
      { encoding: 'utf8' }
    );
    const parsed = JSON.parse(out);
    const videoStream = (parsed.streams || []).find((s) => s.codec_type === 'video');
    const duration = parsed.format?.duration ? parseFloat(parsed.format.duration) : null;
    return {
      duration: duration ? Math.round(duration * 10) / 10 : null,
      width: videoStream?.width || null,
      height: videoStream?.height || null,
    };
  } catch {
    return { duration: null, width: null, height: null };
  }
}

function generateVideoThumbnail(fullPath, relPath) {
  if (!HAS_FFMPEG) return null;
  fs.mkdirSync(THUMBNAILS_DIR, { recursive: true });
  const safeName = relPath.replace(/[/\\]/g, '__').replace(/\.[^.]+$/, '.jpg');
  const thumbFullPath = path.join(THUMBNAILS_DIR, safeName);
  const thumbPublicPath = `./memories/thumbnails/${safeName}`;

  if (fs.existsSync(thumbFullPath)) {
    return thumbPublicPath;
  }

  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-ss', '00:00:00.5', '-i', fullPath, '-vframes', '1', '-q:v', '4', '-vf', 'scale=640:-2', thumbFullPath],
      { stdio: 'ignore' }
    );
    return fs.existsSync(thumbFullPath) ? thumbPublicPath : null;
  } catch {
    return null;
  }
}

function loadMetadata() {
  if (!fs.existsSync(METADATA_PATH)) {
    return { featured: [], exclude: [], items: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(METADATA_PATH, 'utf8'));
  } catch (err) {
    console.warn(`Warning: Could not parse metadata.json: ${err.message}`);
    return { featured: [], exclude: [], items: {} };
  }
}

function main() {
  const metadata = loadMetadata();
  const excluded = new Set(metadata.exclude || []);
  const featured = new Set(metadata.featured || []);
  const itemOverrides = metadata.items || {};
  const warnings = [];

  const rawPhotos = walkDir(PHOTOS_DIR).sort((a, b) => {
    const priority = 'WhatsApp Image 2026-12-14 at 12.22.25 PM (1).jpeg';
    if (a.name === priority) return -1;
    if (b.name === priority) return 1;
    return a.relPath.localeCompare(b.relPath);
  });
  const photos = [];
  for (const file of rawPhotos) {
    const ext = path.extname(file.name).toLowerCase();
    if (!PHOTO_EXTS.has(ext)) {
      warnings.push(`Unsupported photo format skipped: ${file.relPath}`);
      continue;
    }
    const stat = fs.statSync(file.fullPath);
    if (stat.size === 0) {
      warnings.push(`Corrupted (0-byte) photo skipped: ${file.relPath}`);
      continue;
    }
    if (excluded.has(file.relPath)) continue;

    const override = itemOverrides[file.relPath] || {};
    photos.push({
      id: `photo-${photos.length + 1}`,
      type: 'photo',
      filename: file.name,
      relPath: file.relPath,
      src: `./memories/photos/${file.relPath.split('/').map(encodeURIComponent).join('/')}`,
      caption: override.caption || formatCaptionFromFilename(file.name),
      date: override.date || 'December 18',
      featured: override.featured ?? featured.has(file.relPath),
      sizeBytes: stat.size,
    });
  }

  const rawVideos = walkDir(VIDEOS_DIR);
  const videos = [];
  for (const file of rawVideos) {
    const ext = path.extname(file.name).toLowerCase();
    if (!VIDEO_EXTS.has(ext)) {
      warnings.push(`Unsupported video format skipped: ${file.relPath}`);
      continue;
    }
    const stat = fs.statSync(file.fullPath);
    if (stat.size === 0) {
      warnings.push(`Corrupted (0-byte) video skipped: ${file.relPath}`);
      continue;
    }
    if (excluded.has(file.relPath)) continue;

    const meta = getVideoMetadata(file.fullPath);
    const thumbnail = generateVideoThumbnail(file.fullPath, file.relPath);
    const override = itemOverrides[file.relPath] || {};

    videos.push({
      id: `video-${videos.length + 1}`,
      type: 'video',
      filename: file.name,
      relPath: file.relPath,
      src: `./memories/videos/${file.relPath.split('/').map(encodeURIComponent).join('/')}`,
      thumbnail,
      caption: override.caption || formatCaptionFromFilename(file.name),
      date: override.date || 'December 18',
      duration: meta.duration,
      width: meta.width,
      height: meta.height,
      featured: override.featured ?? featured.has(file.relPath),
      sizeBytes: stat.size,
    });
  }

  const checkOptional = (dir, prefix, names) => {
    const map = {};
    for (const name of names) {
      const full = path.join(dir, name);
      map[name] = fs.existsSync(full) ? `./memories/${prefix}/${name}` : null;
    }
    return map;
  };

  const backgrounds = checkOptional(BACKGROUNDS_DIR, 'backgrounds', [
    'intro.mp4',
    'birthday.mp4',
    'messages.mp4',
    'finale.mp4',
  ]);

  const music = checkOptional(MUSIC_DIR, 'music', [
    'background.mp3',
    'transition.mp3',
    'fireworks.mp3',
  ]);

  const montages = checkOptional(MONTAGES_DIR, 'montages', [
    'friendship-montage.mp4',
  ]);

  const manifest = {
    generatedAt: new Date().toISOString(),
    stats: {
      photoCount: photos.length,
      videoCount: videos.length,
      totalCount: photos.length + videos.length,
      warnings,
    },
    photos,
    videos,
    backgrounds,
    music,
    montages,
  };

  const fileContent = `// Auto-generated by scripts/generate-memory-manifest.js
// Do not edit manually. Run: npm run generate-manifest

export const MEMORY_MANIFEST = ${JSON.stringify(manifest, null, 2)};

export const PHOTOS = MEMORY_MANIFEST.photos;
export const VIDEOS = MEMORY_MANIFEST.videos;
export const BACKGROUNDS = MEMORY_MANIFEST.backgrounds;
export const MUSIC = MEMORY_MANIFEST.music;
export const MONTAGES = MEMORY_MANIFEST.montages;
`;

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, fileContent, 'utf8');

  console.log(`Generated memory manifest: ${photos.length} photos, ${videos.length} videos.`);
  if (warnings.length > 0) {
    console.warn('Warnings:\n - ' + warnings.join('\n - '));
  }
}

main();
