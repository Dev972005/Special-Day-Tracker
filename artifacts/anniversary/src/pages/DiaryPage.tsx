import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Button } from "@/components/ui/button";

const PAGES = [
  { title: "First Memory", text: "The day I first saw you, I knew something had changed. You were smiling at nothing, and I wanted to know every reason why…" },
  { title: "First Smile", text: "Your smile is the kind that stays with you — warm, unhurried, like sunlight through curtains on a lazy morning…" },
  { title: "First Fight 😅", text: "We argued about something so silly now I can't even remember what it was. But I remember making up. I always will." },
  { title: "Growth", text: "We have grown so much — not just as a couple, but as people. You challenge me to be better without ever making me feel less." },
  { title: "Hard Times", text: "There were days the distance felt impossible. Days I didn't have words. But you stayed, and that silence was its own kind of love." },
  { title: "Support", text: "You have held me up more times than you know. Quietly. Steadily. Like a lighthouse I didn't know I was sailing toward." },
  { title: "Random Memories", text: "The late-night calls. The inside jokes nobody else would get. The voice notes. The small, perfect moments I'd replay forever." },
  { title: "Why I Love You", text: "I love you because you're you — entirely, unapologetically. No performance, no filter. Just real, and that's everything." },
  { title: "What You Mean To Me", text: "You are home. Not a place, not a feeling — home. The kind that travels with you and never leaves." },
  { title: "Future Dreams", text: "I see us growing old and still choosing each other. Still laughing at nothing. Still making the ordinary feel extraordinary." }
];

export default function DiaryPage() {
  const [, setLocation] = useLocation();
  const [currentPage, setCurrentPage] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  const nextPage = () => {
    SoundManager.playClick();
    if (currentPage < PAGES.length - 1) {
      setCurrentPage(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      SoundManager.playClick();
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleFinish = () => {
    SoundManager.playPulse();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/private");
      setLocation("/private");
    }, 1500);
  };

  return (
    <AnimatedBackground showHearts={false}>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="min-h-[100dvh] flex flex-col items-center justify-center p-4 md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 1 }}
          >
            <div className="relative w-full max-w-2xl" style={{ perspective: "1000px" }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage}
                  className="w-full rounded-sm shadow-2xl overflow-hidden border border-[#e5d5b5] relative"
                  style={{
                    background: "#fdf6e3",
                    backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, #d0c5a9 27px, #d0c5a9 28px)",
                    transformOrigin: "left center",
                    minHeight: "420px"
                  }}
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -90, opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                >
                  <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/10 to-transparent" />
                  <div className="absolute left-10 top-0 bottom-0 w-px bg-[#ff9999]/40" />

                  <div className="h-full p-8 md:p-12 flex flex-col justify-between pl-14">
                    <div>
                      <h2 className="font-serif text-2xl md:text-4xl text-[#3a2f28] mb-6 text-center border-b border-[#3a2f28]/20 pb-4">
                        {PAGES[currentPage].title}
                      </h2>

                      <div className="font-script text-2xl md:text-3xl leading-relaxed text-[#4a3b32] space-y-4">
                        {PAGES[currentPage].text.split('. ').map((sentence, i) => (
                          <motion.p
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + (i * 0.4) }}
                          >
                            {sentence}{i < PAGES[currentPage].text.split('. ').length - 1 ? '.' : ''}
                          </motion.p>
                        ))}
                      </div>
                    </div>

                    <div className="font-serif text-sm text-[#3a2f28]/50 text-center mt-8 pb-4">
                      — {currentPage + 1} / {PAGES.length} —
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex gap-4 mt-8">
              <Button
                variant="outline"
                onClick={prevPage}
                disabled={currentPage === 0}
                className="font-serif bg-transparent border-primary text-primary hover:bg-primary/20"
              >
                ‹ Previous
              </Button>
              <Button
                onClick={nextPage}
                className="font-serif bg-primary text-black"
              >
                {currentPage === PAGES.length - 1 ? "Close Diary 🔒" : "Next Page ›"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
