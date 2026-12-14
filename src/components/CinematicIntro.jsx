import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function CinematicIntro({ onEnter }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 600);
    const t2 = setTimeout(() => setStep(2), 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <section className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 20 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="mb-4 text-xs sm:text-sm uppercase tracking-[0.38em] text-[#F7E7CE]/80 font-cinzel"
      >
        December 18 • A Personal Chapter
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 24 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="font-cormorant text-3xl sm:text-5xl md:text-6xl font-light italic text-[#F5F7FA] max-w-3xl leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
      >
        Someone special has a birthday...
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 18 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="mt-6 font-cinzel text-sm sm:text-lg tracking-[0.22em] text-[#D4AF37] uppercase max-w-xl"
      >
        A story worth celebrating is waiting for you.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: step >= 2 ? 1 : 0, scale: step >= 2 ? 1 : 0.92 }}
        transition={{ duration: 1, delay: 0.4 }}
        className="mt-12"
      >
        <button
          type="button"
          onClick={onEnter}
          className="group relative inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/60 bg-[#0A122A]/70 px-8 py-4 font-cinzel text-sm sm:text-base tracking-[0.25em] text-[#F7E7CE] uppercase shadow-[0_0_35px_rgba(212,175,55,0.28)] backdrop-blur-md transition-all duration-500 hover:border-[#F7E7CE] hover:bg-[#D4AF37]/20 hover:shadow-[0_0_50px_rgba(212,175,55,0.55)] cursor-pointer"
        >
          <Sparkles size={18} className="text-[#D4AF37] transition-transform duration-500 group-hover:rotate-45" />
          <span>Enter The Story</span>
        </button>
      </motion.div>
    </section>
  );
}
