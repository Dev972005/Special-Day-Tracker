import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Public types ─── */
export interface DiarySpread {
  date: string;
  leftText: string;
  rightParagraphs: string[];
  photoGradient: string;
}

interface DiaryBookProps {
  spreads: DiarySpread[];
  onComplete?: () => void;
  completeLabel?: string;
}

/* ─── Constants ─── */
const HAND = "'Patrick Hand', 'Caveat', cursive";
const INK  = "#2c2018";
const PAPER_L = "#f5f0e6";
const PAPER_R = "#f8f4eb";
const LINE_COLOR = "rgba(150,130,100,0.22)";
const LINE_H = 28; // px between ruled lines

/* ─── Ruled-paper background (CSS) ─── */
const ruledBg = (base: string) => ({
  background: base,
  backgroundImage: `repeating-linear-gradient(transparent, transparent ${LINE_H - 1}px, ${LINE_COLOR} ${LINE_H - 1}px, ${LINE_COLOR} ${LINE_H}px)`,
  backgroundPosition: "0 52px",
});

/* ─── Washi tape strip ─── */
function Tape({ style }: { style: React.CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        width: 44,
        height: 14,
        background: "rgba(205,188,148,0.62)",
        borderLeft: "1px solid rgba(180,160,110,0.3)",
        borderRight: "1px solid rgba(180,160,110,0.3)",
        backdropFilter: "blur(1px)",
        ...style,
      }}
    />
  );
}

/* ─── Photo placeholder (gradient polaroid) ─── */
function Photo({ gradient, floatSide = "left" }: { gradient: string; floatSide?: "left" | "right" }) {
  return (
    <div
      style={{
        float: floatSide,
        marginRight: floatSide === "left" ? 12 : 0,
        marginLeft: floatSide === "right" ? 12 : 0,
        marginBottom: 10,
        position: "relative",
        width: 122,
        flexShrink: 0,
      }}
    >
      {/* Tape top-left */}
      <Tape style={{ top: -8, left: 8, transform: "rotate(-8deg)" }} />
      {/* Tape top-right */}
      <Tape style={{ top: -8, right: 6, transform: "rotate(6deg)" }} />

      {/* Polaroid frame */}
      <div
        style={{
          background: "#fff",
          padding: "4px 4px 14px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
          marginTop: 6,
        }}
      >
        <div
          style={{
            width: 114,
            height: 108,
            background: gradient,
          }}
        />
      </div>
    </div>
  );
}

