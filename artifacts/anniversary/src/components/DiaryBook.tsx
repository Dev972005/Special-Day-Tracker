import { useState } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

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
const HAND     = "'Patrick Hand', 'Caveat', cursive";
const INK      = "#2c2018";
const PAPER_L  = "#f5f0e6";
const PAPER_R  = "#f8f4eb";
const HALF_MS  = 340;           // each half of the flip
const TOTAL_MS = HALF_MS * 2 + 30;

/* ───────────────────────── sub-components ───────────────────────── */

function Tape({ style }: { style: React.CSSProperties }) {
  return (
    <div style={{
      position: "absolute", width: 48, height: 14,
      background: "rgba(208,190,148,0.60)",
      borderLeft: "1px solid rgba(180,158,108,0.28)",
      borderRight: "1px solid rgba(180,158,108,0.28)",
      backdropFilter: "blur(1px)",
      ...style,
    }} />
  );
}

function Photo({ gradient }: { gradient: string }) {
  return (
    <div style={{
      float: "left", marginRight: 14, marginTop: 18, marginBottom: 12,
      position: "relative", width: 148, flexShrink: 0,
    }}>
      <Tape style={{ top: -9, left: 10, transform: "rotate(-8deg)" }} />
      <Tape style={{ top: -9, right: 8, transform: "rotate(6deg)" }} />
      <div style={{
        background: "#fff", padding: "5px 5px 18px",
        boxShadow: "0 3px 14px rgba(0,0,0,0.22)", marginTop: 8,
      }}>
        <div style={{ width: 138, height: 132, background: gradient }} />
      </div>
    </div>
  );
}

/* ─── Left page ─── */
function LeftPage({ spread }: { spread: DiarySpread }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={spread.date}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative flex-1 overflow-hidden"
        style={{ background: PAPER_L, minHeight: "100%", fontFamily: HAND, color: INK }}
      >
        {/* Binding shadow */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18,
          background: "linear-gradient(to right,rgba(0,0,0,0.13),transparent)", zIndex: 2, pointerEvents: "none" }} />
        {/* Red margin */}
        <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, width: 1,
          background: "rgba(200,80,80,0.28)", zIndex: 2, pointerEvents: "none" }} />
        {/* Margin hearts */}
        {[130, 160, 190, 220].map((t) => (
          <span key={t} style={{ position: "absolute", left: 13, top: t,
            fontSize: 10, color: "rgba(180,60,80,0.42)", zIndex: 3, pointerEvents: "none" }}>♡</span>
        ))}

        <div style={{ padding: "20px 18px 28px 46px", fontSize: "0.93rem", lineHeight: "1.72" }}>
          <div style={{ float: "right", fontSize: "0.88rem", color: INK, marginBottom: 4, marginLeft: 6 }}>
            {spread.date}&nbsp;♡
          </div>
          <Photo gradient={spread.photoGradient} />
          <p style={{ margin: 0, textAlign: "justify" }}>{spread.leftText}</p>
          <div style={{ clear: "both" }} />
        </div>

        <div style={{ position: "absolute", bottom: 14, left: 0, right: 0,
          textAlign: "center", fontSize: 13, color: "rgba(180,60,80,0.48)" }}>♡</div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Static right page content ─── */
function RightContent({ spread, pageNum, total }: { spread: DiarySpread; pageNum: number; total: number }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: PAPER_R,
      fontFamily: HAND, color: INK, display: "flex", flexDirection: "column" }}>
      {/* Fold shadow */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 22,
        background: "linear-gradient(to right,rgba(0,0,0,0.09),transparent)", zIndex: 2, pointerEvents: "none" }} />
      {/* Right edge */}
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 14,
        background: "linear-gradient(to left,rgba(0,0,0,0.07),transparent)", zIndex: 2, pointerEvents: "none" }} />

      <div style={{ padding: "22px 22px 36px 18px", fontSize: "0.93rem", lineHeight: "1.72",
        flex: 1, display: "flex", flexDirection: "column" }}>
        {spread.rightParagraphs.map((para, i) => (
          <div key={i}>
            {i > 0 && <div style={{ height: "1.35em" }} />}
            <p style={{ margin: 0, textAlign: "justify" }}>{para}</p>
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ textAlign: "center", fontSize: "1.08rem", color: "rgba(180,60,80,0.55)", paddingBottom: 4 }}>
          — ♡ —
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 9, right: 16,
        fontSize: "0.72rem", fontFamily: HAND, color: "rgba(120,100,80,0.48)" }}>
        {pageNum} / {total}
      </div>
    </div>
  );
}

