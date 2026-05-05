import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import DiaryBook, { DiaryEntry } from "@/components/DiaryBook";

const ENTRIES: DiaryEntry[] = [
  {
    chapterNum: "I",
    chapter: "First meet ❤️",
    icon: "🌸",
    date: "13 May 2018",
    note: "The beginning of everything",
    accent: "#f9a8c9",
    content:
      "The day I first saw you, I knew something had changed. You were smiling at nothing, and I wanted to know every single reason why. There was a quiet magic about you — something unhurried and honest that made the rest of the room disappear.",
  },
  {
    chapterNum: "II",
    chapter: "Your Smile 🌸",
    icon: "☀️",
    date: "Summer 2018",
    note: "Warm as the morning sun",
    accent: "#fbbf7a",
    content:
      "Your smile is the kind that stays with you long after you've left the room. Warm. Unhurried. Like sunlight through curtains on a lazy morning. I've tried to describe it and always fall short — some things are felt, not written.",
  },
  {
    chapterNum: "III",
    chapter: "First Fight 😅",
    icon: "🕊️",
    date: "Autumn 2018",
    note: "Even storms pass",
    accent: "#a5b4fc",
    content:
      "We argued about something so silly I can't even remember what it was now. But I remember making up. I remember realising that even our friction was worth it — that we were worth the effort of coming back to each other.",
  },
  {
    chapterNum: "IV",
    chapter: "Growing Together 🌱",
    icon: "🪴",
    date: "2019",
    note: "Side by side, quietly",
    accent: "#6ee7b7",
    content:
      "We have grown so much — not just as a couple but as people. You challenge me to be better without ever making me feel less. Quietly, steadily, you have made me someone I'm proud to be.",
  },
  {
    chapterNum: "V",
    chapter: "Hard Times 🌧️",
    icon: "🌧️",
    date: "2020",
    note: "You stayed. That was everything.",
    accent: "#93c5fd",
    content:
      "There were days the distance felt impossible. Days I didn't have words. But you stayed. You always stayed. And sometimes that silence between us was its own kind of love — the deepest kind.",
  },
  {
    chapterNum: "VI",
    chapter: "Your Support 💙",
    icon: "🤝",
    date: "2021",
    note: "My lighthouse",
    accent: "#c4b5fd",
    content:
      "You have held me up more times than you know. Quietly. Steadily. Like a lighthouse I didn't realise I was sailing toward. You never made it feel like a burden — you made it feel like home.",
  },
  {
    chapterNum: "VII",
    chapter: "Our Memories ✨",
    icon: "💫",
    date: "Every year",
    note: "Entirely ours",
    accent: "#fde68a",
    content:
      "The late-night calls. The inside jokes nobody else would get. The voice notes. The tiny, perfect moments I replay on hard days. We have built a world between us — small and bright and entirely ours.",
  },
  {
    chapterNum: "VIII",
    chapter: "Why I Love You 💕",
    icon: "💕",
    date: "Always",
    note: "No performance. Just real.",
    accent: "#fca5a5",
    content:
      "I love you because you're entirely, unapologetically you. No performance, no filter. Just real — and real is everything. I love the way you exist in this world, and I love that you let me exist beside you.",
  },
  {
    chapterNum: "IX",
    chapter: "What You Mean 🌟",
    icon: "🌟",
    date: "Every day",
    note: "The direction I always return to",
    accent: "#fcd34d",
    content:
      "You are home. Not a place, not a feeling — home. The kind that travels with you and never leaves. No matter how far I go or how lost I get, you are the direction I always find my way back to.",
  },
  {
    chapterNum: "X",
    chapter: "Our Future 🌈",
    icon: "🌈",
    date: "Forever",
    note: "Still choosing each other",
    accent: "#86efac",
    content:
      "I see us growing old and still choosing each other. Still laughing at nothing. Still making the ordinary feel extraordinary. The best of what's ahead — I want to live it with you, all of it, every quiet and brilliant day.",
  },
];

export default function DiaryPage() {
  const [, setLocation] = useLocation();
  const [isLeaving, setIsLeaving] = useState(false);

  const handleComplete = () => {
    SoundManager.playPulse();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/private");
      setLocation("/private");
    }, 1200);
  };

  return (
    <AnimatedBackground showHearts={false}>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-10 gap-4"
            style={{ perspective: "2400px" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
            transition={{ duration: 0.9 }}
          >
            {/* Page title */}
            <motion.div
              className="text-center mb-1"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="font-serif text-[10px] tracking-[0.3em] uppercase text-white/30">
                Our Story
              </p>
              <h1 className="font-serif text-xl text-primary/60 mt-0.5">Secret Diary</h1>
            </motion.div>

            <DiaryBook
              entries={ENTRIES}
              onComplete={handleComplete}
              completeLabel="Close Diary 🔒"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
