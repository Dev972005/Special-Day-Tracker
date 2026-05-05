import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const MEMORIES_PASSWORD = "2608";

/* ─── Types ─── */
interface SavedMessage {
  message: string;
  date: string;
}

interface AnswerSet {
  id: number;
  date: string;
  answers: { question: string; answer: string }[];
}

/* ─── Helpers ─── */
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

/* ─── Set card with expand/collapse ─── */
function SetCard({ set, index }: { set: AnswerSet; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
      className="rounded-2xl border border-purple-500/30 bg-black/60 backdrop-blur-xl overflow-hidden"
      style={{ boxShadow: open ? "0 0 30px rgba(168,85,247,0.15)" : "none" }}
    >
      {/* Header row – click to toggle */}
      <button
        onClick={() => { SoundManager.playClick(); setOpen((o) => !o); }}
        className="w-full flex items-center justify-between px-5 py-4 text-left group"
      >
        <div className="flex items-center gap-3">
          <span
            className="text-xs font-mono px-2 py-0.5 rounded-full border border-purple-500/40 text-purple-400"
            style={{ background: "rgba(168,85,247,0.08)" }}
          >
            Set {set.id}
          </span>
          <span className="font-serif text-sm text-white/50 group-hover:text-white/70 transition-colors">
            {formatDate(set.date)}
          </span>
        </div>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="text-purple-400/60 text-lg leading-none select-none"
        >
          ▾
        </motion.span>
      </button>

      {/* Divider */}
      <div
        className="h-px mx-5"
        style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.3), transparent)" }}
      />

      {/* Expanded Q&A */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-5 py-4">
              {set.answers.map((a, qi) => (
                <motion.div
                  key={qi}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: qi * 0.05 }}
                  className="flex flex-col gap-0.5"
                >
                  <span className="font-serif text-xs text-purple-400/70 uppercase tracking-wider">
                    {a.question}
                  </span>
                  <span className="font-script text-xl text-white/90 leading-snug pl-1">
                    {a.answer || <em className="text-white/30 not-italic text-base">—</em>}
                  </span>
                  {qi < set.answers.length - 1 && (
                    <div
                      className="h-px mt-2"
                      style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.15), transparent)" }}
                    />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Main page ─── */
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

  const hasSets = sets.length > 0;
  const hasMessages = messages.length > 0;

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
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                  className="text-6xl text-center"
                >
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
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-red-400 text-center text-sm font-serif"
                      >
                        Wrong password, try again
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <Button
                    type="submit"
                    className="h-14 bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold text-lg rounded-xl shadow-[0_0_20px_rgba(255,110,180,0.4)] transition-all"
                  >
                    Unlock Memories ❤️
                  </Button>
                </form>

                <button
                  onClick={() => setLocation("/")}
                  className="text-white/30 hover:text-white/60 text-xs text-center font-serif transition-colors"
                >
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
              {/* Page header */}
              <motion.div
                className="text-center space-y-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  className="text-5xl"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                  💌
                </motion.div>
                <h1 className="font-serif text-3xl md:text-4xl text-[#ff6eb4] drop-shadow-[0_0_20px_rgba(255,110,180,0.6)]">
                  My Memories ❤️
                </h1>
              </motion.div>

              {/* ── Private Answer Sets section ── */}
              <motion.div
                className="flex flex-col gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-purple-400 text-lg">🔮</span>
                  <h2 className="font-serif text-lg text-purple-300/90 tracking-wide">Her Private Answers</h2>
                  <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(168,85,247,0.4), transparent)" }} />
                  <span className="font-serif text-xs text-purple-400/50">
                    {hasSets ? `${sets.length} set${sets.length > 1 ? "s" : ""}` : "none yet"}
                  </span>
                </div>

                {!hasSets ? (
                  <div className="text-center text-white/25 font-serif text-sm py-6 rounded-2xl border border-purple-500/10 bg-black/30">
                    No answer sets saved yet — they appear here after she completes the private page.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {[...sets].reverse().map((set, i) => (
                      <SetCard key={set.id} set={set} index={i} />
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Divider */}
              <div
                className="h-px w-full"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.2), transparent)" }}
              />

              {/* ── Personal Memories section ── */}
              <motion.div
                className="flex flex-col gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#ff6eb4] text-lg">💗</span>
                  <h2 className="font-serif text-lg text-[#ff6eb4]/80 tracking-wide">Personal Memories</h2>
                  <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(255,110,180,0.3), transparent)" }} />
                  <span className="font-serif text-xs text-[#ff6eb4]/40">
                    {hasMessages ? `${messages.length} saved` : "none yet"}
                  </span>
                </div>

                {/* Add memory button / form */}
                <AnimatePresence mode="wait">
                  {!adding ? (
                    <motion.div
                      key="add-btn"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex justify-center"
                    >
                      <Button
                        onClick={() => { setAdding(true); setTimeout(() => inputRef.current?.focus(), 100); }}
                        className="font-serif bg-[#ff6eb4]/10 hover:bg-[#ff6eb4]/30 border border-[#ff6eb4]/40 text-[#ff6eb4] hover:text-white rounded-xl px-6 py-3 text-sm transition-all"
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
                        <Button
                          type="submit"
                          disabled={!newMemory.trim()}
                          className="flex-1 bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold rounded-xl transition-all"
                        >
                          Save ❤️
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => { setAdding(false); setNewMemory(""); }}
                          className="text-white/40 hover:text-white/70 rounded-xl"
                        >
                          Cancel
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {!hasMessages && (
                  <div className="text-center text-white/25 font-serif text-sm py-4">
                    Nothing saved yet… add your first memory above 🌸
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}
                      whileHover={{ scale: 1.01, boxShadow: "0 0 24px rgba(255,110,180,0.2)" }}
                      className="rounded-2xl border border-[#ff6eb4]/20 bg-black/50 backdrop-blur-xl p-5 flex flex-col gap-2 cursor-default transition-shadow"
                    >
                      <p className="font-script text-2xl md:text-3xl text-white leading-relaxed">
                        {msg.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div
                          className="h-px flex-1 rounded-full"
                          style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.25), transparent)" }}
                        />
                        <span className="text-[#ff6eb4]/45 font-serif text-xs shrink-0 tracking-wide">
                          {formatDate(msg.date)}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="flex justify-center pb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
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
