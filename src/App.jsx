import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { BACKGROUNDS } from './data/memories';
import ThreeDScene, { BackgroundVideoLayer } from './components/ThreeDScene';
import AudioManager, { useAudioController } from './components/AudioManager';
import Navigation from './components/Navigation';
import CinematicIntro from './components/CinematicIntro';
import BirthdayReveal from './components/BirthdayReveal';
import MessageBook from './components/MessageBook';
import MemoryUniverse from './components/MemoryUniverse';
import BirthdayFinale from './components/BirthdayFinale';

const PAGE_BACKGROUNDS = {
  1: BACKGROUNDS['intro.mp4'],
  2: BACKGROUNDS['birthday.mp4'],
  3: BACKGROUNDS['messages.mp4'],
  4: null,
  5: BACKGROUNDS['finale.mp4'],
};

export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [candlesLit, setCandlesLit] = useState(true);
  const audio = useAudioController();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const navigateTo = (page) => {
    if (page === currentPage) return;
    audio.playTransition();
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterStory = () => {
    audio.startMusic();
    navigateTo(2);
  };

  const handleBlowCandles = () => {
    setCandlesLit(false);
    audio.playFireworks();
  };

  const handleReplay = () => {
    setCandlesLit(true);
    navigateTo(1);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#040814] text-[#F5F7FA] overflow-x-hidden">
      <BackgroundVideoLayer src={PAGE_BACKGROUNDS[currentPage]} />
      <ThreeDScene currentPage={currentPage} candlesLit={candlesLit} />

      <Navigation
        currentPage={currentPage}
        onNavigate={navigateTo}
        onReplay={handleReplay}
      />

      <AudioManager audio={audio} />

      <main className="relative z-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            {currentPage === 1 && <CinematicIntro onEnter={handleEnterStory} />}
            {currentPage === 2 && <BirthdayReveal onNext={() => navigateTo(3)} />}
            {currentPage === 3 && <MessageBook onNext={() => navigateTo(4)} />}
            {currentPage === 4 && <MemoryUniverse onNext={() => navigateTo(5)} />}
            {currentPage === 5 && (
              <BirthdayFinale
                candlesLit={candlesLit}
                onBlowCandles={handleBlowCandles}
                onReplay={handleReplay}
                audio={audio}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
