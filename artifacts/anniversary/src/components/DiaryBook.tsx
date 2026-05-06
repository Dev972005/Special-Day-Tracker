import React, { forwardRef, useRef, useState, useEffect } from "react";
// @ts-ignore — react-pageflip has loose typings
import HTMLFlipBook from "react-pageflip";
import { motion, useAnimation } from "framer-motion";

/* ─── Responsive hook ─── */
function useBookSize() {
  const [state, setState] = useState(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 800;
    const mobile = w < 640;
    const pageW = mobile ? Math.min(w - 40, 300) : 320;
    const pageH = Math.round(pageW * 1.47);
    return { mobile, pageW, pageH };
  });

  useEffect(() => {
    const handler = () => {
      const w = window.innerWidth;
      const mobile = w < 640;
      const pageW = mobile ? Math.min(w - 40, 300) : 320;
      const pageH = Math.round(pageW * 1.47);
      setState({ mobile, pageW, pageH });
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return state;
}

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

/* ─── Design tokens ─── */
const HAND    = "'Patrick Hand', 'Caveat', cursive";
const INK     = "#2c2018";
const PAPER_L = "#f5f0e6";
const PAPER_R = "#f8f4eb";

/* ─── Sub-components ─── */

function Tape({ style }: { style: React.CSSProperties }) {
  return (
    <div style={{
      position: "absolute", width: 48, height: 14,
      background: "rgba(208,190,148,0.62)",
      borderLeft: "1px solid rgba(180,158,108,0.28)",
      borderRight: "1px solid rgba(180,158,108,0.28)",
      backdropFilter: "blur(1px)",
      ...style,
    }} />
  );
}

function Photo({ gradient }: { gradient: string }) {
  return (
    <div style={{ float: "left", marginRight: 12, marginTop: 16, marginBottom: 10, position: "relative", width: 136, flexShrink: 0 }}>
      <Tape style={{ top: -8, left: 8, transform: "rotate(-8deg)" }} />
      <Tape style={{ top: -8, right: 6, transform: "rotate(6deg)" }} />
      <div style={{ background: "#fff", padding: "5px 5px 16px", boxShadow: "0 3px 12px rgba(0,0,0,0.22)", marginTop: 7 }}>
        <div style={{ width: 126, height: 120, background: gradient }} />
      </div>
    </div>
  );
}

function WaxSeal() {
  return (
    <svg width="82" height="82" viewBox="0 0 82 82" fill="none">
      <circle cx="41" cy="41" r="37" fill="#8b0000" opacity="0.88" />
      <circle cx="41" cy="41" r="35" fill="none" stroke="#c8a020" strokeWidth="1" strokeDasharray="3 2" />
      <circle cx="41" cy="41" r="29" fill="none" stroke="#c8a020" strokeWidth="0.8" />
      <text x="41" y="47" textAnchor="middle" fontSize="20" fill="#ffd070">❤</text>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line key={deg}
          x1={41 + 30 * Math.cos((deg * Math.PI) / 180)} y1={41 + 30 * Math.sin((deg * Math.PI) / 180)}
          x2={41 + 33 * Math.cos((deg * Math.PI) / 180)} y2={41 + 33 * Math.sin((deg * Math.PI) / 180)}
          stroke="#c8a020" strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

function CornerOrnament({ rotate = 0 }: { rotate?: number }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none"
      style={{ transform: `rotate(${rotate}deg)`, opacity: 0.52 }}>
      <path d="M2 2 L2 14 M2 2 L14 2" stroke="#c8a020" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="2" cy="2" r="2" fill="#c8a020" />
    </svg>
  );
}

/* ─── Page components (all need forwardRef for react-pageflip) ─── */

const CoverPageComponent = forwardRef<HTMLDivElement, object>((_props, ref) => (
  <div ref={ref} style={{
    width: "100%", height: "100%", position: "relative", overflow: "hidden",
    background: "radial-gradient(ellipse at 38% 28%, #3d1c08 0%, #1c0907 45%, #0d0503 100%)",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    fontFamily: HAND,
  }}>
    {/* Leather grain */}
    <div style={{ position: "absolute", inset: 0, opacity: 0.04, pointerEvents: "none",
      backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px),repeating-linear-gradient(90deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px)",
      backgroundSize: "4px 4px" }} />
    {/* Gold frames */}
    <div style={{ position: "absolute", inset: 12, border: "1px solid rgba(200,160,32,0.25)", pointerEvents: "none" }} />
    <div style={{ position: "absolute", inset: 16, border: "1px solid rgba(200,160,32,0.12)", pointerEvents: "none" }} />
    {/* Corners */}
    <div style={{ position: "absolute", top: 8, left: 8 }}><CornerOrnament rotate={0} /></div>
    <div style={{ position: "absolute", top: 8, right: 8 }}><CornerOrnament rotate={90} /></div>
    <div style={{ position: "absolute", bottom: 8, left: 8 }}><CornerOrnament rotate={270} /></div>
    <div style={{ position: "absolute", bottom: 8, right: 8 }}><CornerOrnament rotate={180} /></div>
    {/* Spine shadow */}
    <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 20,
      background: "linear-gradient(to left, rgba(0,0,0,0.35), transparent)", pointerEvents: "none" }} />

    {/* Text */}
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, zIndex: 1 }}>
      <p style={{ fontFamily: HAND, fontSize: "0.7rem", letterSpacing: "0.3em",
        textTransform: "uppercase", color: "rgba(200,160,32,0.65)", margin: 0 }}>
        A Love Story
      </p>
      <h1 style={{ fontFamily: "'Dancing Script', cursive", fontSize: "2.4rem",
        color: "#f5e8c0", margin: 0, lineHeight: 1.18, textAlign: "center",
        textShadow: "0 0 28px rgba(200,160,32,0.3)" }}>
        Our Secret<br />Diary
      </h1>
      <WaxSeal />
      <p style={{ fontFamily: HAND, fontSize: "0.82rem", color: "rgba(240,220,160,0.55)",
        letterSpacing: "0.14em", margin: 0 }}>
        Since May 13, 2018
      </p>
      <p style={{ fontFamily: HAND, fontSize: "0.78rem", color: "rgba(200,160,32,0.4)",
        margin: 0, marginTop: 6, letterSpacing: "0.1em" }}>
        ❧ Open to read ›
      </p>
    </div>
  </div>
));
CoverPageComponent.displayName = "CoverPage";