/* ─── Right page with dual-face 3-D flip ─── */
interface RightPageProps {
  spreads: DiarySpread[];
  currentIdx: number;
  pendingIdx: number;
  isFlipping: boolean;
  flipDir: number;           // +1 forward, -1 backward
}

function RightPage({ spreads, currentIdx, pendingIdx, isFlipping, flipDir }: RightPageProps) {
  const origin = flipDir > 0 ? "left center" : "right center";
  const exitAngle  = flipDir > 0 ? -90 : 90;
  const enterStart = flipDir > 0 ?  90 : -90;

  return (
    <div className="flex-1 relative" style={{ minHeight: "100%" }}>

      {/* ── Idle: just show current page ── */}
      {!isFlipping && (
        <RightContent
          spread={spreads[currentIdx]}
          pageNum={currentIdx + 1}
          total={spreads.length}
        />
      )}

      {/* ── Flipping: two-face paper turn ── */}
      {isFlipping && (
        <>
          {/* Under-layer — destination page (always visible "under" the flip) */}
          <RightContent
            spread={spreads[pendingIdx]}
            pageNum={pendingIdx + 1}
            total={spreads.length}
          />

          {/* FRONT face: current page rotating away (0 → exitAngle) */}
          <motion.div
            style={{
              position: "absolute", inset: 0,
              transformOrigin: origin,
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
              zIndex: 10,
            }}
            initial={{ rotateY: 0 }}
            animate={{ rotateY: exitAngle }}
            transition={{ duration: HALF_MS / 1000, ease: [0.55, 0.05, 0.70, 0.20] }}
          >
            <RightContent spread={spreads[currentIdx]} pageNum={currentIdx + 1} total={spreads.length} />
            {/* Curl shadow builds as page lifts */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 0.35 }}
              transition={{ duration: HALF_MS / 1000 }}
              style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                background: flipDir > 0
                  ? "linear-gradient(to left, rgba(0,0,0,0.35) 0%, transparent 60%)"
                  : "linear-gradient(to right, rgba(0,0,0,0.35) 0%, transparent 60%)",
              }}
            />
          </motion.div>

          {/* BACK face: new page rotating into view (enterStart → 0) */}
          <motion.div
            style={{
              position: "absolute", inset: 0,
              transformOrigin: origin,
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
              zIndex: 10,
            }}
            initial={{ rotateY: enterStart }}
            animate={{ rotateY: 0 }}
            transition={{ duration: HALF_MS / 1000, ease: [0.22, 1.00, 0.36, 1.00], delay: HALF_MS / 1000 }}
          >
            <RightContent spread={spreads[pendingIdx]} pageNum={pendingIdx + 1} total={spreads.length} />
            {/* Shadow fades as page settles */}
            <motion.div
              initial={{ opacity: 0.28 }} animate={{ opacity: 0 }}
              transition={{ duration: HALF_MS / 1000, delay: HALF_MS / 1000 }}
              style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                background: flipDir > 0
                  ? "linear-gradient(to right, rgba(0,0,0,0.3) 0%, transparent 50%)"
                  : "linear-gradient(to left, rgba(0,0,0,0.3) 0%, transparent 50%)",
              }}
            />
          </motion.div>
        </>
      )}
    </div>
  );
}

