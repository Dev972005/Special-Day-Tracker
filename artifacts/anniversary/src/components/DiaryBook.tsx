import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Types ─── */
export interface DiaryEntry {
  chapter: string;
  chapterNum: string;
  content: string;
  icon: string;
  date?: string;
  note?: string;
  accent: string;
}

interface DiaryBookProps {
  entries: DiaryEntry[];
  onComplete?: () => void;
  completeLabel?: string;
}

/* ─── Ruled lines overlay ─── */
function RuledLines() {
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <div
          key={i}
          className="absolute left-0 right-0"
          style={{ top: `${64 + i * 29}px`, height: "1px", background: "rgba(160,130,90,0.18)" }}
        />
      ))}
    </div>
  );
}

/* ─── Page fold shadow on inner edge ─── */
function FoldShadow({ side }: { side: "left" | "right" }) {
  return (
    <div
      className="absolute top-0 bottom-0 pointer-events-none z-10"
      style={{
        [side === "left" ? "right" : "left"]: 0,
        width: "28px",
        background:
          side === "left"
            ? "linear-gradient(to left, rgba(0,0,0,0.12), transparent)"
            : "linear-gradient(to right, rgba(0,0,0,0.12), transparent)",
      }}
    />
  );
}

/* ─── Left page (decorative, cross-fades) ─── */
function LeftPage({ entry, delay }: { entry: DiaryEntry; delay: number }) {
  return (
    <motion.div
      key={entry.chapterNum}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, delay }}
      className="relative flex-1 flex flex-col items-center justify-center gap-6 overflow-hidden select-none"
      style={{ background: "#fdf4e3", minHeight: "100%" }}
    >
      <RuledLines />
      {/* Red margin line on right edge of left page */}
      <div className="absolute right-0 top-0 bottom-0 w-px" style={{ background: "rgba(200,80,80,0.25)" }} />
      <FoldShadow side="left" />

      <div className="relative z-10 flex flex-col items-center gap-5 px-8 text-center">
        {/* Chapter icon */}
        <motion.span
          key={`icon-${entry.chapterNum}`}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: delay + 0.1, type: "spring", stiffness: 180 }}
          className="text-7xl drop-shadow-sm"
        >
          {entry.icon}
        </motion.span>

        {/* Chapter name */}
        <div>
          <p
            className="font-serif text-[10px] tracking-[0.32em] uppercase mb-1.5"
            style={{ color: entry.accent, filter: "brightness(0.65)" }}
          >
            Chapter {entry.chapterNum}
          </p>
          <h2 className="font-serif text-[1.35rem] leading-snug" style={{ color: "#3d2b1f" }}>
            {entry.chapter}
          </h2>
        </div>

        {/* Date badge */}
        {entry.date && (
          <span
            className="text-xs font-serif px-3 py-1 rounded-full border"
            style={{
              color: "#907060",
              borderColor: `${entry.accent}55`,
              background: `${entry.accent}14`,
            }}
          >
            {entry.date}
          </span>
        )}

        {/* Decorative rule */}
        <div
          className="w-16 h-px mt-1"
          style={{ background: `linear-gradient(90deg, transparent, ${entry.accent}80, transparent)` }}
        />

        {/* Note / sub-caption */}
        {entry.note && (
          <p className="font-script text-base leading-snug" style={{ color: "#9a7a60" }}>
            {entry.note}
          </p>
        )}
      </div>

      {/* Corner flourish */}
      <svg className="absolute bottom-4 left-4 opacity-15" width="40" height="40" viewBox="0 0 40 40" fill="none">
        <path d="M4 36 Q4 4 36 4" stroke={entry.accent} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="4" cy="36" r="2" fill={entry.accent} />
        <circle cx="36" cy="4" r="2" fill={entry.accent} />
      </svg>

      {/* Page accent bar on top */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, transparent, ${entry.accent}70, transparent)` }}
      />
    </motion.div>
  );
}

/* ─── Right page flip variants ─── */
function getRightVariants(dir: number) {
  return {
    enter: {
      rotateY: dir > 0 ? 75 : -75,
      transformOrigin: dir > 0 ? "left center" : "right center",
      opacity: 0,
      transition: { duration: 0 },
    },
    center: {
      rotateY: 0,
      opacity: 1,
      transformOrigin: "center center",
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
      rotateY: dir > 0 ? -75 : 75,
      transformOrigin: dir > 0 ? "left center" : "right center",
      opacity: 0,
      transition: { duration: 0.4, ease: [0.55, 0.06, 0.68, 0.19] },
    },
  };
}

/* ─── Right page (animated content) ─── */
function RightPage({ entry, direction, pageIndex, total }: {
  entry: DiaryEntry;
  direction: number;
  pageIndex: number;
  total: number;
}) {
  const variants = getRightVariants(direction);
  const sentences = entry.content.split(/(?<=\.)\s+/).filter(Boolean);

  return (
    <div className="flex-1 relative" style={{ minHeight: "100%" }}>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={pageIndex}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 flex flex-col overflow-hidden"
          style={{
            background: "#fef9ed",
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
          }}
        >
          <RuledLines />
          {/* Left margin red line */}
          <div className="absolute left-12 top-0 bottom-0 w-px" style={{ background: "rgba(200,80,80,0.3)" }} />
          <FoldShadow side="right" />

          {/* Content area */}
          <div className="relative z-10 flex flex-col gap-4 px-7 pl-16 pt-8 pb-6 flex-1">
            {/* Chapter heading underlined */}
            <div className="pb-3" style={{ borderBottom: `1.5px solid ${entry.accent}50` }}>
              <h3 className="font-serif text-xl leading-tight" style={{ color: "#3d2b1f" }}>
                {entry.chapter}
              </h3>
            </div>

            {/* Handwritten body */}
            <div className="flex flex-col gap-[10px] flex-1">
              {sentences.map((sentence, i) => (
                <motion.p
                  key={`${pageIndex}-${i}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.15, duration: 0.4 }}
                  className="font-script leading-relaxed"
                  style={{ fontSize: "1.15rem", color: "#4a3728", lineHeight: "1.85" }}
                >
                  {sentence}
                </motion.p>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div
            className="relative z-10 flex items-center justify-between px-7 pl-16 pb-5"
            style={{ borderTop: `1px solid ${entry.accent}20` }}
          >
            <span className="font-script text-sm" style={{ color: `${entry.accent}90` }}>
              with love, always ❤️
            </span>
            <span className="font-mono text-xs" style={{ color: "#9a8070" }}>
              {pageIndex + 1} / {total}
            </span>
          </div>

          {/* Flip shadow overlay — simulates curl during animation */}
          <motion.div
            className="absolute inset-0 pointer-events-none z-20"
            style={{
              background: "linear-gradient(90deg, rgba(0,0,0,0.08), transparent 30%)",
            }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── Mobile single-page view ─── */
function MobilePage({ entry, direction, pageIndex, total }: {
  entry: DiaryEntry;
  direction: number;
  pageIndex: number;
  total: number;
}) {
  const variants = getRightVariants(direction);
  const sentences = entry.content.split(/(?<=\.)\s+/).filter(Boolean);

  return (
    <div className="relative w-full overflow-hidden" style={{ minHeight: "480px" }}>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={pageIndex}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 flex flex-col"
          style={{
            background: "#fdf4e3",
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
          }}
        >
          <RuledLines />
          <div className="absolute left-0 top-0 bottom-0 w-8" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.12), transparent)" }} />
          <div className="absolute left-11 top-0 bottom-0 w-px" style={{ background: "rgba(200,80,80,0.3)" }} />

          <div className="relative z-10 flex flex-col gap-4 px-5 pl-14 pt-6 pb-4 flex-1">
            {/* Chapter header */}
            <div className="flex items-center gap-3">
              <span className="text-3xl">{entry.icon}</span>
              <div>
                <p className="font-serif text-[10px] tracking-widest uppercase" style={{ color: entry.accent, filter: "brightness(0.65)" }}>
                  Chapter {entry.chapterNum}
                </p>
                <h2 className="font-serif text-[1.05rem]" style={{ color: "#3d2b1f" }}>
                  {entry.chapter}
                </h2>
              </div>
            </div>

            <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${entry.accent}60, transparent)` }} />

            <div className="flex flex-col gap-3 flex-1">
              {sentences.map((sentence, i) => (
                <motion.p
                  key={`m-${pageIndex}-${i}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.12 }}
                  className="font-script leading-relaxed"
                  style={{ fontSize: "1.1rem", color: "#4a3728", lineHeight: "1.8" }}
                >
                  {sentence}
                </motion.p>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between px-5 pl-14 pb-5">
            <span className="font-script text-sm" style={{ color: `${entry.accent}90` }}>with love ❤️</span>
            <span className="font-mono text-xs" style={{ color: "#9a8070" }}>{pageIndex + 1} / {total}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── Dot page indicator ─── */
