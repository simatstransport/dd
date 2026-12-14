import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

const CHAPTERS = [
  { id: 1, label: 'The Invitation' },
  { id: 2, label: 'The Main Character' },
  { id: 3, label: 'Words Never Forgotten' },
  { id: 4, label: 'Our Little Universe' },
  { id: 5, label: 'Forever In This Chapter' },
];

export default function Navigation({ currentPage, onNavigate, onReplay }) {
  if (currentPage === 1) return null;

  return (
    <nav
      aria-label="Chapter Navigation"
      className="fixed top-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 sm:gap-5 glass-panel rounded-full px-4 py-2"
    >
      <button
        type="button"
        onClick={() => onNavigate(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label="Previous chapter"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F7E7CE] hover:bg-[#D4AF37]/20 disabled:opacity-30 transition-colors cursor-pointer"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="flex items-center gap-2 sm:gap-3">
        {CHAPTERS.map((ch) => {
          const active = ch.id === currentPage;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              aria-label={`Go to ${ch.label}`}
              title={ch.label}
              className="group relative flex items-center justify-center p-1 cursor-pointer"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? 'h-2.5 w-7 bg-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.85)]'
                    : 'h-2 w-2 bg-[#F5F7FA]/30 group-hover:bg-[#F7E7CE]/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      <span className="hidden md:inline-block text-xs uppercase tracking-[0.2em] text-[#F7E7CE]/80 font-cinzel pl-1">
        {CHAPTERS[currentPage - 1]?.label}
      </span>

      <button
        type="button"
        onClick={() => onNavigate(Math.min(5, currentPage + 1))}
        disabled={currentPage >= 5}
        aria-label="Next chapter"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F7E7CE] hover:bg-[#D4AF37]/20 disabled:opacity-30 transition-colors cursor-pointer"
      >
        <ChevronRight size={18} />
      </button>

      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay story from beginning"
        title="Replay Story"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#D4AF37] hover:bg-[#D4AF37]/20 transition-colors cursor-pointer border-l border-[#D4AF37]/20 pl-1"
      >
        <RotateCcw size={15} />
      </button>
    </nav>
  );
}
