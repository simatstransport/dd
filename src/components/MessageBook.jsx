import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { BOOK_MESSAGES } from '../data/messages';

export default function MessageBook({ onNext }) {
  const [bookOpened, setBookOpened] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);

  const current = BOOK_MESSAGES[pageIndex];

  return (
    <section className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 pt-24 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-center mb-8"
      >
        <p className="font-cinzel text-xs tracking-[0.38em] text-[#D4AF37] uppercase">
          Chapter III
        </p>
        <h1 className="mt-2 font-cinzel text-2xl sm:text-4xl tracking-[0.14em] text-[#F5F7FA]">
          WORDS I NEVER WANT TO FORGET
        </h1>
      </motion.div>

      {!bookOpened ? (
        <motion.button
          type="button"
          onClick={() => setBookOpened(true)}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.03, y: -4 }}
          transition={{ duration: 0.6 }}
          className="group glass-panel relative flex flex-col items-center justify-center rounded-2xl px-10 py-14 max-w-md w-full border border-[#D4AF37]/45 shadow-[0_25px_70px_rgba(0,0,0,0.75)] cursor-pointer"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#D4AF37] group-hover:bg-[#D4AF37]/20 transition-colors">
            <BookOpen size={30} />
          </div>
          <span className="font-cinzel text-lg tracking-[0.2em] text-[#F7E7CE] uppercase">
            Open The Memory Book
          </span>
          <span className="mt-2 font-cormorant italic text-base text-[#F5F7FA]/70">
            Five pages written only for you
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, rotateX: 18, scale: 0.95 }}
          animate={{ opacity: 1, rotateX: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="glass-panel relative w-full max-w-2xl rounded-2xl p-8 sm:p-12 border border-[#D4AF37]/40 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-4 mb-8">
            <span className="font-cinzel text-xs tracking-[0.3em] text-[#D4AF37] uppercase">
              {current.chapter}
            </span>
            <span className="font-cinzel text-xs tracking-[0.2em] text-[#F5F7FA]/55">
              {pageIndex + 1} / {BOOK_MESSAGES.length}
            </span>
          </div>

          <div className="min-h-[180px] flex flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.55 }}
                className="space-y-5"
              >
                <p className="font-cormorant text-2xl sm:text-4xl font-semibold leading-snug text-[#F7E7CE]">
                  “{current.text}”
                </p>
                <p className="font-cormorant italic text-base sm:text-lg text-[#F5F7FA]/70">
                  {current.note}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-between pt-4 border-t border-[#D4AF37]/20">
            <button
              type="button"
              onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
              disabled={pageIndex === 0}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 px-4 py-2 font-cinzel text-xs tracking-[0.18em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/15 disabled:opacity-30 transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
              <span>Previous</span>
            </button>

            {pageIndex < BOOK_MESSAGES.length - 1 ? (
              <button
                type="button"
                onClick={() => setPageIndex((i) => i + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-5 py-2 font-cinzel text-xs tracking-[0.18em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/30 transition-colors cursor-pointer"
              >
                <span>Turn Page</span>
                <ChevronRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#D4AF37]/25 px-6 py-2.5 font-cinzel text-xs tracking-[0.2em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/40 transition-colors cursor-pointer"
              >
                <span>Enter Our Universe</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
}