/* ─── Left entry page ─── */
const LeftEntryPage = forwardRef<HTMLDivElement, { spread: DiarySpread }>(({ spread }, ref) => (
  <div ref={ref} style={{
    width: "100%", height: "100%", position: "relative", overflow: "hidden",
    background: PAPER_L, fontFamily: HAND, color: INK,
  }}>
    {/* Right edge fold shadow (toward spine) */}
    <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 18,
      background: "linear-gradient(to left,rgba(0,0,0,0.10),transparent)", zIndex: 2, pointerEvents: "none" }} />
    {/* Red margin line on left */}
    <div style={{ position: "absolute", left: 34, top: 0, bottom: 0, width: 1,
      background: "rgba(200,80,80,0.28)", zIndex: 2, pointerEvents: "none" }} />
    {/* Margin hearts */}
    {[122, 152, 182, 212].map((t) => (
      <span key={t} style={{ position: "absolute", left: 11, top: t,
        fontSize: 10, color: "rgba(180,60,80,0.42)", zIndex: 3, pointerEvents: "none" }}>♡</span>
    ))}

    <div style={{ padding: "18px 14px 24px 44px", fontSize: "0.88rem", lineHeight: "1.70", height: "100%", boxSizing: "border-box" }}>
      {/* Date floated right of photo */}
      <div style={{ float: "right", fontSize: "0.84rem", color: INK, marginBottom: 4, marginLeft: 4 }}>
        {spread.date}&nbsp;♡
      </div>
      <Photo gradient={spread.photoGradient} />
      <p style={{ margin: 0, textAlign: "justify" }}>{spread.leftText}</p>
      <div style={{ clear: "both" }} />
    </div>

    {/* Bottom heart */}
    <div style={{ position: "absolute", bottom: 12, left: 0, right: 0,
      textAlign: "center", fontSize: 12, color: "rgba(180,60,80,0.46)" }}>♡</div>
  </div>
));
LeftEntryPage.displayName = "LeftEntryPage";

