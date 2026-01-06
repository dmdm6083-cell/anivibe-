import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { tracks } from '@shared/tracks';
import { Play, Music, Users, User, UserPlus } from 'lucide-react';

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedTrack, setSelectedTrack] = useState(tracks[0].id);
  const [characterType, setCharacterType] = useState('female');
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);

  const handleStart = () => {
    setLocation(`/experience?track=${selectedTrack}&char=${characterType}&subs=${subtitlesEnabled}`);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.1)_0%,transparent_70%)] overflow-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 uppercase">
          ANIVIBE
        </h1>
        <p className="text-white/40 font-mono tracking-widest uppercase text-sm">
          Procedural Anime Music Visualizer
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        {/* Track Selection */}
        <div className="space-y-4">
          <Label className="text-xs font-mono uppercase tracking-widest text-white/40">Select Music</Label>
          <div className="grid grid-cols-1 gap-2">
            {tracks.map((track) => (
              <Card 
                key={track.id}
                className={`bg-white/5 border-white/10 hover:bg-white/10 transition-all cursor-pointer no-default-hover-elevate ${selectedTrack === track.id ? 'ring-2 ring-primary bg-white/10' : ''}`}
                onClick={() => setSelectedTrack(track.id)}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedTrack === track.id ? 'bg-primary text-black' : 'bg-white/5 text-primary'}`}>
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{track.style}</h3>
                    <p className="text-white/40 text-[10px] font-mono uppercase tracking-tighter">
                      {track.bpm} BPM
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Configuration */}
        <div className="space-y-8 bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-md">
          <div className="space-y-4">
            <Label className="text-xs font-mono uppercase tracking-widest text-white/40">Character</Label>
            <ToggleGroup 
              type="single" 
              value={characterType} 
              onValueChange={(val) => val && setCharacterType(val)}
              className="justify-start gap-2"
            >
              <ToggleGroupItem value="male" className="flex-1 gap-2 py-6">
                <User className="w-4 h-4" /> Male
              </ToggleGroupItem>
              <ToggleGroupItem value="female" className="flex-1 gap-2 py-6">
                <UserPlus className="w-4 h-4" /> Female
              </ToggleGroupItem>
              <ToggleGroupItem value="duo" className="flex-1 gap-2 py-6">
                <Users className="w-4 h-4" /> Duo
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-bold">Subtitles</Label>
              <p className="text-xs text-white/40">English anime-style lines</p>
            </div>
            <Switch 
              checked={subtitlesEnabled} 
              onCheckedChange={setSubtitlesEnabled}
            />
          </div>

          <Button 
            className="w-full py-8 text-xl font-black tracking-tighter bg-white text-black hover:bg-white/90 rounded-xl group transition-all hover:scale-[1.02]"
            onClick={handleStart}
          >
            <Play className="w-6 h-6 mr-3 fill-current group-hover:scale-110 transition-transform" />
            START SEQUENCE
          </Button>
        </div>
      </div>

      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-[10px] text-white/20 font-mono uppercase tracking-[0.2em]"
      >
        Designed for Fullscreen Experience
      </motion.footer>
    </div>
  );
}
