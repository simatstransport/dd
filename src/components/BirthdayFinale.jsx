import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Flame, RotateCcw, Sparkles } from 'lucide-react';
import MysteryEnvelope from './MysteryEnvelope';

const FINAL_MOVIE_SRC = './processed/final-video/divya-dharshan-birthday-movie.mp4';
const FINAL_MOVIE_POSTER = './processed/thumbnails/movie-poster.jpg';

export default function BirthdayFinale({ candlesLit, onBlowCandles, onReplay, audio }) {
  const videoRef = useRef(null);
  const movieCardRef = useRef(null);

  const handleBlowClick = () => {
    onBlowCandles();
    setTimeout(() => {
      movieCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }, 650);
  };

  const handleReplayMovie = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play().catch(() => {});
  };

  return (
    <section className="relative z-20 min-h-screen px-4 sm:px-8 pt-24 pb-20 max-w-6xl mx-auto flex flex-col items-center text-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <p className="font-cinzel text-xs tracking-[0.38em] text-[#D4AF37] uppercase">
          Chapter V • The Finale
        </p>
        <h1 className="mt-2 font-cinzel text-3xl sm:text-5xl tracking-[0.12em] gold-shimmer">
          FOREVER IN THIS CHAPTER
        </h1>
      </motion.div>

      {/* Space for 3D Interactive Cake */}
      <div className="mt-6 flex flex-col items-center">
        <div className="h-44 sm:h-52" />
        <button
          type="button"
          onClick={handleBlowClick}
          disabled={!candlesLit}
          className={`inline-flex items-center gap-3 rounded-full px-7 py-3 font-cinzel text-xs sm:text-sm tracking-[0.22em] uppercase transition-all duration-500 cursor-pointer ${
            candlesLit
              ? 'border border-[#D4AF37] bg-[#D4AF37]/20 text-[#F7E7CE] shadow-[0_0_30px_rgba(212,175,55,0.45)] hover:bg-[#D4AF37]/35'
              : 'border border-[#D4AF37]/30 bg-[#0A122A]/60 text-[#D4AF37] cursor-default'
          }`}
        >
          {candlesLit ? (
            <>
              <Flame size={17} className="text-[#FFD166]" />
              <span>Make a Wish &amp; Blow Out Candles</span>
            </>
          ) : (
            <>
              <Sparkles size={17} />
              <span>Wish Made • Happy Birthday, Divya Dharshan!</span>
            </>
          )}
        </button>
      </div>

      {/* Complete Rendered Birthday Movie Player */}
      <div
        ref={movieCardRef}
        className="mt-10 w-full max-w-4xl glass-panel rounded-2xl p-4 sm:p-6 border border-[#D4AF37]/40 shadow-[0_25px_70px_rgba(0,0,0,0.8)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
          <div className="text-left">
            <span className="font-cinzel text-xs tracking-[0.25em] text-[#D4AF37] uppercase">
              Our Complete Birthday Movie
            </span>
            <p className="font-cormorant italic text-base text-[#F7E7CE]/75">
              All memories combined into one film
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReplayMovie}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 px-3.5 py-1.5 font-cinzel text-[11px] tracking-wider text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/20 cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Replay Film</span>
            </button>
            <a
              href={FINAL_MOVIE_SRC}
              download="divya-dharshan-birthday-movie.mp4"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3.5 py-1.5 font-cinzel text-[11px] tracking-wider text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/30 transition-colors"
            >
              <Download size={12} />
              <span>Download MP4</span>
            </a>
          </div>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-[#D4AF37]/25">
          <video
            ref={videoRef}
            src={FINAL_MOVIE_SRC}
            poster={FINAL_MOVIE_POSTER}
            controls
            playsInline
            preload="metadata"
            onPlay={() => audio?.pauseBackground?.()}
            onPause={() => audio?.resumeBackground?.()}
            onEnded={() => audio?.resumeBackground?.()}
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      {/* Mystery Envelope */}
      <MysteryEnvelope onReplay={onReplay} />
    </section>
  );
}
