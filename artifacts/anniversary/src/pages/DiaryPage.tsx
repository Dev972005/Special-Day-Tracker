import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";

/* ─── Diary entries ─── */
const DIARY_PAGES = [
  {
    chapter: "First meet ❤️",
    numeral: "I",
    icon: "🌸",
    text: "The day I first saw you, I knew something had changed. You were smiling at nothing, and I wanted to know every single reason why. There was a quiet magic about you — something unhurried and honest that made the rest of the room disappear.",
    accent: "#f9a8c9",
  },
  {
    chapter: "Your Smile 🌸",
    numeral: "II",
    icon: "☀️",
    text: "Your smile is the kind that stays with you long after you've left the room. Warm. Unhurried. Like sunlight through curtains on a lazy morning. I've tried to describe it and always fall short — some things are felt, not written.",
    accent: "#fbbf7a",
  },
  {
    chapter: "First Fight 😅",
    numeral: "III",
    icon: "🕊️",
    text: "We argued about something so silly I can't even remember what it was now. But I remember making up. I remember realising that even our friction was worth it — that we were worth the effort of coming back to each other.",
    accent: "#a5b4fc",
  },
  {
    chapter: "Growing Together 🌱",
    numeral: "IV",
    icon: "🪴",
    text: "We have grown so much — not just as a couple but as people. You challenge me to be better without ever making me feel less. Quietly, steadily, you have made me someone I'm proud to be.",
    accent: "#6ee7b7",
  },
  {
    chapter: "Hard Times 🌧️",
    numeral: "V",
    icon: "🌧️",
    text: "There were days the distance felt impossible. Days I didn't have words. But you stayed. You always stayed. And sometimes that silence between us was its own kind of love — the deepest kind.",
    accent: "#93c5fd",
  },
  {
    chapter: "Your Support 💙",
    numeral: "VI",
    icon: "🤝",
    text: "You have held me up more times than you know. Quietly. Steadily. Like a lighthouse I didn't realise I was sailing toward. You never made it feel like a burden — you made it feel like home.",
    accent: "#c4b5fd",
  },
  {
    chapter: "Our Memories ✨",
    numeral: "VII",
    icon: "💫",
    text: "The late-night calls. The inside jokes nobody else would get. The voice notes. The tiny, perfect moments I replay on hard days. We have built a world between us — small and bright and entirely ours.",
    accent: "#fde68a",
  },
  {
    chapter: "Why I Love You 💕",
    numeral: "VIII",
    icon: "💕",
    text: "I love you because you're entirely, unapologetically you. No performance, no filter. Just real — and real is everything. I love the way you exist in this world, and I love that you let me exist beside you.",
    accent: "#fca5a5",
  },
  {
    chapter: "What You Mean 🌟",
    numeral: "IX",
    icon: "🌟",
    text: "You are home. Not a place, not a feeling — home. The kind that travels with you and never leaves. No matter how far I go or how lost I get, you are the direction I always find my way back to.",
    accent: "#fcd34d",
  },
  {
    chapter: "Our Future 🌈",
    numeral: "X",
    icon: "🌈",
    text: "I see us growing old and still choosing each other. Still laughing at nothing. Still making the ordinary feel extraordinary. The best of what's ahead — I want to live it with you, all of it, every quiet and brilliant day.",
    accent: "#86efac",
  },
];

/* ─── Page flip variants ─── */
const makeVariants = (dir: number) => ({
  enter: {
    rotateY: dir > 0 ? 60 : -60,
    opacity: 0,
    scale: 0.97,
    transformOrigin: dir > 0 ? "left center" : "right center",
  },
  center: {
    rotateY: 0,
    opacity: 1,
    scale: 1,
    transformOrigin: "center center",
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    rotateY: dir > 0 ? -60 : 60,
    opacity: 0,
    scale: 0.97,
    transformOrigin: dir > 0 ? "right center" : "left center",
    transition: { duration: 0.45, ease: [0.55, 0, 0.78, 0] },
  },
});

/* ─── Ruled-line page background ─── */
function PageLines({ accent }: { accent: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-none" aria-hidden>
      {/* Ruled lines */}
      {Array.from({ length: 22 }).map((_, i) => (
        <div
          key={i}
          className="absolute left-0 right-0"
          style={{
            top: `${72 + i * 28}px`,
            height: "1px",
            background: "rgba(180,150,110,0.25)",
          }}
        />
      ))}
      {/* Left red margin line */}
      <div
        className="absolute top-0 bottom-0"
        style={{ left: "52px", width: "1.5px", background: "rgba(220,100,100,0.35)" }}
      />
      {/* Top decorative line */}
      <div
        className="absolute top-0 left-0 right-0"
        style={{ height: "3px", background: `linear-gradient(90deg, transparent, ${accent}60, transparent)` }}
      />
    </div>
  );
}