/* ─── Mobile single-page view ─── */
function MobileSpread({ spreads, idx, flipDir }: { spreads: DiarySpread[]; idx: number; flipDir: number }) {
  const spread = spreads[idx];
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={idx}
        initial={{ rotateY: flipDir > 0 ? 60 : -60, opacity: 0, transformOrigin: flipDir > 0 ? "left center" : "right center" }}
        animate={{ rotateY: 0, opacity: 1, transformOrigin: "center center" }}
        exit={{ rotateY: flipDir > 0 ? -60 : 60, opacity: 0, transformOrigin: flipDir > 0 ? "left center" : "right center" }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        style={{ background: PAPER_L, fontFamily: HAND, color: INK,
          padding: "20px 16px 32px 44px", fontSize: "0.9rem", lineHeight: "1.72",
          transformStyle: "preserve-3d", backfaceVisibility: "hidden", position: "relative" }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16,
          background: "linear-gradient(to right,rgba(0,0,0,0.12),transparent)" }} />
        <div style={{ position: "absolute", left: 32, top: 0, bottom: 0, width: 1,
          background: "rgba(200,80,80,0.28)" }} />
        {[120, 150, 180].map((t) => (
          <span key={t} style={{ position: "absolute", left: 11, top: t, fontSize: 9, color: "rgba(180,60,80,0.4)" }}>♡</span>
        ))}

        <div style={{ float: "right", fontSize: "0.85rem", marginBottom: 4, marginLeft: 4 }}>{spread.date} ♡</div>
        <Photo gradient={spread.photoGradient} />
        <p style={{ margin: 0, textAlign: "justify" }}>{spread.leftText}</p>
        <div style={{ clear: "both", height: "1.3em", borderBottom: "1px dashed rgba(150,130,100,0.18)", marginBottom: "1.2em" }} />
        {spread.rightParagraphs.map((para, i) => (
          <div key={i}>{i > 0 && <div style={{ height: "1.3em" }} />}
            <p style={{ margin: 0, textAlign: "justify" }}>{para}</p></div>
        ))}
        <div style={{ textAlign: "center", fontSize: "1.05rem", color: "rgba(180,60,80,0.52)", marginTop: "1.3em" }}>— ♡ —</div>
        <div style={{ position: "absolute", bottom: 8, right: 14, fontSize: "0.7rem", color: "rgba(120,100,80,0.45)" }}>
          {idx + 1} / {spreads.length}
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
        <motion.button key={i} onClick={() => onJump(i)}
          animate={{ scale: i === current ? 1.5 : 1, opacity: i === current ? 1 : 0.32 }}
          transition={{ duration: 0.18 }}
          style={{
            width: i === current ? 8 : 5, height: i === current ? 8 : 5,
            borderRadius: "50%",
            background: i === current ? "rgba(220,120,140,0.9)" : "rgba(255,255,255,0.42)",
            border: "none", padding: 0, cursor: "pointer",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Wax seal ─── */
function WaxSeal() {
  return (
    <svg width="90" height="90" viewBox="0 0 90 90" fill="none">
      <circle cx="45" cy="45" r="40" fill="#8b0000" opacity="0.88" />
      <circle cx="45" cy="45" r="38" fill="none" stroke="#c8a020" strokeWidth="1" strokeDasharray="3 2" />
      <circle cx="45" cy="45" r="32" fill="none" stroke="#c8a020" strokeWidth="0.8" />
      <text x="45" y="52" textAnchor="middle" fontSize="22" fill="#ffd070">❤</text>
      {[0,45,90,135,180,225,270,315].map((deg) => (
        <line key={deg}
          x1={45 + 33 * Math.cos((deg * Math.PI) / 180)}
          y1={45 + 33 * Math.sin((deg * Math.PI) / 180)}
          x2={45 + 36 * Math.cos((deg * Math.PI) / 180)}
          y2={45 + 36 * Math.sin((deg * Math.PI) / 180)}
          stroke="#c8a020" strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

function Corner({ rotate = 0 }: { rotate?: number }) {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none"
      style={{ transform: `rotate(${rotate}deg)`, opacity: 0.52 }}>
      <path d="M2 2 L2 16 M2 2 L16 2" stroke="#c8a020" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="2" cy="2" r="2" fill="#c8a020" />
    </svg>
  );
}

/* ─── Book Cover ─── */
function BookCover({ onOpen }: { onOpen: () => void }) {
  const controls = useAnimation();
  const [opening, setOpening] = useState(false);

  const handleOpen = async () => {
    if (opening) return;
    setOpening(true);
    await controls.start({
      rotateY: -108,
      opacity: 0,
      transition: { duration: 0.62, ease: [0.55, 0.06, 0.68, 0.19] },
    });
    onOpen();
  };

  return (
    <div style={{ perspective: 1600, width: "100%", maxWidth: 720 }}>
      <motion.div
        animate={controls}
        style={{
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
          background: "radial-gradient(ellipse at 38% 28%, #3d1c08 0%, #1c0907 45%, #0d0503 100%)",
          boxShadow: "0 28px 70px rgba(0,0,0,0.85), inset 0 0 0 1.5px rgba(255,220,100,0.10)",
          borderRadius: 3,
          minHeight: 500,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          position: "relative", overflow: "hidden",
        }}
      >
        {/* Leather grain */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.04,
          backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px),repeating-linear-gradient(90deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px)",
          backgroundSize: "4px 4px" }} />
        {/* Gold frames */}
        <div style={{ position: "absolute", inset: 14, border: "1px solid rgba(200,160,32,0.25)", borderRadius: 1, pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 18, border: "1px solid rgba(200,160,32,0.12)", borderRadius: 1, pointerEvents: "none" }} />
        {/* Corners */}
        <div style={{ position: "absolute", top: 10, left: 10 }}><Corner rotate={0} /></div>
        <div style={{ position: "absolute", top: 10, right: 10 }}><Corner rotate={90} /></div>
        <div style={{ position: "absolute", bottom: 10, left: 10 }}><Corner rotate={270} /></div>
        <div style={{ position: "absolute", bottom: 10, right: 10 }}><Corner rotate={180} /></div>
        {/* Left spine shadow */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 24,
          background: "linear-gradient(to right,rgba(0,0,0,0.45),transparent)", pointerEvents: "none" }} />

        {/* Title block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, zIndex: 1 }}
        >
          <p style={{ fontFamily: HAND, fontSize: "0.75rem", letterSpacing: "0.32em",
            textTransform: "uppercase", color: "rgba(200,160,32,0.65)", margin: 0 }}>
            A Love Story
          </p>

          <h1 style={{ fontFamily: "'Dancing Script', cursive", fontSize: "2.8rem",
            color: "#f5e8c0", margin: 0, lineHeight: 1.15, textAlign: "center",
            textShadow: "0 0 30px rgba(200,160,32,0.3)" }}>
            Our Secret<br />Diary
          </h1>

          <motion.div
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <WaxSeal />
          </motion.div>

          <p style={{ fontFamily: HAND, fontSize: "0.88rem", color: "rgba(240,220,160,0.55)",
            letterSpacing: "0.15em", margin: 0 }}>
            Since May 13, 2018
          </p>

          <motion.button
            onClick={handleOpen}
            disabled={opening}
            whileHover={{ scale: 1.06, boxShadow: "0 0 24px rgba(200,160,32,0.5)" }}
            whileTap={{ scale: 0.96 }}
            style={{
              marginTop: 10,
              padding: "10px 32px", borderRadius: 999,
              fontFamily: HAND, fontSize: "1rem",
              background: "linear-gradient(135deg,rgba(200,160,32,0.18),rgba(200,160,32,0.08))",
              border: "1px solid rgba(200,160,32,0.4)",
              color: "#f5e8c0",
              cursor: opening ? "not-allowed" : "pointer",
              letterSpacing: "0.06em",
            }}
          >
            Open Diary ❤️
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────── Main DiaryBook ─────────────────────── */
export default function DiaryBook({ spreads, onComplete, completeLabel = "Close Diary 🔒" }: DiaryBookProps) {
  const [phase, setPhase]         = useState<"cover" | "reading">("cover");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pendingIdx, setPendingIdx] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDir, setFlipDir]     = useState(1);

  const startFlip = (next: number, dir: number) => {
    if (isFlipping || next < 0 || next >= spreads.length) return;
    setPendingIdx(next);
    setFlipDir(dir);
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentIdx(next);
      setIsFlipping(false);
    }, TOTAL_MS);
  };

  const go   = (delta: number) => startFlip(currentIdx + delta, delta);
  const jump = (i: number)     => { if (i !== currentIdx) startFlip(i, i > currentIdx ? 1 : -1); };

  const btnBase: React.CSSProperties = {
    padding: "8px 22px", borderRadius: 999, fontFamily: HAND, fontSize: "0.92rem",
    border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.68)", cursor: "pointer",
  };

  /* ── Cover phase ── */
  if (phase === "cover") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
        <BookCover onOpen={() => setPhase("reading")} />
      </div>
    );
  }

  /* ── Reading phase ── */
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, width: "100%" }}>

      {/* Book block */}
      <motion.div
        initial={{ opacity: 0, rotateY: -10, scale: 0.97 }}
        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", width: "100%", maxWidth: 720, perspective: 2000 }}
      >
        {/* Drop shadow */}
        <div style={{ position: "absolute", bottom: -14, left: "10%", right: "10%", height: 24,
          background: "rgba(0,0,0,0.5)", borderRadius: "50%", filter: "blur(14px)" }} />

        {/* Book casing */}
        <div style={{
          position: "relative", overflow: "hidden", borderRadius: 3,
          boxShadow: "0 22px 60px rgba(0,0,0,0.72), inset 0 0 0 1.5px rgba(255,255,255,0.04)",
          background: "#140906",
        }}>
          {/* Desktop two-page spread */}
          <div className="hidden md:flex" style={{ minHeight: 510 }}>
            <LeftPage spread={spreads[isFlipping ? pendingIdx : currentIdx]} />

            {/* Spine */}
            <div style={{ width: 14, flexShrink: 0,
              background: "linear-gradient(to right,#0d0503 0%,#2a1208 48%,#0d0503 100%)",
              boxShadow: "inset 2px 0 4px rgba(0,0,0,0.4),inset -2px 0 4px rgba(0,0,0,0.4)" }} />

            <RightPage
              spreads={spreads}
              currentIdx={currentIdx}
              pendingIdx={pendingIdx}
              isFlipping={isFlipping}
              flipDir={flipDir}
            />
          </div>

          {/* Mobile */}
          <div className="md:hidden" style={{ minHeight: 480 }}>
            <MobileSpread spreads={spreads} idx={currentIdx} flipDir={flipDir} />
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <motion.button
          onClick={() => go(-1)}
          disabled={currentIdx === 0 || isFlipping}
          whileHover={{ scale: currentIdx > 0 && !isFlipping ? 1.06 : 1 }}
          whileTap={{ scale: 0.93 }}
          style={{ ...btnBase, opacity: currentIdx === 0 || isFlipping ? 0.2 : 1,
            cursor: currentIdx === 0 || isFlipping ? "not-allowed" : "pointer" }}
        >
          ‹ Prev
        </motion.button>

        <Dots total={spreads.length} current={currentIdx} onJump={jump} />

        {currentIdx === spreads.length - 1 ? (
          <motion.button
            onClick={onComplete}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.93 }}
            style={{ padding: "8px 22px", borderRadius: 999, fontFamily: HAND, fontSize: "0.92rem",
              fontWeight: 600, background: "linear-gradient(135deg,#f9a8c9,#ff6eb4)",
              color: "#1a0810", border: "none", cursor: "pointer",
              boxShadow: "0 0 18px rgba(249,168,201,0.42)" }}
          >
            {completeLabel}
          </motion.button>
        ) : (
          <motion.button
            onClick={() => go(1)}
            disabled={isFlipping}
            whileHover={{ scale: isFlipping ? 1 : 1.06 }} whileTap={{ scale: 0.93 }}
            style={{ ...btnBase, opacity: isFlipping ? 0.45 : 1, cursor: isFlipping ? "not-allowed" : "pointer" }}
          >
            Next ›
          </motion.button>
        )}
      </div>
    </div>
  );
}
