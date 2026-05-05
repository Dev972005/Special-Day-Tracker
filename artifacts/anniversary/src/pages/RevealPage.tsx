import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Button } from "@/components/ui/button";

export default function RevealPage() {
  const [, setLocation] = useLocation();
  const [textIndex, setTextIndex] = useState(0);
  const [showTimer, setShowTimer] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const targetText = "Happy 8th Year Anniversary ❤️";

  const [timer, setTimer] = useState({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex(prev => {
        if (prev < targetText.length) {
          if (prev % 3 === 0) SoundManager.playClick();
          return prev + 1;
        }
        clearInterval(interval);
        setTimeout(() => setShowTimer(true), 1000);
        return prev;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const startDate = new Date("2017-01-01T00:00:00");

    const updateTimer = () => {
      const now = new Date();
      const diff = now.getTime() - startDate.getTime();

      const seconds = Math.floor((diff / 1000) % 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      const years = Math.floor(days / 365.25);
      const remainingDays = days - Math.floor(years * 365.25);
      const months = Math.floor(remainingDays / 30.44);
      const finalDays = Math.floor(remainingDays - (months * 30.44));

      setTimer({ years, months, days: finalDays, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = () => {
    SoundManager.playSuccess();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/maze");
      setLocation("/maze");
    }, 1500);
  };

  return (
    <AnimatedBackground>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="flex flex-col items-center justify-center min-h-[100dvh] w-full p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 2, filter: "blur(20px)" }}
            transition={{ duration: 1.5 }}
          >
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl text-center font-bold mb-12 min-h-[80px]" style={{ textShadow: "0 0 20px rgba(255, 110, 180, 0.8)" }}>
              {targetText.substring(0, textIndex)}
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
              >
                |
              </motion.span>
            </h1>

            <AnimatePresence>
              {showTimer && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1 }}
                  className="flex flex-col items-center gap-8 w-full max-w-4xl"
                >
                  <p className="font-serif text-xl md:text-2xl text-primary/80 italic">Every second since we started...</p>

                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4 w-full">
                    {[
                      { label: "Years", value: timer.years },
                      { label: "Months", value: timer.months },
                      { label: "Days", value: timer.days },
                      { label: "Hours", value: timer.hours },
                      { label: "Minutes", value: timer.minutes },
                      { label: "Seconds", value: timer.seconds }
                    ].map((item, i) => (
                      <motion.div
                        key={item.label}
                        className="flex flex-col items-center glass-card p-4 rounded-xl"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + (i * 0.1) }}
                      >
                        <span className="font-mono text-3xl md:text-4xl font-bold text-primary" style={{ textShadow: "0 0 10px rgba(255,110,180,0.5)" }}>
                          {item.value}
                        </span>
                        <span className="text-sm font-serif text-muted-foreground mt-1 uppercase tracking-widest">{item.label}</span>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                    className="mt-8"
                  >
                    <Button
                      onClick={handleStart}
                      className="h-16 px-10 text-2xl font-serif bg-primary hover:bg-primary/80 text-black rounded-full relative overflow-hidden group"
                      style={{ boxShadow: "0 0 30px rgba(255,110,180,0.4)" }}
                    >
                      <motion.div
                        className="absolute inset-0 bg-white/20"
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />
                      Start The Journey 🎮
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
