import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const QUESTIONS = [
  "Something I do that makes you smile",
  "A habit of mine you secretly love",
  "A memory only we share",
  "What you wish I knew",
  "Something that reminds you of me",
  "A song that feels like us",
  "A dream you have for us",
  "One word to describe me"
];

export interface AnswerSet {
  id: number;
  date: string;
  answers: { question: string; answer: string }[];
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

function appendSet(set: AnswerSet) {
  const existing = loadSets();
  localStorage.setItem(
    "anniversary_private_sets",
    JSON.stringify([...existing, set])
  );
}

export default function PrivatePage() {
  const [, setLocation] = useLocation();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    SoundManager.playSuccess();

    const existingSets = loadSets();
    const newSet: AnswerSet = {
      id: existingSets.length + 1,
      date: new Date().toISOString(),
      answers: QUESTIONS.map((q, i) => ({
        question: q,
        answer: (answers[i] || "").trim(),
      })),
    };

    appendSet(newSet);
    localStorage.setItem("anniversary_private_answers", JSON.stringify(answers));
    localStorage.setItem("anniversary_progress", "/ending");

    setSubmitted(true);
    setTimeout(() => setLocation("/ending"), 3000);
  };

  return (
    <AnimatedBackground>
      <div className="min-h-[100dvh] flex flex-col items-center py-12 px-4">
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form"
              className="w-full max-w-2xl flex flex-col gap-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
            >
              <div className="text-center space-y-2">
                <h1 className="font-serif text-3xl md:text-5xl text-primary drop-shadow-md">
                  Tell me 8 things about me…
                </h1>
                <p className="font-script text-2xl text-primary/70">Only for my eyes 🤫</p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {QUESTIONS.map((q, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="glass-card p-4 flex flex-col gap-3">
                      <label className="font-serif text-lg text-primary/90">
                        {i + 1}. {q}
                      </label>
                      <Input
                        value={answers[i] || ""}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [i]: e.target.value }))
                        }
                        className="bg-background/20 border-primary/20 focus-visible:ring-primary focus-visible:border-primary font-script text-xl"
                        placeholder="Type here..."
                        required
                      />
                    </Card>
                  </motion.div>
                ))}

                <Button
                  type="submit"
                  className="h-16 mt-4 text-2xl font-serif bg-primary/20 hover:bg-primary border border-primary text-primary hover:text-black transition-all glow-pulse"
                >
                  Save… 🤫
                </Button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              className="flex flex-col items-center justify-center flex-1 h-[80vh] gap-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="text-8xl text-primary"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                ❤️
              </motion.div>
              <h2
                className="font-serif text-3xl md:text-4xl text-center text-primary"
                style={{ textShadow: "0 0 15px rgba(255,110,180,0.5)" }}
              >
                Saved… I'll keep this with me
              </h2>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AnimatedBackground>
  );
}
