import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { Particles } from "@/components/Particles";
import { Timeline } from "@/components/Timeline";
import { MusicToggle } from "@/components/MusicToggle";
import { CursorGlow } from "@/components/CursorGlow";
import { SoundManager } from "@/components/SoundManager";

export default function JourneyPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground overflow-x-hidden selection:bg-primary/30 relative">
      <Particles />
      <CursorGlow />

      <div className="fixed top-4 right-4 z-50">
        <MusicToggle />
      </div>

      <button
        onClick={() => { SoundManager.playClick(); setLocation("/ending"); }}
        className="fixed top-4 left-4 z-50 text-white/30 hover:text-white/70 text-sm font-serif transition-colors"
      >
        ← Back
      </button>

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
          className="flex flex-col items-center justify-center gap-4"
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
          <p className="font-serif text-sm text-muted-foreground tracking-widest mt-4">
            FOREVER & ALWAYS
          </p>
        </motion.div>
      </footer>
    </div>
  );
}
