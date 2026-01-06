import { motion, AnimatePresence } from 'framer-motion';

interface AnimeCharacterProps {
  phase: string;
  beat: boolean;
  type?: string;
  kick?: number;
  melody?: number;
}

export function AnimeCharacter({ phase, beat, type = 'female', kick = 0, melody = 0 }: AnimeCharacterProps) {
  const isMale = type === 'male' || type === 'duo';
  const isFemale = type === 'female' || type === 'duo';

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-20">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={type}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ 
            opacity: 1, 
            scale: phase === 'drop' ? 1 + (kick * 0.05) : 1,
            x: phase === 'drop' ? [-kick * 2, kick * 2, -kick * 2] : 0
          }}
          transition={{ 
            x: { duration: 0.05, repeat: phase === 'drop' ? Infinity : 0 },
            scale: { duration: 0.05 }
          }}
          className="relative w-full h-full flex items-center justify-center gap-16"
        >
          {isMale && <CharacterSilhouette src="https://images.unsplash.com/photo-1618336753974-aae8e04506aa?q=80&w=1000&auto=format&fit=crop" color="rgba(0,200,255,0.3)" beat={beat} phase={phase} kick={kick} />}
          {isFemale && <CharacterSilhouette src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1000&auto=format&fit=crop" color="rgba(255,0,200,0.3)" beat={beat} phase={phase} kick={kick} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function CharacterSilhouette({ src, color, beat, phase, kick = 0, melody = 0 }: { src: string, color: string, beat: boolean, phase: string, kick?: number, melody?: number }) {
  return (
    <motion.div 
      className="relative w-[240px] h-[600px] md:w-[320px] md:h-[800px]" // Slimmer anime proportions
      animate={{ 
        y: [0, -15, 0],
        rotate: [0, 0.3, 0],
        scale: 1 + melody * 0.02
      }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Outer Glow */}
      <motion.div 
        className="absolute inset-0 blur-[60px] opacity-30 rounded-full"
        animate={{ 
          scale: 1 + kick * 0.3,
          backgroundColor: color 
        }}
      />
      
      {/* The Silhouette */}
      <div className="relative w-full h-full overflow-hidden" style={{ maskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)' }}>
        <img 
          src={src} 
          alt="Anime Character"
          className="w-full h-full object-contain brightness-0 contrast-200 opacity-95"
        />
        {/* Expressive Eye Glow Layer */}
        <motion.div 
          className="absolute top-[18%] left-[46%] w-1.5 h-1.5 bg-white rounded-full blur-[1px] shadow-[0_0_10px_white]"
          animate={{ 
            opacity: phase === 'drop' ? [0.6, 1, 0.6] : [0.2, 0.5, 0.2],
            scale: 1 + melody * 2
          }}
          transition={{ duration: 0.3, repeat: Infinity }}
        />
      </div>
      
      {/* Hand-drawn Outline Wobble */}
      <motion.img 
        src={src} 
        alt="Outline"
        animate={{ 
          scale: [1.01, 1.015, 1.01],
          opacity: [0.15, 0.25, 0.15]
        }}
        transition={{ duration: 0.2, repeat: Infinity }}
        className="absolute inset-0 w-full h-full object-contain brightness-200 mix-blend-screen"
      />
    </motion.div>
  );
}
