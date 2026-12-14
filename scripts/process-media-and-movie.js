#!/usr/bin/env node
/**
 * Automated Media Organization & Complete Birthday Movie Renderer
 * 1. Copies & renames photos into public/processed/renamed-photos/
 * 2. Renders ONE complete birthday movie: public/processed/final-video/divya-dharshan-birthday-movie.mp4
 * 3. Generates movie poster thumbnail & processing report
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PHOTOS_SRC = path.join(ROOT, 'public', 'memories', 'photos');
const VIDEOS_SRC = path.join(ROOT, 'public', 'memories', 'videos');
const RENAMED_DIR = path.join(ROOT, 'public', 'processed', 'renamed-photos');
const THUMBS_DIR = path.join(ROOT, 'public', 'processed', 'thumbnails');
const FINAL_VIDEO_DIR = path.join(ROOT, 'public', 'processed', 'final-video');
const REPORTS_DIR = path.join(ROOT, 'processed', 'reports');
const TEMP_DIR = path.join(ROOT, 'processed', 'temp-segments');

const FINAL_MOVIE_PATH = path.join(FINAL_VIDEO_DIR, 'divya-dharshan-birthday-movie.mp4');
const POSTER_PATH = path.join(THUMBS_DIR, 'movie-poster.jpg');

const NAME_PREFIXES = [
  'friendship-moment',
  'unforgettable-memory',
  'special-day-memory',
  'our-best-moment',
  'golden-chapter',
  'cherished-smile',
  'timeless-bond',
];

function ensureDirs() {
  [RENAMED_DIR, THUMBS_DIR, FINAL_VIDEO_DIR, REPORTS_DIR, TEMP_DIR].forEach((d) =>
    fs.mkdirSync(d, { recursive: true })
  );
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', ...args], { stdio: 'pipe' });
}

function makeTitleCard(outputPath, durationSec, title, subtitle = '') {
  const safeTitle = title.replace(/[:'\\]/g, '');
  const safeSub = subtitle.replace(/[:'\\]/g, '');
  const fontOpt = "fontfile='C\\:/Windows/Fonts/arial.ttf':";
  const drawSubtitle = safeSub
    ? `,drawtext=${fontOpt}text='${safeSub}':fontcolor=#F7E7CE:fontsize=26:x=(w-text_w)/2:y=(h/2)+42:alpha='if(lt(t,0.6),t/0.6,1)'`
    : '';

  runFfmpeg([
    '-f', 'lavfi',
    '-i', `color=c=#040814:s=1280x720:d=${durationSec}:r=30`,
    '-f', 'lavfi',
    '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-vf',
    `drawbox=x=60:y=60:w=1160:h=600:color=#D4AF37@0.35:t=2,drawtext=${fontOpt}text='${safeTitle}':fontcolor=#D4AF37:fontsize=50:x=(w-text_w)/2:y=(h/2)-28:alpha='if(lt(t,0.5),t/0.5,1)'${drawSubtitle}`,
    '-t', String(durationSec),
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '24',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-shortest',
    outputPath,
  ]);
}

function normalizeVideoClip(inputPath, outputPath) {
  // Intelligently fit any orientation into 1280x720 with a blurred midnight-blue/dark background
  // Original video audio is stripped (-an) so only the lovely Tamil BGM plays
  const filter =
    '[0:v]split=2[bg][fg];' +
    '[bg]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,gblur=sigma=18,eq=brightness=-0.25[bg2];' +
    '[fg]scale=1280:720:force_original_aspect_ratio=decrease[fg2];' +
    '[bg2][fg2]overlay=(W-w)/2:(H-h)/2,fps=30,format=yuv420p[v]';

  runFfmpeg([
    '-t', '1.8',
    '-i', inputPath,
    '-f', 'lavfi',
    '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex', filter,
    '-map', '[v]',
    '-map', '1:a:0',
    '-shortest',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '24',
    '-c:a', 'aac',
    '-ar', '44100',
    '-ac', '2',
    '-b:a', '128k',
    outputPath,
  ]);
}

function makePhotoClip(inputPath, outputPath, durationSec = 3.5) {
  const filter =
    '[0:v]split=2[bg][fg];' +
    '[bg]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,gblur=sigma=20,eq=brightness=-0.28[bg2];' +
    '[fg]scale=1280:720:force_original_aspect_ratio=decrease[fg2];' +
    '[bg2][fg2]overlay=(W-w)/2:(H-h)/2,fps=30,format=yuv420p[v]';

  runFfmpeg([
    '-loop', '1',
    '-t', String(durationSec),
    '-i', inputPath,
    '-f', 'lavfi',
    '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex', filter,
    '-map', '[v]',
    '-map', '1:a:0',
    '-shortest',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '24',
    '-c:a', 'aac',
    '-ar', '44100',
    '-ac', '2',
    '-b:a', '128k',
    outputPath,
  ]);
}

function main() {
  ensureDirs();
  const report = {
    generatedAt: new Date().toISOString(),
    renamedPhotos: [],
    processedVideos: [],
    failedClips: [],
    finalMovie: null,
  };

  // 1. Rename & copy photos
  const photoFiles = fs.existsSync(PHOTOS_SRC)
    ? fs.readdirSync(PHOTOS_SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
    : [];

  photoFiles.forEach((file, idx) => {
    const ext = path.extname(file).toLowerCase();
    const prefix = NAME_PREFIXES[idx % NAME_PREFIXES.length];
    const num = String(idx + 1).padStart(2, '0');
    const newName = `${prefix}-${num}${ext}`;
    const srcPath = path.join(PHOTOS_SRC, file);
    const destPath = path.join(RENAMED_DIR, newName);
    fs.copyFileSync(srcPath, destPath);
    report.renamedPhotos.push({
      original: file,
      renamed: newName,
      src: `./processed/renamed-photos/${newName}`,
    });
  });

  fs.writeFileSync(
    path.join(REPORTS_DIR, 'rename-mapping.json'),
    JSON.stringify(report.renamedPhotos, null, 2),
    'utf8'
  );

  // 2. Build complete movie segments
  const segments = [];
  let segIdx = 0;
  const nextSeg = (label) => {
    segIdx += 1;
    return path.join(TEMP_DIR, `seg-${String(segIdx).padStart(3, '0')}-${label}.mp4`);
  };

  // INTRO (3s)
  const introSeg = nextSeg('intro');
  makeTitleCard(introSeg, 3, 'OUR STORY', 'A SPECIAL PERSON. AN UNFORGETTABLE CHAPTER.');
  segments.push(introSeg);

  // PART 1 — OUR MEMORIES (All valid video clips)
  const videoFiles = fs.existsSync(VIDEOS_SRC)
    ? fs.readdirSync(VIDEOS_SRC).filter((f) => /\.(mp4|mov|webm)$/i.test(f)).sort()
    : [];

  for (const vFile of videoFiles) {
    const vPath = path.join(VIDEOS_SRC, vFile);
    const outSeg = nextSeg('clip');
    try {
      normalizeVideoClip(vPath, outSeg);
      segments.push(outSeg);
      report.processedVideos.push(vFile);
    } catch (err) {
      report.failedClips.push({ filename: vFile, reason: err.message });
    }
  }

  // PART 2 — PHOTO AND VIDEO FUSION (7 photos x 2.0s = 14s)
  for (const p of report.renamedPhotos) {
    const pPath = path.join(RENAMED_DIR, p.renamed);
    const outSeg = nextSeg('photo');
    try {
      makePhotoClip(pPath, outSeg, 2.0);
      segments.push(outSeg);
    } catch (err) {
      report.failedClips.push({ filename: p.renamed, reason: err.message });
    }
  }

  // PART 3 — THE CELEBRATION (3s)
  const celebSeg = nextSeg('celebration');
  makeTitleCard(celebSeg, 3, 'DIVYA DHARSHAN', 'HAPPY BIRTHDAY!');
  segments.push(celebSeg);

  // PART 4 — EMOTIONAL ENDING (11s)
  const end1 = nextSeg('end1');
  makeTitleCard(end1, 3.5, 'DECEMBER 18', 'If life was a book I would highlight the chapter where we became friends.');
  segments.push(end1);

  const end2 = nextSeg('end2');
  makeTitleCard(end2, 3.5, 'ALWAYS', 'No matter if we talk or not you will always have the same place in my heart.');
  segments.push(end2);

  const end3 = nextSeg('end3');
  makeTitleCard(end3, 4.0, 'HAPPY BIRTHDAY DIVYA DHARSHAN!', 'Some memories never fade.');
  segments.push(end3);

  // 3. Concatenate all segments into ONE complete movie
  const concatListPath = path.join(TEMP_DIR, 'concat.txt');
  fs.writeFileSync(
    concatListPath,
    segments.map((s) => `file '${s.replace(/\\/g, '/')}'`).join('\n'),
    'utf8'
  );

  const bgmPath = path.join(ROOT, 'public', 'memories', 'music', 'background.mp3');
  if (fs.existsSync(bgmPath)) {
    runFfmpeg([
      '-f', 'concat',
      '-safe', '0',
      '-i', concatListPath,
      '-stream_loop', '-1',
      '-i', bgmPath,
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-shortest',
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '160k',
      '-movflags', '+faststart',
      FINAL_MOVIE_PATH,
    ]);
  } else {
    runFfmpeg([
      '-f', 'concat',
      '-safe', '0',
      '-i', concatListPath,
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      FINAL_MOVIE_PATH,
    ]);
  }

  // 4. Generate custom poster thumbnail
  if (report.renamedPhotos[0]) {
    fs.copyFileSync(
      path.join(RENAMED_DIR, report.renamedPhotos[0].renamed),
      POSTER_PATH
    );
  }

  // Cleanup temp segments
  fs.rmSync(TEMP_DIR, { recursive: true, force: true });

  report.finalMovie = './processed/final-video/divya-dharshan-birthday-movie.mp4';
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'processing-report.json'),
    JSON.stringify(report, null, 2),
    'utf8'
  );

  console.log(
    `Processed ${report.renamedPhotos.length} renamed photos, ${report.processedVideos.length} video clips -> ${FINAL_MOVIE_PATH}`
  );
}

main();
