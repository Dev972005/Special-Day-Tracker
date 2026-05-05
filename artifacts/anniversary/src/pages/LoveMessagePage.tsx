import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";

const LINES = [
  "I'm so lucky…",
  "to have a partner like you.",
  "Thank you for coming into my life.",
  "Thank you for staying.",
  "Thank you for being you.",
  "Every single day with you is a gift I don't take for granted.",
  "You are my favourite person.",
  "Always and forever. ❤️"
];

export default function LoveMessagePage() {
  const [, setLocation] = useLocation();
  const [visibleLines, setVisibleLines] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    SoundManager.playPulse();

    // Reveal lines one by one
    LINES.forEach((_, i) => {
      setTimeout(() => {
        setVisibleLines(i + 1);
        SoundManager.playTone(300 + i * 40, 'sine', 0.08);
      }, 1200 + i * 1400);
    });

    // Show heart after all lines
    setTimeout(() => {
      setShowHeart(true);
      SoundManager.playSuccess();
    }, 1200 + LINES.length * 1400 + 500);

    // Show button
    setTimeout(() => {
      setShowButton(true);
    }, 1200 + LINES.length * 1400 + 2500);
  }, []);

  return (
    <AnimatedBackground showHearts={true} count={30}>
      <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-12 relative">

        {/* Stars / shimmer background dots */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 60 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{ opacity: [0, 0.8, 0] }}
              transition={{
                duration: Math.random() * 4 + 2,
                repeat: Infinity,
                delay: Math.random() * 5,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-6 text-center">

          <AnimatePresence>
            {LINES.slice(0, visibleLines).map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className={
                  i === 0
                    ? "font-script text-5xl md:text-6xl text-primary"
                    : i === LINES.length - 1
                    ? "font-serif text-3xl md:text-4xl text-primary font-bold italic mt-4"
                    : i % 2 === 0
                    ? "font-script text-3xl md:text-4xl text-white/90"
                    : "font-serif text-xl md:text-2xl text-white/60 italic"
                }
                style={
                  i === 0
                    ? { textShadow: "0 0 30px rgba(255,110,180,0.7)" }
                    : i === LINES.length - 1
                    ? { textShadow: "0 0 20px rgba(255,110,180,0.5)" }
                    : {}
                }
              >
                {line}
              </motion.p>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {showHeart && (
              <motion.div
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 10 }}
                className="mt-6"
              >
                <motion.div
                  className="text-8xl"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  style={{ filter: "drop-shadow(0 0 30px rgba(255,110,180,0.8))" }}
                >
                  ❤️
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showButton && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                onClick={() => { SoundManager.playClick(); setLocation("/"); }}
                className="mt-8 font-serif text-white/30 hover:text-white/60 text-sm tracking-widest uppercase transition-colors"
              >
                ↩ Back to the beginning
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AnimatedBackground>
  );
}
