import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const MEMORIES_PASSWORD = "2608";

interface SavedMessage {
  message: string;
  date: string;
}

interface AnswerSet {
  id: number;
  date: string;
  answers: { question: string; answer: string }[];
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return iso;
  }
}

function loadMessages(): SavedMessage[] {
  try {
    const raw = localStorage.getItem("loveMessages");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((m: any) =>
      typeof m === "string" ? { message: m, date: new Date().toISOString() } : m
    );
  } catch {
    return [];
  }
}

function saveMessages(msgs: SavedMessage[]) {
  localStorage.setItem("loveMessages", JSON.stringify(msgs));
}

function loadSets(): AnswerSet[] {
  try {
    const raw = localStorage.getItem("anniversary_private_sets");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSets(sets: AnswerSet[]) {
  localStorage.setItem("anniversary_private_sets", JSON.stringify(sets));
}

/* ── Trash icon ── */
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

/* ── One full Q&A card ── */
function AnswerCard({
  set, cardNum, delay, onDelete,
}: {
  set: AnswerSet; cardNum: number; delay: number; onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    SoundManager.playError();
    onDelete();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, filter: "blur(6px)" }}
      transition={{ delay, duration: 0.6, ease: "easeOut" }}
      className="relative rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(15,0,30,0.95) 0%, rgba(30,0,50,0.9) 100%)",
        border: "1px solid rgba(168,85,247,0.25)",
        boxShadow: "0 0 40px rgba(168,85,247,0.08), inset 0 0 40px rgba(0,0,0,0.3)",
      }}
    >
      {/* Top glow bar */}
      <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.6), rgba(255,110,180,0.4), transparent)" }} />

      {/* Card header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-3 py-1 rounded-full" style={{ background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.35)", color: "#c084fc", letterSpacing: "0.08em" }}>
            Card {cardNum}
          </span>
          <motion.span animate={{ opacity: [0.4, 0.9, 0.4] }} transition={{ repeat: Infinity, duration: 3, delay }} className="text-white/35 font-serif text-xs">
            {formatDate(set.date)}
          </motion.span>
        </div>

        {/* Delete control */}
        <AnimatePresence mode="wait">
          {!confirming ? (
            <motion.button
              key="trash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirming(true)}
              className="text-white/20 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10"
              title="Delete card"
            >
              <TrashIcon />
            </motion.button>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <span className="font-serif text-xs text-red-400/80">Delete?</span>
              <button
                onClick={handleDelete}
                className="font-serif text-xs px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/40 border border-red-500/30 transition-all"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="font-serif text-xs px-2.5 py-1 rounded-lg text-white/30 hover:text-white/60 transition-colors"
              >
                No
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.2), transparent)" }} />

      {/* Q&A list */}
      <div className="flex flex-col gap-0 px-6 py-5">
        {set.answers.map((a, i) => (
          <div key={i}>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + i * 0.06, duration: 0.4 }}
              className="flex flex-col gap-1 py-3"
            >
              <span className="font-serif text-xs uppercase tracking-widest" style={{ color: "rgba(192,132,252,0.65)" }}>
                {a.question}
              </span>
              <span className="font-script text-xl text-white/90 leading-snug pl-1">
                {a.answer || <em className="text-white/25 not-italic text-base font-serif">—</em>}
              </span>
            </motion.div>
            {i < set.answers.length - 1 && (
              <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.1), transparent)" }} />
            )}
          </div>
        ))}
      </div>

      {/* Bottom glow bar */}
      <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.3), rgba(168,85,247,0.5), transparent)" }} />
    </motion.div>
  );
}

