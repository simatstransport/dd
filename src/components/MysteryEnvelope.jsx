import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Mail, RotateCcw } from 'lucide-react';
import { UNOPENED_CHAPTER_LETTER } from '../data/messages';

export default function MysteryEnvelope({ onReplay }) {
  const [opened, setOpened] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (!opened) return;
    if (visibleLines >= UNOPENED_CHAPTER_LETTER.length) return;
    const timer = setTimeout(() => {
      setVisibleLines((v) => v + 1);
    }, 1600);
    return () => clearTimeout(timer);
  }, [opened, visibleLines]);

  return (
    <div className="mt-10 flex flex-col items-center">
      {!opened ? (
        <motion.button
          type="button"
          onClick={() => setOpened(true)}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.04, y: -3 }}
          className="group glass-panel flex flex-col items-center rounded-2xl px-8 py-7 border border-[#D4AF37]/60 shadow-[0_0_45px_rgba(212,175,55,0.28)] cursor-pointer max-w-md w-full text-center"
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37] group-hover:bg-[#D4AF37]/25 transition-colors">
            <Mail size={26} />
          </div>
          <span className="font-cinzel text-xs tracking-[0.3em] text-[#D4AF37] uppercase">
            The Unopened Chapter
          </span>
          <p className="mt-2 font-cormorant italic text-xl text-[#F7E7CE]">
            There is something I haven&apos;t told you yet...
          </p>
        </motion.button>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#02040b]/95 px-6 py-10 backdrop-blur-lg overflow-y-auto"
          >
            <div className="max-w-2xl w-full text-center space-y-6">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/60 text-[#D4AF37] shadow-[0_0_40px_rgba(212,175,55,0.65)]"
              >
                <Heart size={28} className="fill-[#D4AF37]/70" />
              </motion.div>

              <div className="space-y-5 pt-2">
                {UNOPENED_CHAPTER_LETTER.slice(0, visibleLines).map((line, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9 }}
                    className={`font-cormorant leading-relaxed ${
                      idx === UNOPENED_CHAPTER_LETTER.length - 1
                        ? 'text-2xl sm:text-3xl font-semibold text-[#D4AF37] pt-2'
                        : 'text-xl sm:text-2xl italic text-[#F7E7CE]/95'
                    }`}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              {visibleLines >= UNOPENED_CHAPTER_LETTER.length && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="pt-8"
                >
                  <button
                    type="button"
                    onClick={onReplay}
                    className="inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/70 bg-[#D4AF37]/20 px-8 py-3.5 font-cinzel text-xs sm:text-sm tracking-[0.24em] text-[#F7E7CE] uppercase hover:bg-[#D4AF37]/35 transition-all cursor-pointer shadow-[0_0_30px_rgba(212,175,55,0.35)]"
                  >
                    <RotateCcw size={16} />
                    <span>Replay Our Story</span>
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
