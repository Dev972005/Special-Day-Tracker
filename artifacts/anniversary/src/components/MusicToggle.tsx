import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(() => {
    return localStorage.getItem("anniversary_music") === "true";
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    localStorage.setItem("anniversary_music", isPlaying.toString());

    if (isPlaying) {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new Ctx();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      if (!osc1Ref.current) {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';

        osc1.frequency.value = 220;
        osc2.frequency.value = 277.18;

        gain.gain.value = 0.05;

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();

        osc1Ref.current = osc1;
        osc2Ref.current = osc2;
        gainNodeRef.current = gain;
      } else if (gainNodeRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0.05, audioCtxRef.current.currentTime, 0.5);
      }
    } else {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.5);
      }
    }

    return () => {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.value = 0;
      }
    };
  }, [isPlaying]);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`rounded-full border border-primary/20 backdrop-blur-sm transition-all duration-500 ${isPlaying ? 'bg-primary/20 text-primary glow-pulse' : 'bg-transparent text-muted-foreground'}`}
      onClick={() => setIsPlaying(!isPlaying)}
      title={isPlaying ? "Mute Music" : "Play Music"}
    >
      {isPlaying ? '♫' : '♪'}
    </Button>
  );
}
