import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const MEMORIES_PASSWORD = "2608";

interface SavedMessage {
  message: string;
  date?: string;
}

function loadMessages(): SavedMessage[] {
  try {
    const raw = localStorage.getItem("loveMessages");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function MemoriesPage() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const messages = loadMessages();

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === MEMORIES_PASSWORD) {
      SoundManager.playSuccess();
      setError(false);
      setUnlocked(true);
    } else {
      SoundManager.playError();
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
      setPassword("");
    }
  };

  return (
    <AnimatedBackground showHearts={unlocked} count={20}>
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 md:p-8">
        <AnimatePresence mode="wait">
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
                        Wrong password try again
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
            <motion.div
              key="messages"
              className="w-full max-w-2xl flex flex-col gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
            >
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
                  {messages.length === 0 ? "No memories saved yet…" : `${messages.length} saved memories`}
                </p>
              </motion.div>

              {messages.length === 0 && (
                <motion.div
                  className="text-center text-white/30 font-serif text-lg py-16"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  No saved memories yet…
                </motion.div>
              )}

              <div className="flex flex-col gap-5">
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.12, duration: 0.6, ease: "easeOut" }}
                    whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(255,110,180,0.3)" }}
                    className="glass-card rounded-2xl border border-[#ff6eb4]/20 bg-black/50 backdrop-blur-xl p-6 flex flex-col gap-3 cursor-default transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[#ff6eb4] font-serif text-sm opacity-60 shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <p className="font-script text-2xl md:text-3xl text-white leading-relaxed">
                        {msg.message}
                      </p>
                    </div>
                    <motion.div
                      className="h-px w-full rounded-full"
                      style={{ background: "linear-gradient(90deg, transparent, rgba(255,110,180,0.3), transparent)" }}
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                    />
                  </motion.div>
                ))}
              </div>

              <motion.div className="flex justify-center pb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + messages.length * 0.12 }}>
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
