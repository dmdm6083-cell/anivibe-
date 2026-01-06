import { useEffect, useState, useRef } from 'react';
import { useCreateSession } from '@/hooks/use-sessions';
import { tracks } from '@shared/tracks';

export type Phase = 'intro' | 'buildup' | 'drop' | 'outro';

interface SequencerProps {
  onPhaseChange: (phase: Phase) => void;
  onComplete?: () => void;
  trackId: string;
  isMuted: boolean;
  characterType: string;
  subtitlesEnabled: boolean;
  isStarted: boolean;
  children: (state: { 
    phase: Phase; 
    intensity: number; 
    beat: boolean; 
    volume: number;
    kick: number;
    bass: number;
    melody: number;
  }) => React.ReactNode;
}

export const SEQUENCE_TIMING = {
  intro: 20000,
  buildup: 40000,
  drop: 60000,
  outro: 30000,
};

export function SequencerEngine({ onPhaseChange, onComplete, trackId, isMuted, characterType, subtitlesEnabled, isStarted, children }: SequencerProps) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [elapsed, setElapsed] = useState(0);
  const [intensity, setIntensity] = useState(0);
  const [beat, setBeat] = useState(false);
  const [volume, setVolume] = useState(0);
  const [bands, setBands] = useState({ kick: 0, bass: 0, melody: 0 });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const frameRef = useRef<number>(0);
  
  const { mutate: logSession } = useCreateSession();
  const sessionLoggedRef = useRef(false);

  const track = tracks.find(t => t.id === trackId) || tracks[0];

  useEffect(() => {
    if (!isStarted) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = ctx;

    const handleUserStart = async () => {
      if (ctx.state === "suspended") {
        await ctx.resume();
        console.log("AudioContext resumed");
      }
    };

    window.addEventListener("user-start", handleUserStart);
    
    // Nodes
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyserRef.current = analyser;

    const gainNode = ctx.createGain();
    gainNodeRef.current = gainNode;

    const bassBoost = ctx.createBiquadFilter();
    bassBoost.type = 'lowshelf';
    bassBoost.frequency.value = 200;
    bassBoost.gain.value = 6; // Boost bass

    const reverb = ctx.createConvolver();
    // Simple impulse response simulation using noise
    const length = ctx.sampleRate * 2;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = impulse.getChannelData(i);
      for (let j = 0; j < length; j++) {
        channel[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, 2);
      }
    }
    reverb.buffer = impulse;

    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.2;

    // Routing: source -> bassBoost -> analyser -> gainNode -> destination
    // Parallel routing for reverb: source -> bassBoost -> reverb -> reverbGain -> gainNode
    bassBoost.connect(analyser);
    analyser.connect(gainNode);
    gainNode.connect(ctx.destination);

    bassBoost.connect(reverb);
    reverb.connect(reverbGain);
    reverbGain.connect(gainNode);

    const loadAudio = async () => {
      try {
        const response = await fetch(track.url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.loop = true;
        source.connect(bassBoost);
        source.start(0);
        sourceRef.current = source;
      } catch (err) {
        console.error('Audio load failed:', err);
      }
    };

    loadAudio();

    return () => {
      window.removeEventListener("user-start", handleUserStart);
      sourceRef.current?.stop();
      ctx.close();
    };
  }, [trackId, isStarted]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : 0.8;
    }
  }, [isMuted]);

  useEffect(() => {
    if (!isStarted) return;

    const dataArray = new Uint8Array(analyserRef.current?.frequencyBinCount || 0);
    
    const loop = (time: number) => {
      if (!startTimeRef.current) startTimeRef.current = time;
      const t = (time - startTimeRef.current) % (SEQUENCE_TIMING.intro + SEQUENCE_TIMING.buildup + SEQUENCE_TIMING.drop + SEQUENCE_TIMING.outro);
      setElapsed(t);

      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Kick (sub-bass)
        let kickSum = 0;
        for (let i = 0; i < 4; i++) kickSum += dataArray[i];
        const kickVal = kickSum / (4 * 255);

        // Bass (mid-bass)
        let bassSum = 0;
        for (let i = 4; i < 12; i++) bassSum += dataArray[i];
        const bassVal = bassSum / (8 * 255);

        // Melody (mids/highs)
        let melodySum = 0;
        for (let i = 12; i < 32; i++) melodySum += dataArray[i];
        const melodyVal = melodySum / (20 * 255);

        setBands({ kick: kickVal, bass: bassVal, melody: melodyVal });
        setVolume(bassVal); // Overall intensity focus
        setBeat(kickVal > 0.7); // Kick detection for beats

        // Gain management for smooth looping and sidechain
        if (gainNodeRef.current && !isMuted && audioContextRef.current) {
          const totalDuration = SEQUENCE_TIMING.intro + SEQUENCE_TIMING.buildup + SEQUENCE_TIMING.drop + SEQUENCE_TIMING.outro;
          const loopTransitionZone = 5000; // 5s fade
          let loopGain = 0.8;
          
          // Sidechain effect: Duck volume on kick hits
          const sidechainDuck = kickVal > 0.7 ? 0.7 : 1.0;
          loopGain *= sidechainDuck;

          if (t < loopTransitionZone) {
            loopGain *= (t / loopTransitionZone);
          } else if (t > totalDuration - loopTransitionZone) {
            loopGain *= ((totalDuration - t) / loopTransitionZone);
          }
          gainNodeRef.current.gain.setTargetAtTime(loopGain, audioContextRef.current.currentTime, 0.05);
        }
      }

      let currentPhase: Phase = 'intro';
      let currentIntensity = 0;

      if (t < SEQUENCE_TIMING.intro) {
        currentPhase = 'intro';
        currentIntensity = (t / SEQUENCE_TIMING.intro) * 0.2;
      } else if (t < SEQUENCE_TIMING.intro + SEQUENCE_TIMING.buildup) {
        currentPhase = 'buildup';
        const progress = (t - SEQUENCE_TIMING.intro) / SEQUENCE_TIMING.buildup;
        currentIntensity = 0.2 + (progress * 0.6);
      } else if (t < SEQUENCE_TIMING.intro + SEQUENCE_TIMING.buildup + SEQUENCE_TIMING.drop) {
        currentPhase = 'drop';
        currentIntensity = 0.8 + (Math.sin(t / 1000) * 0.2);
      } else {
        currentPhase = 'outro';
        const progress = (t - (SEQUENCE_TIMING.intro + SEQUENCE_TIMING.buildup + SEQUENCE_TIMING.drop)) / SEQUENCE_TIMING.outro;
        currentIntensity = 1.0 - (progress * 0.8); // Fades back to intro levels
      }

      if (currentPhase !== phase) {
        setPhase(currentPhase);
        onPhaseChange(currentPhase);
      }
      setIntensity(currentIntensity);

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [phase, onPhaseChange, onComplete, trackId, isMuted, isStarted]);

  useEffect(() => {
    if (!sessionLoggedRef.current && elapsed > 1000) {
      logSession({
        seed: Math.random().toString(36).substring(7),
        trackId: trackId,
        characterType: characterType,
        subtitlesEnabled: subtitlesEnabled ? 'true' : 'false',
        duration: '150s',
        settings: { mode: 'cinematic', trackStyle: track.style }
      });
      sessionLoggedRef.current = true;
    }
  }, [elapsed, logSession, trackId, track.style, characterType, subtitlesEnabled]);

  return <>{children({ phase, intensity, beat, volume, ...bands })}</>;
}
