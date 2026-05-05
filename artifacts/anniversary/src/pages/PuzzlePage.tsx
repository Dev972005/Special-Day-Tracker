import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Button } from "@/components/ui/button";

const PIECES = [0, 1, 2, 3, 4, 5, 6, 7];

export default function PuzzlePage() {
  const [, setLocation] = useLocation();
  const [placed, setPlaced] = useState<number[]>([]);
  const [revealKey, setRevealKey] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (placed.length === PIECES.length) {
      SoundManager.playSuccess();
      setTimeout(() => setRevealKey(true), 1000);
    }
  }, [placed]);

  const handlePlace = (id: number) => {
    if (!placed.includes(id)) {
      SoundManager.playClick();
      setPlaced(prev => [...prev, id]);
    }
  };

  const handleNext = () => {
    SoundManager.playPulse();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/diary");
      setLocation("/diary");
    }, 1500);
  };

  return (
    <AnimatedBackground>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="min-h-[100dvh] flex flex-col items-center justify-center p-4 gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.2, filter: "blur(10px)" }}
            transition={{ duration: 1 }}
          >
            <h1 className="font-serif text-3xl md:text-5xl text-primary text-center" style={{ textShadow: "0 0 15px rgba(255,110,180,0.5)" }}>
              {revealKey ? "The key is yours..." : "Put us together"}
            </h1>

            <div className="relative w-full max-w-sm aspect-[2/1] grid grid-cols-4 grid-rows-2 gap-1 p-2 glass-card rounded-xl">
              {PIECES.map(id => (
                <div key={`slot-${id}`} className="w-full h-full border border-primary/20 rounded bg-black/20 flex items-center justify-center relative overflow-hidden">
                  <AnimatePresence>
                    {placed.includes(id) && (
                      <motion.div
                        className="absolute inset-0 bg-primary/40 border border-primary glow-pulse flex items-center justify-center text-2xl"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                      >
                        🧩
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              <AnimatePresence>
                {revealKey && (
                  <motion.div
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md rounded-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div
                      className="text-8xl drop-shadow-[0_0_30px_rgba(255,215,0,1)]"
                      animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      🔑
                    </motion.div>
                    <p className="font-script text-3xl text-gold mt-4">DIARY KEY</p>
                    <Button onClick={handleNext} className="mt-6 font-serif bg-primary text-black">Unlock Diary</Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!revealKey && (
              <div className="flex flex-wrap justify-center gap-4 mt-8 w-full max-w-md">
                {PIECES.map(id => (
                  !placed.includes(id) && (
                    <motion.div
                      key={`piece-${id}`}
                      drag
                      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                      dragElastic={1}
                      onDragEnd={(_, info) => {
                        if (Math.abs(info.offset.y) > 50) {
                          handlePlace(id);
                        }
                      }}
                      className="w-16 h-16 bg-primary/30 border border-primary rounded-md flex items-center justify-center text-xl cursor-grab active:cursor-grabbing backdrop-blur-sm"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: id * 0.2 }}
                      whileDrag={{ scale: 1.2, zIndex: 50 }}
                    >
                      🧩
                    </motion.div>
                  )
                ))}
              </div>
            )}

            {!revealKey && <p className="text-muted-foreground text-sm mt-4 italic font-serif">Drag pieces up to the board</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
