import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const SUBTITLE_LINES = [
  "Even silence has a heartbeat.",
  "The night remembers what we forget.",
  "Some feelings are louder than sound.",
  "I stopped chasing time, and it followed me.",
  "In the dark, we glow differently.",
  "Not everything broken wants to be fixed.",
  "The stars watched quietly.",
  "Echoes of a world we once knew.",
  "Lost in the rhythm of neon lights.",
  "The wind carries secrets only we can hear."
];

interface SubtitlesProps {
  intensity: number;
  beat: boolean;
  isVisible: boolean;
  phase: string;
}

export function Subtitles({ intensity, beat, isVisible, phase }: SubtitlesProps) {
  const [currentLine, setCurrentLine] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Only show during calm/emotional phases (intro/outro)
    const isCalmPhase = phase === 'intro' || phase === 'outro';
    
    if (!isVisible || !isCalmPhase) {
      setShow(false);
      return;
    }

    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * SUBTITLE_LINES.length);
      setCurrentLine(SUBTITLE_LINES[randomIndex]);
      setShow(true);

      setTimeout(() => setShow(false), 4500);
    }, 9000);

    return () => clearInterval(interval);
  }, [isVisible, phase]);

  return (
    <div className="absolute bottom-24 left-0 right-0 flex justify-center z-50 pointer-events-none px-8">
      <AnimatePresence mode="wait">
        {isVisible && show && (
          <motion.div
            key={currentLine}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.8, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="text-white text-center font-light tracking-widest text-lg md:text-xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] italic"
          >
            {currentLine}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
