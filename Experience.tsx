import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'wouter';
import { SequencerEngine, type Phase } from '@/components/sequencer/SequencerEngine';
import { Environment } from '@/components/visuals/Environment';
import { AnimeCharacter } from '@/components/visuals/AnimeCharacter';
import { PostProcessing } from '@/components/visuals/PostProcessing';
import { Subtitles } from '@/components/visuals/Subtitles';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function Experience() {
  const [location] = useLocation();
  const queryParams = new URLSearchParams(location.split('?')[1]);
  const trackId = queryParams.get('track') || 'cyberpunk';
  const characterType = queryParams.get('char') || 'female';
  const subtitlesEnabled = queryParams.get('subs') === 'true';

  // No local start state - handled by App.tsx
  
  // Auto-fullscreen on mount
  useEffect(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  return (
    <div 
      className="relative w-full h-screen overflow-hidden bg-black select-none cursor-none"
    >
      <SequencerEngine 
        trackId={trackId} 
        isMuted={false}
        characterType={characterType}
        subtitlesEnabled={subtitlesEnabled}
        onPhaseChange={(p) => console.log('Phase:', p)}
        isStarted={true} // Always true because this component only mounts after start
      >
        {({ phase, intensity, beat, volume, kick, bass, melody }) => (
          <>
            {/* Visual Layers */}
            <motion.div 
              className="absolute inset-0"
              animate={{ 
                scale: phase === 'drop' ? 1.05 + (kick * 0.05) : [1.2, 1], // Initial visual hook zoom
                rotate: phase === 'drop' ? [0, bass * 1, -bass * 1, 0] : 0,
                x: phase === 'intro' ? [-20, 20] : 0 // Slow cinematic pan
              }}
              transition={{ 
                duration: phase === 'drop' ? 0.05 : 10, 
                ease: phase === 'drop' ? 'easeOut' : 'easeInOut' 
              }}
            >
              <Environment phase={phase} intensity={intensity + (bass * 0.5)} melody={melody} />
              <AnimeCharacter phase={phase} beat={beat} type={characterType} kick={kick} melody={melody} />
            </motion.div>
            
            <PostProcessing phase={phase} intensity={intensity + (bass * 0.3)} melody={melody} />
            
            <Subtitles intensity={intensity} beat={beat} isVisible={subtitlesEnabled} phase={phase} />

            {/* Instant Hook Flash */}
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 2, delay: 0.5 }}
              className="absolute inset-0 bg-white z-[100] pointer-events-none"
            />

            {/* Immersive Playback Mode: No buttons, no logos, just the vibe. */}
          </>
        )}
      </SequencerEngine>
    </div>
  );
}
