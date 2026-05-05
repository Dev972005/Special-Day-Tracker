import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { SoundManager } from "@/components/SoundManager";

export default function EndingPage() {
  const [, setLocation] = useLocation();
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    SoundManager.playSuccess();
    setTimeout(() => setShowButton(true), 5000);
  }, []);

  const handleReset = () => {
    SoundManager.playClick();
    localStorage.clear();
    setLocation("/");
  };

  return (
    <AnimatedBackground showHearts={true} count={40}>
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: ['#ff6eb4', '#9b59b6', '#ffd700', '#ffffff'][i % 4],
                left: `${Math.random() * 100}%`,
                top: "-10px"
              }}
              animate={{
                y: "100vh",
                x: `${Math.random() * 200 - 100}px`,
                rotate: 360 * 5
              }}
              transition={{
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                ease: "linear",
                delay: Math.random() * 5
              }}
            />
          ))}
        </div>

        <motion.div
          className="flex flex-col items-center gap-8 z-10"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 3, ease: "easeOut" }}
        >
          <motion.h1
            className="font-serif text-5xl md:text-7xl lg:text-8xl text-center text-primary font-bold tracking-wider"
            style={{ textShadow: "0 0 30px rgba(255,110,180,0.8)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 2 }}
          >
            Happy Anniversary ❤️
          </motion.h1>

          <motion.p
            className="font-script text-4xl md:text-5xl lg:text-6xl text-primary/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3, duration: 2 }}
          >
            Still choosing you… always.
          </motion.p>
        </motion.div>

        <motion.div
          className="absolute bottom-8 z-20 flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: showButton ? 1 : 0 }}
          transition={{ duration: 1 }}
        >
          <Button
            onClick={() => { SoundManager.playClick(); setLocation("/journey"); }}
            className="font-serif bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold px-8 py-3 text-lg rounded-xl shadow-[0_0_30px_rgba(255,110,180,0.5)] transition-all"
          >
            Our Love Story ❤️
          </Button>
          <Button
            onClick={() => { SoundManager.playClick(); setLocation("/memories"); }}
            className="font-serif bg-[#ff6eb4]/20 hover:bg-[#ff6eb4]/40 border border-[#ff6eb4]/50 text-[#ff6eb4] hover:text-white transition-all shadow-[0_0_20px_rgba(255,110,180,0.2)] px-8 py-3 text-lg rounded-xl"
          >
            View My Memories
          </Button>
          <Button
            variant="ghost"
            onClick={handleReset}
            className="font-serif text-muted-foreground hover:text-primary transition-colors text-sm"
          >
            Reset Journey
          </Button>
        </motion.div>
      </div>
    </AnimatedBackground>
  );
}
