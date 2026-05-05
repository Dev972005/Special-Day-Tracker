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

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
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
    // Migrate old plain-string entries
    return parsed.map((m: any) =>
      typeof m === "string"
        ? { message: m, date: new Date().toISOString() }
        : m
    );
  } catch {
    return [];
  }
}

function saveMessages(msgs: SavedMessage[]) {
  localStorage.setItem("loveMessages", JSON.stringify(msgs));
}

export default function MemoriesPage() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [newMemory, setNewMemory] = useState("");
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === MEMORIES_PASSWORD) {
      SoundManager.playSuccess();
      setError(false);
      setMessages(loadMessages());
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

            /* ── Memories vault ── */
            <motion.div
              key="messages"
              className="w-full max-w-2xl flex flex-col gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
            >
              {/* Header */}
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
                <p className="text-white/50 font-serif text-sm">
                  {messages.length === 0 ? "No memories saved yet…" : `${messages.length} saved ${messages.length === 1 ? "memory" : "memories"}`}
                </p>
              </motion.div>

              {/* Add memory button / form */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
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
                        className="font-serif bg-[#ff6eb4]/20 hover:bg-[#ff6eb4]/40 border border-[#ff6eb4]/50 text-[#ff6eb4] hover:text-white rounded-xl px-6 py-3 text-base transition-all"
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
                      className="glass-card rounded-2xl border border-[#ff6eb4]/30 bg-black/50 backdrop-blur-xl p-5 flex flex-col gap-3"
                    >
                      <p className="font-serif text-[#ff6eb4]/80 text-sm text-center">What's on your mind? 💭</p>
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
              </motion.div>

              {/* Empty state */}
              {messages.length === 0 && (
                <motion.div
                  className="text-center text-white/30 font-serif text-lg py-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  Nothing saved yet… add your first memory above 🌸
                </motion.div>
              )}

              {/* Memory cards */}
              <div className="flex flex-col gap-4 pb-4">
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1, duration: 0.6, ease: "easeOut" }}
                    whileHover={{ scale: 1.01, boxShadow: "0 0 30px rgba(255,110,180,0.25)" }}
                    className="glass-card rounded-2xl border border-[#ff6eb4]/20 bg-black/50 backdrop-blur-xl p-5 flex flex-col gap-2 cursor-default transition-shadow"
                  >
                    <p className="font-script text-2xl md:text-3xl text-white leading-relaxed">
                      {msg.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <motion.div
                        className="h-px flex-1 rounded-full"
                        style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.25), transparent)" }}
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                      />
                      <span className="text-[#ff6eb4]/50 font-serif text-xs shrink-0 tracking-wide">
                        {formatDate(msg.date)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div
                className="flex justify-center pb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 + messages.length * 0.1 }}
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