/* ── Personal memory card ── */
function MemoryCard({ msg, onDelete }: { msg: SavedMessage; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, filter: "blur(6px)" }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[#ff6eb4]/20 bg-black/50 backdrop-blur-xl p-5 flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-script text-2xl md:text-3xl text-white leading-relaxed flex-1">
          {msg.message}
        </p>
        <AnimatePresence mode="wait">
          {!confirming ? (
            <motion.button
              key="trash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirming(true)}
              className="text-white/15 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10 mt-1 shrink-0"
              title="Delete memory"
            >
              <TrashIcon />
            </motion.button>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 shrink-0 mt-1"
            >
              <span className="font-serif text-xs text-red-400/80">Delete?</span>
              <button
                onClick={() => { SoundManager.playError(); onDelete(); }}
                className="font-serif text-xs px-2 py-0.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/40 border border-red-500/30 transition-all"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="font-serif text-xs px-2 py-0.5 rounded-lg text-white/30 hover:text-white/60 transition-colors"
              >
                No
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        <div className="h-px flex-1 rounded-full" style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.22), transparent)" }} />
        <span className="text-[#ff6eb4]/40 font-serif text-xs shrink-0 tracking-wide">{formatDate(msg.date)}</span>
      </div>
    </motion.div>
  );
}