/* ─── Right entry page ─── */
const RightEntryPage = forwardRef<HTMLDivElement, { spread: DiarySpread; num: number; total: number }>(
  ({ spread, num, total }, ref) => (
    <div ref={ref} style={{
      width: "100%", height: "100%", position: "relative", overflow: "hidden",
      background: PAPER_R, fontFamily: HAND, color: INK,
      display: "flex", flexDirection: "column",
    }}>
      {/* Left edge fold shadow */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18,
        background: "linear-gradient(to right,rgba(0,0,0,0.09),transparent)", zIndex: 2, pointerEvents: "none" }} />
      {/* Right edge */}
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 12,
        background: "linear-gradient(to left,rgba(0,0,0,0.06),transparent)", zIndex: 2, pointerEvents: "none" }} />

      <div style={{ padding: "20px 18px 32px 16px", fontSize: "0.88rem", lineHeight: "1.70",
        flex: 1, display: "flex", flexDirection: "column" }}>
        {spread.rightParagraphs.map((para, i) => (
          <div key={i}>
            {i > 0 && <div style={{ height: "1.3em" }} />}
            <p style={{ margin: 0, textAlign: "justify" }}>{para}</p>
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ textAlign: "center", fontSize: "1.05rem", color: "rgba(180,60,80,0.55)", paddingBottom: 2 }}>
          — ♡ —
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 8, right: 14,
        fontSize: "0.68rem", fontFamily: HAND, color: "rgba(120,100,80,0.46)" }}>
        {num} / {total}
      </div>
    </div>
  )
);
RightEntryPage.displayName = "RightEntryPage";

/* ─── Back cover ─── */
const BackCoverPage = forwardRef<HTMLDivElement, object>((_props, ref) => (
  <div ref={ref} style={{
    width: "100%", height: "100%", position: "relative", overflow: "hidden",
    background: "radial-gradient(ellipse at 62% 72%, #3d1c08 0%, #1c0907 45%, #0d0503 100%)",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    fontFamily: HAND,
  }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.04, pointerEvents: "none",
      backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px),repeating-linear-gradient(90deg,transparent,transparent 2px,rgba(255,255,255,1) 2px,rgba(255,255,255,1) 3px)",
      backgroundSize: "4px 4px" }} />
    <div style={{ position: "absolute", inset: 12, border: "1px solid rgba(200,160,32,0.22)", pointerEvents: "none" }} />
    {/* Spine shadow */}
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 20,
      background: "linear-gradient(to right,rgba(0,0,0,0.35),transparent)", pointerEvents: "none" }} />

    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, zIndex: 1 }}>
      <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: "1.5rem", color: "#f5e8c0", margin: 0,
        textShadow: "0 0 20px rgba(200,160,32,0.28)" }}>the end ❤️</p>
      <p style={{ fontFamily: HAND, fontSize: "0.78rem", color: "rgba(200,160,32,0.45)",
        letterSpacing: "0.16em", textTransform: "uppercase", margin: 0 }}>
        with love, always
      </p>
    </div>
  </div>
));
BackCoverPage.displayName = "BackCoverPage";

/* ─── Dot navigation ─── */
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

