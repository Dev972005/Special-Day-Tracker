import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [savedRoute, setSavedRoute] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const progress = localStorage.getItem("anniversary_progress");
    if (progress && progress !== "/") {
      setHasProgress(true);
      setSavedRoute(progress);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.toLowerCase() === "ashlopr" && password === "2126") {
      SoundManager.playSuccess();
      setIsLeaving(true);
      setTimeout(() => {
        localStorage.setItem("anniversary_progress", "/reveal");
        setLocation("/reveal");
      }, 1500);
    } else {
      SoundManager.playError();
      setError(true);
      if (cardRef.current) {
        gsap.to(cardRef.current, {
          x: [-10, 10, -10, 10, 0],
          duration: 0.4,
          ease: "power2.inOut"
        });
      }
      setTimeout(() => setError(false), 2000);
    }
  };

  const handleContinue = () => {
    SoundManager.playClick();
    setIsLeaving(true);
    setTimeout(() => {
      setLocation(savedRoute);
    }, 1500);
  };

  return (
    <AnimatedBackground>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="flex items-center justify-center min-h-[100dvh] w-full p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          >
            <Card ref={cardRef} className="glass-card w-full max-w-md p-8 flex flex-col items-center gap-6 relative overflow-hidden">
              <motion.h1
                className="font-script text-5xl md:text-6xl text-primary text-center tracking-wide"
                style={{ textShadow: "0 0 20px rgba(255, 110, 180, 0.5)" }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                For You, Always ❤️
              </motion.h1>

              <form onSubmit={handleLogin} className="w-full flex flex-col gap-4 mt-4 relative z-10">
                <div className="flex flex-col gap-2">
                  <Input
                    type="text"
                    placeholder="Username"
                    value={username}
                    autoComplete="username"
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-background/30 border-primary/30 focus-visible:ring-primary focus-visible:border-primary text-lg h-12 text-center transition-all duration-300"
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    autoComplete="current-password"
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-background/30 border-primary/30 focus-visible:ring-primary focus-visible:border-primary text-lg h-12 text-center transition-all duration-300"
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-destructive font-serif text-center text-lg mt-2"
                      style={{ textShadow: "0 0 10px rgba(255, 0, 0, 0.5)" }}
                    >
                      Hmm… try again 😌
                    </motion.p>
                  )}
                </AnimatePresence>

                <Button
                  type="submit"
                  className="h-14 text-xl font-serif bg-primary/20 hover:bg-primary/40 border border-primary/50 text-primary-foreground mt-4 relative overflow-hidden group"
                >
                  <motion.div
                    className="absolute inset-0 bg-primary/20"
                    animate={{ opacity: [0, 0.5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <span className="relative z-10">Enter Our World</span>
                </Button>
              </form>

              {hasProgress && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="w-full"
                >
                  <Button
                    variant="ghost"
                    onClick={handleContinue}
                    className="w-full font-serif text-primary/70 hover:text-primary text-sm"
                  >
                    Continue where you left off →
                  </Button>
                </motion.div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLeaving && (
          <motion.div
            className="fixed inset-0 bg-black z-50 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              className="text-7xl text-primary"
              animate={{ scale: [1, 1.5, 1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              ❤️
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