/* ── Main page ── */
export default function MemoriesPage() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [sets, setSets] = useState<AnswerSet[]>([]);
  const [newMemory, setNewMemory] = useState("");
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === MEMORIES_PASSWORD) {
      SoundManager.playSuccess();
      setError(false);
      setMessages(loadMessages());
      setSets(loadSets());
      setUnlocked(true);
    } else {
      SoundManager.playError();
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
      setPassword("");
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMemory.trim();
    if (!text) return;
    SoundManager.playSuccess();
    const entry: SavedMessage = { message: text, date: new Date().toISOString() };
    const updated = [entry, ...messages];
    setMessages(updated);
    saveMessages(updated);
    setNewMemory("");
    setAdding(false);
  };

  const handleDeleteSet = (id: number) => {
    const updated = sets.filter((s) => s.id !== id);
    setSets(updated);
    saveSets(updated);
  };

  const handleDeleteMessage = (index: number) => {
    const updated = messages.filter((_, i) => i !== index);
    setMessages(updated);
    saveMessages(updated);
  };

  const sortedSets = [...sets].reverse();

  return (
    <AnimatedBackground showHearts={unlocked} count={20}>
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 md:p-8">
        <AnimatePresence mode="wait">

          {/* ── Password gate ── */}
          {!unlocked ? (
            <motion.div
              key="gate"
              className="w-full max-w-sm"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <motion.div
                animate={shaking ? { x: [-14, 14, -10, 10, -6, 6, 0] } : {}}
                transition={{ duration: 0.55 }}
                className="glass-card rounded-2xl border border-[#ff6eb4]/30 bg-black/60 backdrop-blur-xl p-8 flex flex-col gap-6 shadow-[0_0_40px_rgba(255,110,180,0.15)]"
              >
                <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }} className="text-6xl text-center">
                  🔐
                </motion.div>
                <div className="text-center space-y-1">
                  <h1 className="font-serif text-2xl md:text-3xl text-[#ff6eb4]">My Memories</h1>
                  <p className="text-white/50 text-sm font-serif">Enter the password to unlock</p>
                </div>
                <form onSubmit={handleUnlock} className="flex flex-col gap-4">
                  <input type="text" name="username" autoComplete="username" value="memories" readOnly className="hidden" />
                  <Input
                    type="password"
                    autoFocus
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(false); }}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="text-center text-xl h-14 tracking-widest bg-black/50 border-[#ff6eb4]/40 text-white focus:ring-[#ff6eb4] focus:border-[#ff6eb4]"
                  />
                  <AnimatePresence>
                    {error && (
                      <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-red-400 text-center text-sm font-serif">
                        Wrong password, try again
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <Button type="submit" className="h-14 bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold text-lg rounded-xl shadow-[0_0_20px_rgba(255,110,180,0.4)] transition-all">
                    Unlock Memories ❤️
                  </Button>
                </form>
                <button onClick={() => setLocation("/")} className="text-white/30 hover:text-white/60 text-xs text-center font-serif transition-colors">
                  ← Go back
                </button>
              </motion.div>
            </motion.div>

          ) : (

            /* ── Vault ── */
            <motion.div
              key="vault"
              className="w-full max-w-2xl flex flex-col gap-8 py-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
            >
              {/* Header */}
              <motion.div className="text-center space-y-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <motion.div className="text-5xl" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}>
                  💌
                </motion.div>
                <h1 className="font-serif text-3xl md:text-4xl text-[#ff6eb4] drop-shadow-[0_0_20px_rgba(255,110,180,0.6)]">
                  My Memories ❤️
                </h1>
                <p className="text-white/40 font-serif text-sm">
                  {sortedSets.length === 0 ? "No answer cards yet" : `${sortedSets.length} answer ${sortedSets.length === 1 ? "card" : "cards"} saved`}
                </p>
              </motion.div>

              {/* ── Answer Set Cards ── */}
              {sortedSets.length === 0 ? (
                <motion.div
                  className="text-center text-white/20 font-serif text-sm py-10 rounded-2xl"
                  style={{ border: "1px dashed rgba(168,85,247,0.15)" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Cards will appear here after she completes the private page 💜
                </motion.div>
              ) : (
                <div className="flex flex-col gap-6">
                  <AnimatePresence>
                    {sortedSets.map((set, i) => (
                      <AnswerCard
                        key={set.id}
                        set={set}
                        cardNum={sortedSets.length - i}
                        delay={0.3 + i * 0.1}
                        onDelete={() => handleDeleteSet(set.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Divider */}
              <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.2), transparent)" }} />

              {/* ── Personal Memories ── */}
              <motion.div className="flex flex-col gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                <div className="flex items-center gap-3">
                  <span className="text-[#ff6eb4]">💗</span>
                  <h2 className="font-serif text-base text-[#ff6eb4]/70 tracking-wide">Personal Memories</h2>
                  <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(255,110,180,0.25), transparent)" }} />
                </div>

                <AnimatePresence mode="wait">
                  {!adding ? (
                    <motion.div key="add-btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center">
                      <Button
                        onClick={() => { setAdding(true); setTimeout(() => inputRef.current?.focus(), 100); }}
                        className="font-serif bg-[#ff6eb4]/10 hover:bg-[#ff6eb4]/25 border border-[#ff6eb4]/35 text-[#ff6eb4] hover:text-white rounded-xl px-6 py-3 text-sm transition-all"
                      >
                        + Add a Memory
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="add-form"
                      onSubmit={handleAdd}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl border border-[#ff6eb4]/30 bg-black/50 backdrop-blur-xl p-5 flex flex-col gap-3"
                    >
                      <p className="font-serif text-[#ff6eb4]/70 text-sm text-center">What's on your mind? 💭</p>
                      <Input
                        ref={inputRef}
                        value={newMemory}
                        onChange={(e) => setNewMemory(e.target.value)}
                        placeholder="Write a memory…"
                        className="bg-black/40 border-[#ff6eb4]/30 text-white font-script text-xl h-12 focus:ring-[#ff6eb4] focus:border-[#ff6eb4]"
                      />
                      <div className="flex gap-2">
                        <Button type="submit" disabled={!newMemory.trim()} className="flex-1 bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold rounded-xl transition-all">
                          Save ❤️
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => { setAdding(false); setNewMemory(""); }} className="text-white/40 hover:text-white/70 rounded-xl">
                          Cancel
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {messages.length === 0 && (
                  <p className="text-center text-white/20 font-serif text-sm py-4">
                    Nothing saved yet… add your first memory above 🌸
                  </p>
                )}

                <div className="flex flex-col gap-3 pb-4">
                  <AnimatePresence>
                    {messages.map((msg, i) => (
                      <MemoryCard
                        key={`${msg.date}-${i}`}
                        msg={msg}
                        onDelete={() => handleDeleteMessage(i)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>

              <motion.div className="flex justify-center pb-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
                <button
                  onClick={() => { SoundManager.playClick(); setLocation("/"); }}
                  className="text-white/30 hover:text-white/60 text-sm font-serif transition-colors"
                >
                  ← Back to home
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AnimatedBackground>
  );
}