function PageDots({ total, current, accent, onClick }: {
  total: number;
  current: number;
  accent: string;
  onClick: (i: number) => void;
}) {
  return (
    <div className="flex gap-2 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <motion.button
          key={i}
          onClick={() => onClick(i)}
          animate={{
            scale: i === current ? 1.5 : 1,
            opacity: i === current ? 1 : 0.3,
          }}
          transition={{ duration: 0.2 }}
          style={{
            width: i === current ? 8 : 5,
            height: i === current ? 8 : 5,
            borderRadius: "50%",
            background: i === current ? accent : "rgba(255,255,255,0.5)",
            border: "none",
            padding: 0,
            cursor: "pointer",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Main DiaryBook component ─── */
export default function DiaryBook({ entries, onComplete, completeLabel = "Close Diary 🔒" }: DiaryBookProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const bookRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const entry = entries[pageIndex];
  const isFirst = pageIndex === 0;
  const isLast = pageIndex === entries.length - 1;

  const go = (delta: number) => {
    const next = pageIndex + delta;
    if (next < 0 || next >= entries.length) return;
    setDirection(delta);
    setPageIndex(next);
  };

  const jumpTo = (i: number) => {
    if (i === pageIndex) return;
    setDirection(i > pageIndex ? 1 : -1);
    setPageIndex(i);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      bookRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div ref={bookRef} className="flex flex-col items-center gap-5 w-full">
      {/* ── Book block ── */}
      <div
        className="relative w-full max-w-3xl"
        style={{ perspective: "2200px" }}
      >
        {/* Ambient book shadow */}
        <div
          className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-4/5 h-8 rounded-full blur-2xl"
          style={{ background: "rgba(0,0,0,0.55)" }}
        />

        {/* Book casing */}
        <div
          className="relative rounded-sm overflow-hidden"
          style={{
            boxShadow: "0 24px 64px rgba(0,0,0,0.75), inset 0 0 0 1.5px rgba(255,255,255,0.05)",
            background: "#150a04",
          }}
        >
          {/* Desktop: two-page spread */}
          <div className="hidden md:flex" style={{ minHeight: "500px" }}>
            <AnimatePresence mode="wait">
              <LeftPage key={`left-${pageIndex}`} entry={entry} delay={0.1} />
            </AnimatePresence>

            {/* Spine */}
            <div
              className="w-4 flex-shrink-0 relative"
              style={{ background: "linear-gradient(to right, #0d0604, #3a1a08, #0d0604)" }}
            >
              {/* Spine lines */}
              {[30, 50, 70].map((p) => (
                <div
                  key={p}
                  className="absolute left-1 right-1 h-px"
                  style={{ top: `${p}%`, background: "rgba(255,255,255,0.05)" }}
                />
              ))}
            </div>

            <RightPage
              entry={entry}
              direction={direction}
              pageIndex={pageIndex}
              total={entries.length}
            />
          </div>

          {/* Mobile: single page */}
          <div className="md:hidden">
            <MobilePage
              entry={entry}
              direction={direction}
              pageIndex={pageIndex}
              total={entries.length}
            />
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center gap-4 mt-1">
        {/* Prev button */}
        <motion.button
          onClick={() => go(-1)}
          disabled={isFirst}
          whileHover={{ scale: isFirst ? 1 : 1.06 }}
          whileTap={{ scale: 0.93 }}
          className="px-5 py-2.5 rounded-full font-serif text-sm border transition-all disabled:opacity-20 disabled:cursor-not-allowed"
          style={{
            background: "rgba(255,255,255,0.04)",
            borderColor: "rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.65)",
          }}
        >
          ‹ Prev
        </motion.button>

        {/* Dots */}
        <PageDots
          total={entries.length}
          current={pageIndex}
          accent={entry.accent}
          onClick={jumpTo}
        />

        {/* Next / complete button */}
        {isLast ? (
          <motion.button
            onClick={onComplete}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            className="px-6 py-2.5 rounded-full font-serif text-sm font-semibold text-black transition-all"
            style={{
              background: `linear-gradient(135deg, ${entry.accent}, #ff6eb4)`,
              boxShadow: `0 0 20px ${entry.accent}55`,
            }}
          >
            {completeLabel}
          </motion.button>
        ) : (
          <motion.button
            onClick={() => go(1)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            className="px-5 py-2.5 rounded-full font-serif text-sm border transition-all"
            style={{
              background: "rgba(255,255,255,0.04)",
              borderColor: "rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)",
            }}
          >
            Next ›
          </motion.button>
        )}
      </div>

      {/* Fullscreen toggle */}
      <motion.button
        onClick={toggleFullscreen}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-white/20 hover:text-white/45 font-serif text-xs tracking-wide transition-colors"
      >
        {isFullscreen ? "⊠ Exit Immersive" : "⊞ Immersive Mode"}
      </motion.button>
    </div>
  );
}