/* ─── Main DiaryBook ─── */
export default function DiaryBook({ spreads, onComplete, completeLabel = "Close Diary 🔒" }: DiaryBookProps) {
  const bookRef = useRef<any>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const { mobile, pageW, pageH } = useBookSize();

  // Page layout: 0=cover, 1..2N=spreads×2, 2N+1=back cover
  const totalPages = 1 + spreads.length * 2 + 1;

  // Last spread's left page index
  const lastSpreadStart = 1 + (spreads.length - 1) * 2;
  const isAtEnd = pageIdx >= lastSpreadStart;

  // Which spread dot to highlight (−1 = on cover)
  const spreadIdx = pageIdx <= 0 ? -1 : Math.floor((pageIdx - 1) / 2);

  const handleFlip = (e: any) => setPageIdx(e.data);

  const flipNext = () => bookRef.current?.pageFlip().flipNext();
  const flipPrev = () => bookRef.current?.pageFlip().flipPrev();

  const jumpToSpread = (i: number) => {
    bookRef.current?.pageFlip().flip(i * 2 + 1, "top");
  };

  const btnBase: React.CSSProperties = {
    padding: "9px 24px", borderRadius: 999, fontFamily: HAND, fontSize: "0.92rem",
    border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.7)", cursor: "pointer",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, width: "100%" }}>

      {/* ── Book wrapper — sized to the book itself, not full width ── */}
      <div style={{ position: "relative", display: "inline-flex", alignSelf: "center" }}>
        {/* Drop shadow */}
        <div style={{ position: "absolute", bottom: -16, left: "6%", right: "6%", height: 22,
          background: "rgba(0,0,0,0.55)", borderRadius: "50%", filter: "blur(14px)", zIndex: 0 }} />

        {/* Outer book casing — wraps tightly around the flipbook */}
        <div style={{
          position: "relative", zIndex: 1,
          boxShadow: "0 24px 64px rgba(0,0,0,0.78), inset 0 0 0 1.5px rgba(255,255,255,0.04)",
          borderRadius: 3,
          overflow: "hidden",
          display: "flex",
        }}>
          <HTMLFlipBook
            ref={bookRef}
            width={pageW}
            height={pageH}
            size="fixed"
            minWidth={180}
            maxWidth={500}
            minHeight={260}
            maxHeight={740}
            showCover={true}
            drawShadow={true}
            flippingTime={650}
            usePortrait={mobile}
            startZIndex={0}
            autoSize={false}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={20}
            showPageCorners={!mobile}
            disableFlipByClick={false}
            mobileScrollSupport={false}
            onFlip={handleFlip}
            style={{ fontFamily: HAND }}
            className=""
            startPage={0}
            maxShadowOpacity={0.55}
          >
            {/* Cover */}
            <CoverPageComponent />

            {/* Spreads: left + right per entry */}
            {spreads.flatMap((spread, i) => [
              <LeftEntryPage key={`l-${i}`} spread={spread} />,
              <RightEntryPage key={`r-${i}`} spread={spread} num={i + 1} total={spreads.length} />,
            ])}

            {/* Back cover */}
            <BackCoverPage />
          </HTMLFlipBook>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div style={{ display: "flex", alignItems: "center", gap: mobile ? 10 : 14, flexWrap: "wrap", justifyContent: "center" }}>
        <motion.button onClick={flipPrev} disabled={pageIdx === 0}
          whileHover={{ scale: pageIdx > 0 ? 1.06 : 1 }} whileTap={{ scale: 0.93 }}
          style={{ ...btnBase, opacity: pageIdx === 0 ? 0.22 : 1, cursor: pageIdx === 0 ? "not-allowed" : "pointer" }}>
          ‹ Prev
        </motion.button>

        <Dots total={spreads.length} current={spreadIdx} onJump={jumpToSpread} />

        {isAtEnd ? (
          <motion.button onClick={onComplete}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.93 }}
            style={{ padding: "9px 24px", borderRadius: 999, fontFamily: HAND, fontSize: "0.92rem",
              fontWeight: 600, background: "linear-gradient(135deg,#f9a8c9,#ff6eb4)",
              color: "#1a0810", border: "none", cursor: "pointer",
              boxShadow: "0 0 20px rgba(249,168,201,0.42)" }}>
            {completeLabel}
          </motion.button>
        ) : (
          <motion.button onClick={flipNext}
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.93 }}
            style={btnBase}>
            Next ›
          </motion.button>
        )}
      </div>

      {/* Contextual hint */}
      <p style={{ fontFamily: HAND, fontSize: "0.72rem", color: "rgba(255,255,255,0.22)", margin: 0, textAlign: "center" }}>
        {mobile ? "swipe left or right to turn pages" : "click corners or drag to turn pages"}
      </p>
    </div>
  );
}
