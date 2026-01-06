import { motion } from 'framer-motion';

interface PostProcessingProps {
  phase: 'intro' | 'buildup' | 'drop' | 'outro';
  intensity: number;
  melody?: number;
}

export function PostProcessing({ phase, intensity, melody = 0 }: PostProcessingProps) {
  return (
    <div className="absolute inset-0 pointer-events-none z-50">
      {/* Deep Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,rgba(0,0,0,0.6)_100%)]" />

      {/* Dynamic Bloom / Light Glow */}
      <motion.div 
        className="absolute inset-0 bg-white opacity-0 mix-blend-screen"
        animate={{ 
          opacity: phase === 'drop' ? (0.05 + melody * 0.1) : 0.02
        }}
        transition={{ duration: 0.1 }}
      />

      {/* Subtle Film Grain */}
      <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat opacity-40" />
      </div>

      {/* Motion Blur / Zoom Blur on Drops */}
      <AnimatePresence>
        {phase === 'drop' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* Chromatic Aberration Simulation */}
      <motion.div 
        className="absolute inset-0 opacity-0 mix-blend-screen"
        animate={{ 
          opacity: intensity * 0.3,
          filter: `blur(1px) contrast(1.1) brightness(1.1)`
        }}
      />

      {/* Cinema Bars (Letterbox) */}
      <div className="absolute top-0 left-0 right-0 h-[12%] bg-black z-50 shadow-[0_10px_20px_rgba(0,0,0,0.5)]" />
      <div className="absolute bottom-0 left-0 right-0 h-[12%] bg-black z-50 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]" />
    </div>
  );
}

import { AnimatePresence } from 'framer-motion';
