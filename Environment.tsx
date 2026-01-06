import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface EnvironmentProps {
  phase: 'intro' | 'buildup' | 'drop' | 'outro';
  intensity: number;
  melody?: number;
}

export function Environment({ phase, intensity, melody = 0 }: EnvironmentProps) {
  const rainCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = rainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: { x: number; y: number; speed: number; len: number; opacity: number }[] = [];
    let animationId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const createParticles = () => {
      const count = phase === 'drop' ? 150 : 50;
      if (particles.length < count) {
        for (let i = 0; i < count - particles.length; i++) {
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            speed: 15 + Math.random() * 20,
            len: 40 + Math.random() * 60,
            opacity: 0.1 + Math.random() * 0.3
          });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      createParticles();

      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      
      particles.forEach(p => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(200, 220, 255, ${p.opacity * (1 + intensity)})`;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + p.len); // Slanted rain
        ctx.stroke();

        p.y += p.speed * (1 + intensity * 2);
        if (p.y > canvas.height) {
          p.y = -p.len;
          p.x = Math.random() * canvas.width;
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, intensity]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* Far Background: Skyline */}
      <motion.div 
        className="absolute inset-0 z-0 opacity-20"
        animate={{ 
          x: phase === 'drop' ? [-60, 60] : [-40, 40], // React speed to intensity
          scale: [1.1, 1.2]
        }}
        transition={{ 
          duration: phase === 'drop' ? 30 : 60, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1514565131-fce0801e5785?q=80&w=2000&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(4px) grayscale(0.5)'
        }}
      />

      {/* Midground: City Layer */}
      <motion.div 
        className="absolute inset-0 z-10 opacity-40"
        animate={{ 
          x: phase === 'drop' ? [-120, 120] : [-80, 80],
          scale: [1.05, 1.1]
        }}
        transition={{ 
          duration: phase === 'drop' ? 20 : 40, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1519608487953-e999c86e7455?q=80&w=2000&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          mixBlendMode: 'screen'
        }}
      />

      {/* Atmospheric Glow */}
      <motion.div 
        className="absolute inset-0 z-20 pointer-events-none"
        animate={{ 
          background: phase === 'drop' 
            ? `radial-gradient(circle at 50% 50%, rgba(255,0,128,${0.1 + melody * 0.2}), transparent 70%)`
            : `radial-gradient(circle at 50% 50%, rgba(0,242,234,${0.05 + melody * 0.1}), transparent 70%)`
        }}
      />

      {/* Rain Canvas */}
      <canvas ref={rainCanvasRef} className="absolute inset-0 z-30 opacity-60" />

      {/* Color Grading Layer */}
      <motion.div 
        className="absolute inset-0 z-40 mix-blend-color pointer-events-none"
        animate={{ 
          backgroundColor: phase === 'drop' ? 'rgba(255,0,128,0.1)' : 'rgba(0,100,255,0.05)'
        }}
      />
    </div>
  );
}
