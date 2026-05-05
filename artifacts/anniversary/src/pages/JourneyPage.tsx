import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { Particles } from "@/components/Particles";
import { Timeline } from "@/components/Timeline";
import { MusicToggle } from "@/components/MusicToggle";
import { CursorGlow } from "@/components/CursorGlow";
import { SoundManager } from "@/components/SoundManager";
import { Button } from "@/components/ui/button";

export default function JourneyPage() {
  const [, setLocation] = useLocation();
  const [transitioning, setTransitioning] = useState(false);

  const handleContinue = () => {
    SoundManager.playPulse();
    setTransitioning(true);
    setTimeout(() => setLocation("/love-message"), 1400);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground overflow-x-hidden selection:bg-primary/30 relative">
      <Particles />
      <CursorGlow />

      <div className="fixed top-4 right-4 z-50">
        <MusicToggle />
      </div>

      {/* Hero */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center text-center px-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="flex flex-col items-center gap-6 max-w-3xl"
        >
          <motion.div
            className="p-4 rounded-full bg-primary/5 border border-primary/20 backdrop-blur-sm mb-4"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="w-8 h-8 text-primary fill-primary/20" />
          </motion.div>

          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white drop-shadow-2xl"
            style={{ textShadow: "0 0 40px rgba(232,82,106,0.3)" }}>
            Our Love Story
          </h1>

          <p className="font-serif text-lg md:text-xl text-muted-foreground max-w-xl mx-auto uppercase tracking-widest">
            8 years, one journey
          </p>

          <p className="font-serif italic text-primary/70 text-base mt-2">
            Tap any card to read the moment
          </p>

          <motion.div
            className="w-px h-24 bg-gradient-to-b from-primary/50 to-transparent mt-12"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </section>

      {/* Timeline */}
      <section className="relative z-10 pb-24">
        <Timeline />
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-24 text-center border-t border-white/5 bg-gradient-to-t from-black to-transparent">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center justify-center gap-8"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="w-6 h-6 text-primary fill-primary/20" />
          </motion.div>
          <p className="font-serif text-2xl md:text-3xl text-white italic">
            To be continued...
          </p>
          <p className="font-serif text-sm text-muted-foreground tracking-widest">
            FOREVER & ALWAYS
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button
              onClick={handleContinue}
              className="font-serif bg-primary hover:bg-primary/80 text-black font-bold px-10 py-4 text-xl rounded-2xl shadow-[0_0_40px_rgba(232,82,106,0.5)] relative overflow-hidden"
            >
              <motion.div
                className="absolute inset-0 bg-white/20"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              />
              <span className="relative z-10">Continue ❤️</span>
            </Button>
          </motion.div>
        </motion.div>
      </footer>

      {/* Cinematic transition */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            style={{ background: "radial-gradient(ellipse at center, #1a0025 0%, #000000 100%)" }}
          >
            <motion.div
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <motion.div
                className="text-6xl"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                💌
              </motion.div>
              <p className="font-serif text-xl text-primary/80 italic">
                One last thing…
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