/* ─── Left page ─── */
function LeftPage({
  spread,
  visible,
}: {
  spread: DiarySpread;
  visible: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={spread.date}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative flex-1 overflow-hidden"
          style={{
            ...ruledBg(PAPER_L),
            minHeight: "100%",
            fontFamily: HAND,
            color: INK,
          }}
        >
          {/* Binding shadow */}
          <div
            style={{
              position: "absolute", left: 0, top: 0, bottom: 0, width: 18,
              background: "linear-gradient(to right, rgba(0,0,0,0.13), transparent)",
              zIndex: 2, pointerEvents: "none",
            }}
          />
          {/* Margin line */}
          <div style={{
            position: "absolute", left: 36, top: 0, bottom: 0, width: 1,
            background: "rgba(200,80,80,0.28)", zIndex: 2, pointerEvents: "none",
          }} />

          {/* Margin hearts */}
          {[128, 156, 184, 212].map((top) => (
            <span
              key={top}
              style={{
                position: "absolute", left: 13, top, fontSize: 10,
                color: "rgba(180,60,80,0.45)", zIndex: 3, pointerEvents: "none",
              }}
            >
              ♡
            </span>
          ))}

          {/* Content area */}
          <div style={{ padding: "20px 18px 20px 46px", fontSize: "0.93rem", lineHeight: `${LINE_H}px` }}>
            {/* Date floated right so it sits beside the photo */}
            <div
              style={{
                float: "right",
                fontSize: "0.88rem",
                color: INK,
                marginBottom: 4,
                marginLeft: 6,
              }}
            >
              {spread.date}&nbsp;♡
            </div>

            {/* Photo */}
            <Photo gradient={spread.photoGradient} />

            {/* Text wraps around photo naturally */}
            <p style={{ margin: 0, textAlign: "justify" }}>{spread.leftText}</p>

            {/* Clear float */}
            <div style={{ clear: "both" }} />
          </div>

          {/* Bottom heart */}
          <div
            style={{
              position: "absolute", bottom: 14, left: 0, right: 0,
              textAlign: "center", fontSize: 13, color: "rgba(180,60,80,0.5)",
            }}
          >
            ♡
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Right page (animated flip) ─── */
function RightPage({
  spread,
  index,
  direction,
  total,
}: {
  spread: DiarySpread;
  index: number;
  direction: number;
  total: number;
}) {
  const variants = {
    enter: {
      rotateY: direction > 0 ? 72 : -72,
      opacity: 0,
      transformOrigin: direction > 0 ? "left center" : "right center",
    },
    center: {
      rotateY: 0,
      opacity: 1,
      transformOrigin: "center center",
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
      rotateY: direction > 0 ? -72 : 72,
      opacity: 0,
      transformOrigin: direction > 0 ? "left center" : "right center",
      transition: { duration: 0.38, ease: [0.55, 0.06, 0.68, 0.19] },
    },
  };

  return (
    <div className="flex-1 relative" style={{ minHeight: "100%" }}>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
          style={{
            ...ruledBg(PAPER_R),
            fontFamily: HAND,
            color: INK,
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
          }}
        >
          {/* Fold shadow on left edge */}
          <div
            style={{
              position: "absolute", left: 0, top: 0, bottom: 0, width: 22,
              background: "linear-gradient(to right, rgba(0,0,0,0.09), transparent)",
              zIndex: 2, pointerEvents: "none",
            }}
          />
          {/* Binding shadow on right edge */}
          <div
            style={{
              position: "absolute", right: 0, top: 0, bottom: 0, width: 14,
              background: "linear-gradient(to left, rgba(0,0,0,0.08), transparent)",
              zIndex: 2, pointerEvents: "none",
            }}
          />

          {/* Content */}
          <div
            style={{
              padding: "20px 20px 36px 18px",
              fontSize: "0.93rem",
              lineHeight: `${LINE_H}px`,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 0,
            }}
          >
            {spread.rightParagraphs.map((para, i) => (
              <div key={i}>
                {i > 0 && <div style={{ height: LINE_H }} />}
                <motion.p
                  style={{ margin: 0, textAlign: "justify" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.18 + i * 0.12 }}
                >
                  {para}
                </motion.p>
              </div>
            ))}

            {/* Spacer */}
            <div style={{ flex: 1 }} />

            {/* Signature */}
            <div
              style={{
                textAlign: "center",
                fontSize: "1.1rem",
                color: "rgba(180,60,80,0.6)",
                paddingBottom: 6,
              }}
            >
              — ♡ —
            </div>
          </div>

          {/* Page number */}
          <div
            style={{
              position: "absolute", bottom: 8, right: 16,
              fontSize: "0.72rem", color: "rgba(120,100,80,0.5)",
              fontFamily: HAND,
            }}
          >
            {index + 1} / {total}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── Mobile single-page (left + right stacked) ─── */
function MobileSpread({ spread, index, direction, total }: {
  spread: DiarySpread;
  index: number;
  direction: number;
  total: number;
}) {
  const variants = {
    enter: {
      rotateY: direction > 0 ? 65 : -65,
      opacity: 0,
      transformOrigin: direction > 0 ? "left center" : "right center",
    },
    center: {
      rotateY: 0,
      opacity: 1,
      transformOrigin: "center center",
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
      rotateY: direction > 0 ? -65 : 65,
      opacity: 0,
      transformOrigin: direction > 0 ? "left center" : "right center",
      transition: { duration: 0.35, ease: [0.55, 0.06, 0.68, 0.19] },
    },
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={index}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        style={{
          ...ruledBg(PAPER_L),
          fontFamily: HAND,
          color: INK,
          padding: "20px 16px 32px 44px",
          fontSize: "0.9rem",
          lineHeight: `${LINE_H}px`,
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          position: "relative",
        }}
      >
        {/* Binding */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: "linear-gradient(to right, rgba(0,0,0,0.12), transparent)" }} />
        <div style={{ position: "absolute", left: 32, top: 0, bottom: 0, width: 1, background: "rgba(200,80,80,0.28)" }} />

        {/* Margin hearts */}
        {[120, 148, 176].map((top) => (
          <span key={top} style={{ position: "absolute", left: 11, top, fontSize: 9, color: "rgba(180,60,80,0.4)" }}>♡</span>
        ))}

        {/* Date */}
        <div style={{ float: "right", fontSize: "0.85rem", marginBottom: 4, marginLeft: 4 }}>
          {spread.date} ♡
        </div>

        {/* Photo */}
        <Photo gradient={spread.photoGradient} />

        {/* Left text */}
        <p style={{ margin: 0, textAlign: "justify" }}>{spread.leftText}</p>
        <div style={{ clear: "both" }} />

        {/* Divider */}
        <div style={{ height: LINE_H, borderBottom: `1px dashed rgba(150,130,100,0.2)`, marginBottom: LINE_H }} />

        {/* Right paragraphs */}
        {spread.rightParagraphs.map((para, i) => (
          <div key={i}>
            {i > 0 && <div style={{ height: LINE_H }} />}
            <p style={{ margin: 0, textAlign: "justify" }}>{para}</p>
          </div>
        ))}

        <div style={{ textAlign: "center", fontSize: "1.05rem", color: "rgba(180,60,80,0.55)", marginTop: LINE_H }}>— ♡ —</div>

        <div style={{ position: "absolute", bottom: 8, right: 14, fontSize: "0.7rem", color: "rgba(120,100,80,0.45)" }}>
          {index + 1} / {total}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Dot indicators ─── */
function Dots({ total, current, onJump }: { total: number; current: number; onJump: (i: number) => void }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.button
          key={i}
          onClick={() => onJump(i)}
          animate={{ scale: i === current ? 1.5 : 1, opacity: i === current ? 1 : 0.35 }}
          transition={{ duration: 0.18 }}
          style={{
            width: i === current ? 8 : 5,
            height: i === current ? 8 : 5,
            borderRadius: "50%",
            background: i === current ? "rgba(220,120,140,0.9)" : "rgba(255,255,255,0.45)",
            border: "none",
            padding: 0,
            cursor: "pointer",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Main exported component ─── */
export default function DiaryBook({ spreads, onComplete, completeLabel = "Close Diary 🔒" }: DiaryBookProps) {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);

  const go = (delta: number) => {
    const next = idx + delta;
    if (next < 0 || next >= spreads.length) return;
    setDir(delta);
    setIdx(next);
  };

  const jump = (i: number) => {
    if (i === idx) return;
    setDir(i > idx ? 1 : -1);
    setIdx(i);
  };

  const spread = spreads[idx];
  const isFirst = idx === 0;
  const isLast = idx === spreads.length - 1;

  const btnBase: React.CSSProperties = {
    padding: "8px 20px",
    borderRadius: 999,
    fontFamily: HAND,
    fontSize: "0.92rem",
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.68)",
    cursor: "pointer",
    transition: "opacity 0.15s",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, width: "100%" }}>

      {/* ── Book block ── */}
      <div style={{ position: "relative", width: "100%", maxWidth: 720, perspective: 2000 }}>
        {/* Book drop-shadow */}
        <div style={{
          position: "absolute", bottom: -14, left: "10%", right: "10%", height: 24,
          background: "rgba(0,0,0,0.5)", borderRadius: "50%", filter: "blur(14px)",
        }} />

        {/* Book outer casing */}
        <div style={{
          position: "relative", overflow: "hidden",
          boxShadow: "0 22px 60px rgba(0,0,0,0.72), inset 0 0 0 1.5px rgba(255,255,255,0.04)",
          background: "#140906",
          borderRadius: 3,
        }}>
          {/* Desktop: two-page spread */}
          <div className="hidden md:flex" style={{ minHeight: 520 }}>
            <LeftPage spread={spread} visible={true} />

            {/* Spine */}
            <div style={{
              width: 16, flexShrink: 0,
              background: "linear-gradient(to right, #0d0503 0%, #2a1208 45%, #1a0906 55%, #0d0503 100%)",
              boxShadow: "inset 2px 0 4px rgba(0,0,0,0.4), inset -2px 0 4px rgba(0,0,0,0.4)",
            }} />

            <RightPage spread={spread} index={idx} direction={dir} total={spreads.length} />
          </div>

          {/* Mobile: single scroll page */}
          <div className="md:hidden" style={{ position: "relative", minHeight: 480 }}>
            <MobileSpread spread={spread} index={idx} direction={dir} total={spreads.length} />
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4 }}>
        <motion.button
          onClick={() => go(-1)}
          disabled={isFirst}
          whileHover={{ scale: isFirst ? 1 : 1.06 }}
          whileTap={{ scale: 0.93 }}
          style={{ ...btnBase, opacity: isFirst ? 0.2 : 1, cursor: isFirst ? "not-allowed" : "pointer" }}
        >
          ‹ Prev
        </motion.button>

        <Dots total={spreads.length} current={idx} onJump={jump} />

        {isLast ? (
          <motion.button
            onClick={onComplete}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              fontFamily: HAND,
              fontSize: "0.92rem",
              fontWeight: 600,
              background: "linear-gradient(135deg, #f9a8c9, #ff6eb4)",
              color: "#1a0810",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 0 18px rgba(249,168,201,0.45)",
            }}
          >
            {completeLabel}
          </motion.button>
        ) : (
          <motion.button
            onClick={() => go(1)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            style={btnBase}
          >
            Next ›
          </motion.button>
        )}
      </div>
    </div>
  );
}