/* ─── Decorative corner flourish ─── */
function CornerFlourish({ accent }: { accent: string }) {
  return (
    <svg
      className="absolute bottom-4 right-4 opacity-20"
      width="48" height="48" viewBox="0 0 48 48" fill="none"
    >
      <path d="M44 4 Q44 44 4 44" stroke={accent} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M44 14 Q34 44 14 44" stroke={accent} strokeWidth="1" fill="none" strokeLinecap="round" />
      <circle cx="44" cy="4" r="2" fill={accent} />
      <circle cx="4" cy="44" r="2" fill={accent} />
    </svg>
  );
}

export default function DiaryPage() {
  const [, setLocation] = useLocation();
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const entry = DIARY_PAGES[pageIndex];
  const total = DIARY_PAGES.length;
  const isLast = pageIndex === total - 1;

  const go = (delta: number) => {
    const next = pageIndex + delta;
    if (next < 0 || next > total - 1) return;
    SoundManager.playClick();
    setDirection(delta);
    setPageIndex(next);
  };

  const handleFinish = () => {
    SoundManager.playPulse();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/private");
      setLocation("/private");
    }, 1200);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const variants = makeVariants(direction);

  return (
    <AnimatedBackground showHearts={false}>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            ref={containerRef}
            className="min-h-[100dvh] flex flex-col items-center justify-center p-4 py-8 gap-6"
            style={{ perspective: "2400px" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8 }}
          >
            {/* ── Top label ── */}
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="font-serif text-xs tracking-[0.25em] uppercase text-white/30">Our Story</p>
              <h1 className="font-serif text-lg text-primary/70 mt-1">Secret Diary</h1>
            </motion.div>

            {/* ── Book wrapper ── */}
            <div className="relative w-full max-w-3xl">
              {/* Book shadow */}
              <div
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[90%] h-8 rounded-full blur-xl"
                style={{ background: "rgba(0,0,0,0.5)" }}
              />

              {/* Book outer — desktop two-page spread */}
              <div
                className="relative rounded-sm overflow-hidden shadow-2xl"
                style={{
                  background: "#1a0d08",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.04)",
                }}
              >
                {/* Desktop spread layout */}
                <div className="hidden md:flex">
                  {/* Left page — static decorative side */}
                  <div
                    className="relative flex-1 min-h-[520px] flex flex-col items-center justify-center p-10 overflow-hidden"
                    style={{ background: "#fdf3dc" }}
                  >
                    <PageLines accent={entry.accent} />
                    <div className="relative z-10 flex flex-col items-center gap-6 text-center pl-14">
                      <motion.div
                        key={`icon-${pageIndex}`}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="text-6xl drop-shadow-sm"
                      >
                        {entry.icon}
                      </motion.div>
                      <motion.div
                        key={`chap-${pageIndex}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                      >
                        <p
                          className="font-serif text-xs tracking-[0.3em] uppercase mb-2"
                          style={{ color: entry.accent, filter: "brightness(0.7)" }}
                        >
                          Chapter {entry.numeral}
                        </p>
                        <h2
                          className="font-serif text-2xl leading-snug"
                          style={{ color: "#3d2b1f" }}
                        >
                          {entry.chapter}
                        </h2>
                      </motion.div>
                      {/* Decorative date-stamp */}
                      <div
                        className="mt-4 px-4 py-1.5 rounded-full text-xs font-serif border"
                        style={{
                          color: "#9a7a60",
                          borderColor: `${entry.accent}60`,
                          background: `${entry.accent}18`,
                        }}
                      >
                        Page {pageIndex + 1} of {total}
                      </div>
                    </div>
                    <CornerFlourish accent={entry.accent} />
                  </div>

                  {/* Center spine */}
                  <div
                    className="w-3 flex-shrink-0 relative"
                    style={{
                      background: "linear-gradient(to right, #0d0604, #3a1f10, #0d0604)",
                    }}
                  >
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.04), transparent 30%, transparent 70%, rgba(255,255,255,0.04))" }} />
                  </div>

                  {/* Right page — animated content */}
                  <div className="flex-1 relative overflow-hidden" style={{ minHeight: "520px" }}>
                    <AnimatePresence mode="wait" custom={direction}>
                      <motion.div
                        key={pageIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="absolute inset-0 p-10 flex flex-col justify-between"
                        style={{
                          background: "#fef9ed",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        <PageLines accent={entry.accent} />
                        <div className="relative z-10 flex flex-col gap-5 pl-6">
                          {/* Ink underline heading */}
                          <div className="pb-3 border-b" style={{ borderColor: `${entry.accent}50` }}>
                            <h3 className="font-serif text-xl" style={{ color: "#3d2b1f" }}>
                              {entry.chapter}
                            </h3>
                          </div>

                          {/* Body text */}
                          <div className="flex flex-col gap-3">
                            {entry.text.split('. ').filter(Boolean).map((s, i) => (
                              <motion.p
                                key={i}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.18 }}
                                className="font-script text-xl leading-relaxed"
                                style={{ color: "#4a3728" }}
                              >
                                {s.trim()}{i < entry.text.split('. ').filter(Boolean).length - 1 ? '.' : ''}
                              </motion.p>
                            ))}
                          </div>
                        </div>

                        {/* Bottom signature */}
                        <div className="relative z-10 flex items-center justify-between pl-6 mt-4">
                          <span className="font-script text-base" style={{ color: `${entry.accent}b0` }}>
                            with love, always ❤️
                          </span>
                          <span className="font-mono text-xs" style={{ color: "#9a8070" }}>
                            {pageIndex + 1} / {total}
                          </span>
                        </div>
                        <CornerFlourish accent={entry.accent} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Mobile single-page layout */}
                <div className="md:hidden relative overflow-hidden" style={{ minHeight: "500px" }}>
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={pageIndex}
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="absolute inset-0 flex flex-col"
                      style={{ background: "#fdf3dc", transformStyle: "preserve-3d" }}
                    >
                      <PageLines accent={entry.accent} />
                      {/* Spine shadow */}
                      <div className="absolute left-0 top-0 bottom-0 w-6 pointer-events-none" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.15), transparent)" }} />

                      <div className="relative z-10 flex flex-col gap-4 p-6 pl-10 flex-1">
                        {/* Chapter badge */}
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{entry.icon}</span>
                          <div>
                            <p className="font-serif text-xs tracking-widest uppercase" style={{ color: entry.accent, filter: "brightness(0.7)" }}>
                              Chapter {entry.numeral}
                            </p>
                            <h2 className="font-serif text-lg" style={{ color: "#3d2b1f" }}>
                              {entry.chapter}
                            </h2>
                          </div>
                        </div>

                        <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${entry.accent}60, transparent)` }} />

                        {/* Body */}
                        <div className="flex flex-col gap-3 flex-1">
                          {entry.text.split('. ').filter(Boolean).map((s, i) => (
                            <motion.p
                              key={i}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 + i * 0.15 }}
                              className="font-script text-xl leading-relaxed"
                              style={{ color: "#4a3728" }}
                            >
                              {s.trim()}{i < entry.text.split('. ').filter(Boolean).length - 1 ? '.' : ''}
                            </motion.p>
                          ))}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="relative z-10 flex items-center justify-between px-6 pb-5 pl-10">
                        <span className="font-script text-sm" style={{ color: `${entry.accent}a0` }}>with love ❤️</span>
                        <span className="font-mono text-xs" style={{ color: "#9a8070" }}>{pageIndex + 1} / {total}</span>
                      </div>
                      <CornerFlourish accent={entry.accent} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* ── Navigation ── */}
            <motion.div
              className="flex items-center gap-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {/* Prev */}
              <motion.button
                onClick={() => go(-1)}
                disabled={pageIndex === 0}
                whileHover={{ scale: pageIndex > 0 ? 1.08 : 1 }}
                whileTap={{ scale: 0.94 }}
                className="flex items-center gap-2 px-5 py-3 rounded-full font-serif text-sm border transition-all disabled:opacity-20"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  borderColor: "rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                ‹ Prev
              </motion.button>

              {/* Dot indicators */}
              <div className="flex gap-1.5">
                {DIARY_PAGES.map((_, i) => (
                  <motion.button
                    key={i}
                    onClick={() => { setDirection(i > pageIndex ? 1 : -1); setPageIndex(i); SoundManager.playClick(); }}
                    animate={{ scale: i === pageIndex ? 1.4 : 1, opacity: i === pageIndex ? 1 : 0.3 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-full transition-colors"
                    style={{
                      width: i === pageIndex ? 8 : 5,
                      height: i === pageIndex ? 8 : 5,
                      background: i === pageIndex ? entry.accent : "rgba(255,255,255,0.4)",
                    }}
                  />
                ))}
              </div>

              {/* Next / Close */}
              {isLast ? (
                <motion.button
                  onClick={handleFinish}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-2 px-6 py-3 rounded-full font-serif text-sm text-black font-semibold transition-all"
                  style={{
                    background: `linear-gradient(135deg, ${entry.accent}, #ff6eb4)`,
                    boxShadow: `0 0 20px ${entry.accent}60`,
                  }}
                >
                  Close Diary 🔒
                </motion.button>
              ) : (
                <motion.button
                  onClick={() => go(1)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-2 px-5 py-3 rounded-full font-serif text-sm border transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    borderColor: "rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  Next ›
                </motion.button>
              )}
            </motion.div>

            {/* ── Fullscreen toggle ── */}
            <motion.button
              onClick={toggleFullscreen}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-white/20 hover:text-white/50 font-serif text-xs transition-colors flex items-center gap-1.5"
            >
              {isFullscreen ? "⊠ Exit Immersive" : "⊞ Immersive Mode"}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
