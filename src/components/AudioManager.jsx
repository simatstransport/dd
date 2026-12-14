import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MUSIC } from '../data/memories';

export function useAudioController() {
  const bgAudioRef = useRef(null);
  const transitionAudioRef = useRef(null);
  const fireworksAudioRef = useRef(null);
  const audioCtxRef = useRef(null);

  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);

  useEffect(() => {
    if (MUSIC['background.mp3']) {
      const bg = new Audio(MUSIC['background.mp3']);
      bg.loop = true;
      bg.volume = volume;
      bgAudioRef.current = bg;
    }
    if (MUSIC['transition.mp3']) {
      const tr = new Audio(MUSIC['transition.mp3']);
      tr.volume = Math.min(1, volume * 0.8);
      transitionAudioRef.current = tr;
    }
    if (MUSIC['fireworks.mp3']) {
      const fw = new Audio(MUSIC['fireworks.mp3']);
      fw.volume = Math.min(1, volume * 0.9);
      fireworksAudioRef.current = fw;
    }

    return () => {
      bgAudioRef.current?.pause();
      transitionAudioRef.current?.pause();
      fireworksAudioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    if (bgAudioRef.current) bgAudioRef.current.volume = effectiveVol;
    if (transitionAudioRef.current) transitionAudioRef.current.volume = effectiveVol * 0.8;
    if (fireworksAudioRef.current) fireworksAudioRef.current.volume = effectiveVol * 0.9;
  }, [volume, muted]);

  const playSynthChime = (freq = 523.25, duration = 0.8) => {
    if (muted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume * 0.12, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore WebAudio errors on restricted devices
    }
  };

  const startMusic = async () => {
    setStarted(true);
    if (bgAudioRef.current) {
      try {
        await bgAudioRef.current.play();
      } catch {
        // Autoplay fallback handled gracefully
      }
    } else {
      playSynthChime(440, 1.2);
    }
  };

  const playTransition = () => {
    if (!started || muted) return;
    if (transitionAudioRef.current) {
      transitionAudioRef.current.currentTime = 0;
      transitionAudioRef.current.play().catch(() => {});
    } else {
      playSynthChime(587.33, 0.6);
    }
  };

  const playFireworks = () => {
    if (!started || muted) return;
    if (fireworksAudioRef.current) {
      fireworksAudioRef.current.currentTime = 0;
      fireworksAudioRef.current.play().catch(() => {});
    } else {
      playSynthChime(659.25, 0.9);
      setTimeout(() => playSynthChime(783.99, 1.1), 180);
    }
  };

  const pauseBackground = () => {
    if (bgAudioRef.current && !bgAudioRef.current.paused) {
      bgAudioRef.current.pause();
    }
  };

  const resumeBackground = () => {
    if (started && !muted && bgAudioRef.current && bgAudioRef.current.paused) {
      bgAudioRef.current.play().catch(() => {});
    }
  };

  return {
    started,
    muted,
    setMuted,
    volume,
    setVolume,
    startMusic,
    playTransition,
    playFireworks,
    pauseBackground,
    resumeBackground,
  };
}

export default function AudioManager({ audio }) {
  const { started, muted, setMuted, volume, setVolume } = audio;
  const [expanded, setExpanded] = useState(false);

  if (!started) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 glass-panel rounded-full px-3 py-2 transition-all duration-300"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F7E7CE] hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
      >
        {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {expanded && (
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={muted ? 0 : volume}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            setVolume(val);
            if (val > 0 && muted) setMuted(false);
          }}
          aria-label="Audio volume"
          className="w-20 accent-[#D4AF37] cursor-pointer"
        />
      )}
    </div>
  );
}
