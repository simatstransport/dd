import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, Lock, Play, X } from 'lucide-react';
import { PHOTOS, VIDEOS } from '../data/memories';

export default function MemoryUniverse({ onNext }) {
  const [activeTab, setActiveTab] = useState('photos');
  const [photoIndex, setPhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const touchStartX = useRef(null);

  const currentPhoto = PHOTOS[photoIndex] || null;
  const totalPhotos = PHOTOS.length;

  const goPrevPhoto = useCallback(() => {
    if (totalPhotos === 0) return;
    setPhotoIndex((i) => (i - 1 + totalPhotos) % totalPhotos);
  }, [totalPhotos]);

  const goNextPhoto = useCallback(() => {
    if (totalPhotos === 0) return;
    setPhotoIndex((i) => (i + 1) % totalPhotos);
  }, [totalPhotos]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') goNextPhoto();
      else if (e.key === 'ArrowLeft') goPrevPhoto();
      else if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, goNextPhoto, goPrevPhoto]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 45) {
      if (diff < 0) goNextPhoto();
      else goPrevPhoto();
    }
    touchStartX.current = null;
  };

  const formatCounter = (idx, total) =>
    `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  return (
    <section className="relative z-20 min-h-screen px-4 sm:px-8 pt-24 pb-20 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="text-center mb-8"
      >
        <p className="font-cinzel text-xs tracking-[0.38em] text-[#D4AF37] uppercase">
          Chapter IV
        </p>
        <h1 className="mt-2 font-cinzel text-3xl sm:text-5xl tracking-[0.12em] text-[#F5F7FA]">
          OUR LITTLE UNIVERSE
        </h1>
        <p className="mt-3 font-cormorant italic text-lg text-[#F7E7CE]/80">
          Tap the photograph to open the full-screen memory viewer
        </p>

        {/* View Mode Switcher */}
        <div className="mt-6 inline-flex items-center gap-2 glass-panel rounded-full p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-cinzel text-xs tracking-[0.16em] uppercase transition-all cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-[#D4AF37] text-[#040814] font-semibold'
                : 'text-[#F7E7CE]/80 hover:text-[#F7E7CE]'
            }`}
          >
            <ImageIcon size={14} />
            <span>Hero Memories ({totalPhotos})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('videos')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-cinzel text-xs tracking-[0.16em] uppercase transition-all cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-[#D4AF37] text-[#040814] font-semibold'
                : 'text-[#F7E7CE]/80 hover:text-[#F7E7CE]'
            }`}
          >
            <Film size={14} />
            <span>Video Reels ({VIDEOS.length})</span>
          </button>
        </div>
      </motion.div>

      {/* TAB 1: Single Hero Photograph Viewer (object-contain, no cropping) */}
      {activeTab === 'photos' && currentPhoto && (
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-4xl glass-panel rounded-2xl p-3 sm:p-5 border border-[#D4AF37]/45 shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
            <div
              onClick={() => setLightboxOpen(true)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="group relative flex items-center justify-center h-[52vh] sm:h-[60vh] w-full overflow-hidden rounded-xl bg-[#040814]/85 cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentPhoto.id}
                  src={currentPhoto.src}
                  alt={currentPhoto.caption}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </AnimatePresence>

              <span className="absolute top-3 right-3 rounded-full bg-[#040814]/75 border border-[#D4AF37]/40 px-3 py-1 font-cinzel text-xs tracking-[0.2em] text-[#F7E7CE]">
                {formatCounter(photoIndex, totalPhotos)}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between px-2">
              <button
                type="button"
                onClick={goPrevPhoto}
                aria-label="Previous photograph"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 px-4 py-2 font-cinzel text-xs tracking-[0.16em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
              >
                <ChevronLeft size={15} />
                <span className="hidden sm:inline">Previous</span>
              </button>

              <p className="font-cormorant italic text-lg sm:text-xl text-[#F7E7CE] text-center px-3 truncate">
                Tap photo to expand
              </p>

              <button
                type="button"
                onClick={goNextPhoto}
                aria-label="Next photograph"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 px-4 py-2 font-cinzel text-xs tracking-[0.16em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Video Reels */}
      {activeTab === 'videos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {VIDEOS.map((video, idx) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.3) }}
              onClick={() => setSelectedVideo(video)}
              className="group glass-panel relative overflow-hidden rounded-xl cursor-pointer transition-transform hover:-translate-y-1.5"
            >
              <div className="relative aspect-video w-full bg-[#040814] overflow-hidden">
                {video.thumbnail ? (
                  <img
                    src={video.thumbnail}
                    alt={video.caption}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-100"
                  />
                ) : (
                  <video
                    src={video.src}
                    preload="metadata"
                    muted
                    className="h-full w-full object-cover opacity-80"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-[#040814]/30 group-hover:bg-[#040814]/10 transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/80 bg-[#040814]/75 text-[#F7E7CE] shadow-[0_0_25px_rgba(212,175,55,0.45)] transition-transform group-hover:scale-110">
                    <Play size={20} className="ml-0.5" />
                  </div>
                </div>
                {video.duration && (
                  <span className="absolute bottom-2 right-2 rounded bg-[#040814]/80 px-2 py-0.5 font-cinzel text-[10px] tracking-wider text-[#F7E7CE]">
                    {video.duration}s
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="font-cormorant text-lg font-semibold text-[#F7E7CE] truncate">
                  Memory Clip {String(idx + 1).padStart(2, '0')}
                </p>
                <p className="font-cinzel text-[10px] tracking-[0.2em] text-[#D4AF37]/80 uppercase mt-1">
                  Click to play memory
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Final Mysterious Locked Memory */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-14 flex justify-center"
      >
        <button
          type="button"
          onClick={onNext}
          className="group glass-panel flex flex-col items-center rounded-2xl px-10 py-8 border border-[#D4AF37]/45 hover:border-[#F7E7CE] transition-all duration-500 hover:shadow-[0_0_50px_rgba(212,175,55,0.35)] cursor-pointer max-w-md w-full text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37] group-hover:scale-110 transition-transform">
            <Lock size={20} />
          </div>
          <span className="font-cinzel text-xs tracking-[0.3em] text-[#D4AF37] uppercase">
            Locked Memory
          </span>
          <span className="mt-2 font-cormorant text-2xl italic text-[#F7E7CE]">
            Unlock The Final Chapter
          </span>
        </button>
      </motion.div>

      {/* Tap-to-Open Full-Screen Cinematic Photo Viewer */}
      <AnimatePresence>
        {lightboxOpen && currentPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050e]/95 p-4 sm:p-8 backdrop-blur-lg"
          >
            {/* Top Bar */}
            <div className="absolute top-5 left-6 right-6 z-20 flex items-center justify-between">
              <span className="rounded-full border border-[#D4AF37]/40 bg-[#0A122A]/80 px-4 py-1.5 font-cinzel text-xs tracking-[0.22em] text-[#F7E7CE]">
                {formatCounter(photoIndex, totalPhotos)}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close photo viewer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A122A] text-[#F7E7CE] hover:bg-[#D4AF37]/20 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Left / Right Tap Zones */}
            <button
              type="button"
              onClick={goPrevPhoto}
              aria-label="Previous photo"
              className="absolute left-2 sm:left-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A122A]/70 text-[#F7E7CE] hover:bg-[#D4AF37]/25 cursor-pointer"
            >
              <ChevronLeft size={24} />
            </button>

            <motion.div
              key={currentPhoto.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="relative flex max-h-[84vh] max-w-[88vw] items-center justify-center"
            >
              <img
                src={currentPhoto.src}
                alt={currentPhoto.caption}
                className="max-h-[82vh] max-w-[86vw] rounded-xl border border-[#D4AF37]/35 object-contain shadow-[0_25px_80px_rgba(0,0,0,0.9)]"
              />
            </motion.div>

            <button
              type="button"
              onClick={goNextPhoto}
              aria-label="Next photo"
              className="absolute right-2 sm:right-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A122A]/70 text-[#F7E7CE] hover:bg-[#D4AF37]/25 cursor-pointer"
            >
              <ChevronRight size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Video Lightbox */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedVideo(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/92 p-4 sm:p-8 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setSelectedVideo(null)}
              aria-label="Close video viewer"
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A122A] text-[#F7E7CE] hover:bg-[#D4AF37]/20 cursor-pointer"
            >
              <X size={20} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] max-w-5xl w-full flex flex-col items-center"
            >
              <video
                src={selectedVideo.src}
                controls
                autoPlay
                playsInline
                className="max-h-[78vh] w-auto rounded-xl border border-[#D4AF37]/40 shadow-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
