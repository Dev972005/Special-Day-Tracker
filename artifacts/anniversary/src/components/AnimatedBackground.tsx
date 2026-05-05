import { ReactNode } from "react";
import { FloatingHearts } from "./FloatingHearts";
import { CursorGlow } from "./CursorGlow";
import { MusicToggle } from "./MusicToggle";

export function AnimatedBackground({ children, showHearts = true, count }: { children: ReactNode; showHearts?: boolean; count?: number }) {
  return (
    <div className="relative min-h-[100dvh] w-full bg-animated-gradient text-foreground overflow-hidden">
      {showHearts && <FloatingHearts count={count} />}
      <CursorGlow />
      <div className="fixed top-4 right-4 z-50">
        <MusicToggle />
      </div>
      <main className="relative z-10 h-full w-full min-h-[100dvh]">
        {children}
      </main>
    </div>
  );
}
