import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function BirthdayReveal({ onNext }) {
  return (
    <section className="relative z-20 flex min-h-screen flex-col items-center justify-between px-6 pt-24 pb-12 text-center pointer-events-none">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="max-w-4xl"
      >
        <p className="font-cinzel text-xs sm:text-sm tracking-[0.42em] text-[#D4AF37] uppercase mb-3">
          December 18
        </p>
        <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.14em] gold-shimmer drop-shadow-[0_10px_30px_rgba(0,0,0,0.85)]">
          DIVYA DHARSHAN
        </h1>
        <p className="mt-4 font-cormorant text-lg sm:text-2xl italic text-[#F7E7CE]/90 tracking-wide">
          The world got a little more beautiful on the day you were born.
        </p>
      </motion.div>

      {/* Center space reserved for the 3D Birthday Cake */}
      <div className="h-44 sm:h-56" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.5 }}
        className="flex flex-col items-center gap-5 pointer-events-auto"
      >
        <h2 className="font-cinzel text-base sm:text-xl tracking-[0.28em] text-[#F5F7FA] uppercase">
          Happy Birthday, Divya Dharshan!
        </h2>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/50 bg-[#0A122A]/75 px-7 py-3 font-cinzel text-xs sm:text-sm tracking-[0.22em] text-[#F7E7CE] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#F7E7CE] hover:bg-[#D4AF37]/20 cursor-pointer"
        >
          <span>Open The Book</span>
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </button>
      </motion.div>
    </section>
  );
}
