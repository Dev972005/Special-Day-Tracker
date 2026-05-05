import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const COLS = 15;
const ROWS = 11;
const GRID: number[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,1,1,0,1,0,1,1,1,0,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,1,1,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,1,1,0,1,0,1,1,1,0,1,0,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,0,1,1,1,1,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const START = { col: 1, row: 1 };
const END   = { col: 13, row: 9 };
const DOORS = [
  { id: 1, col: 3,  row: 1, q: "What year did we first meet?",                        a: ["2017", "17"] },
  { id: 2, col: 9,  row: 1, q: "What is my favorite color?",                           a: ["pink"] },
  { id: 3, col: 5,  row: 3, q: "What's the name of the song that became our song?",    a: ["kesariya"] },
  { id: 4, col: 11, row: 3, q: "What was the first movie we watched together?",        a: ["raazi"] },
  { id: 5, col: 1,  row: 5, q: "What's my nickname for you?",                          a: ["koala"] },
  { id: 6, col: 13, row: 5, q: "What city did we dream of visiting together?",         a: ["paris"] },
  { id: 7, col: 3,  row: 7, q: "What do I always say when you're sad?",               a: ["it will be okay", "okay", "will be okay", "it'll be okay"] },
  { id: 8, col: 9,  row: 7, q: "How many years have we been together?",               a: ["8", "eight"] },
];

const VIEWPORT_COLS = 9;
const VIEWPORT_ROWS = 7;

export default function MazePage() {
  const [, setLocation] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [activeDoor, setActiveDoor] = useState<typeof DOORS[0] | null>(null);
  const [answer, setAnswer] = useState("");
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [sparkles, setSparkles] = useState<{id: number, x: number, y: number, dx: number, dy: number}[]>([]);

  const [visited, setVisited] = useState<number[]>(() => {
    const s = localStorage.getItem("anniversary_maze_visited");
    return s ? JSON.parse(s) : [];
  });

  const [endReached, setEndReached] = useState(false);
  const endReachedRef = useRef(false);
  const completionFiredRef = useRef(false);

  const tilePosRef = useRef(() => {
    const s = localStorage.getItem("anniversary_maze_pos");
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (parsed.col !== undefined && parsed.row !== undefined) {
          return { col: parsed.col, row: parsed.row };
        }
      } catch (e) {}
    }
    return { col: START.col, row: START.row };
  });

  const [currentPos, setCurrentPos] = useState(tilePosRef.current);

  const smoothPosRef = useRef({ x: tilePosRef.current().col, y: tilePosRef.current().row });
  const visitedRef = useRef<number[]>(visited);
  const activeDoorRef = useRef<typeof DOORS[0] | null>(null);
  const trailRef = useRef<{col: number, row: number}[]>([]);
  const requestRef = useRef<number>();
  const lastMoveRef = useRef<number>(0);

  useEffect(() => {
    visitedRef.current = visited;
    localStorage.setItem("anniversary_maze_visited", JSON.stringify(visited));
  }, [visited]);

  useEffect(() => {
    activeDoorRef.current = activeDoor;
  }, [activeDoor]);

  useEffect(() => {
    localStorage.setItem("anniversary_maze_pos", JSON.stringify(currentPos));
  }, [currentPos]);

  useEffect(() => {
    if (!endReached || completionFiredRef.current) return;
    completionFiredRef.current = true;

    const t1 = setTimeout(() => {
      setShowCompletion(true);

      const t2 = setTimeout(() => {
        setIsTransitioning(true);

        const t3 = setTimeout(() => {
          localStorage.setItem("anniversary_progress", "/puzzle");
          setLocation("/puzzle");
        }, 1800);

        return () => clearTimeout(t3);
      }, 2200);

      return () => clearTimeout(t2);
    }, 1000);

    return () => clearTimeout(t1);
  }, [endReached, setLocation]);

  const tryMove = useCallback((dc: number, dr: number) => {
    const now = performance.now();
    if (now - lastMoveRef.current < 140) return;
    if (activeDoorRef.current !== null) return;

    const pos = tilePosRef.current();
    const newCol = pos.col + dc;
    const newRow = pos.row + dr;

    if (newCol < 0 || newCol >= COLS || newRow < 0 || newRow >= ROWS) return;
    if (GRID[newRow][newCol] === 1) return;

    lastMoveRef.current = now;
    tilePosRef.current = () => ({ col: newCol, row: newRow });
    setCurrentPos({ col: newCol, row: newRow });

    trailRef.current = [...trailRef.current.slice(-4), { col: newCol, row: newRow }];

    if (newCol === END.col && newRow === END.row) {
      if (visitedRef.current.length === DOORS.length && !endReachedRef.current) {
        endReachedRef.current = true;
        setEndReached(true);
        SoundManager.playSuccess();
      } else if (visitedRef.current.length < DOORS.length) {
        SoundManager.playError();
      }
      SoundManager.playTone(280, 'sine', 0.04);
      return;
    }

    const door = DOORS.find(d => d.col === newCol && d.row === newRow);
    if (door && !visitedRef.current.includes(door.id)) {
      SoundManager.playTone(600, 'sine', 0.1);
      setActiveDoor(door);
    } else {
      SoundManager.playTone(280, 'sine', 0.04);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeDoorRef.current) return;

      switch (e.key) {
        case "ArrowUp": case "w": case "W": tryMove(0, -1); break;
        case "ArrowDown": case "s": case "S": tryMove(0, 1); break;
        case "ArrowLeft": case "a": case "A": tryMove(-1, 0); break;
        case "ArrowRight": case "d": case "D": tryMove(1, 0); break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tryMove]);

  const touchStartRef = useRef<{x: number, y: number} | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;

    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
      if (Math.abs(dx) > Math.abs(dy)) {
        tryMove(dx > 0 ? 1 : -1, 0);
      } else {
        tryMove(0, dy > 0 ? 1 : -1);
      }
    }
    touchStartRef.current = null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let TILE_SIZE = Math.floor(Math.min((window.innerWidth - 16), (window.innerHeight - 220)) / 7);

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      TILE_SIZE = Math.floor(Math.min((window.innerWidth - 16), (window.innerHeight - 220)) / 7);
      TILE_SIZE = Math.max(44, Math.min(64, TILE_SIZE));
    };

    window.addEventListener("resize", resize);
    resize();

    const render = () => {
      const pos = tilePosRef.current();
      smoothPosRef.current.x += (pos.col - smoothPosRef.current.x) * 0.18;
      smoothPosRef.current.y += (pos.row - smoothPosRef.current.y) * 0.18;

      let cameraX = smoothPosRef.current.x - VIEWPORT_COLS / 2;
      let cameraY = smoothPosRef.current.y - VIEWPORT_ROWS / 2;

      cameraX = Math.max(0, Math.min(COLS - VIEWPORT_COLS, cameraX));
      cameraY = Math.max(0, Math.min(ROWS - VIEWPORT_ROWS, cameraY));

      const cx = canvas.width / 2 - (VIEWPORT_COLS * TILE_SIZE) / 2;
      const cy = canvas.height / 2 - (VIEWPORT_ROWS * TILE_SIZE) / 2;

      ctx.fillStyle = '#06000f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(cx, cy);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const screenX = (c - cameraX) * TILE_SIZE;
          const screenY = (r - cameraY) * TILE_SIZE;

          if (screenX < -TILE_SIZE || screenX > VIEWPORT_COLS * TILE_SIZE + TILE_SIZE ||
              screenY < -TILE_SIZE || screenY > VIEWPORT_ROWS * TILE_SIZE + TILE_SIZE) {
            continue;
          }

          if (GRID[r][c] === 1) {
            ctx.fillStyle = '#1e0040';
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = '#2a0060';
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          } else {
            ctx.fillStyle = '#0d0020';
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = '#110020';
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          }
        }
      }

      {
        const sx = (START.col - cameraX) * TILE_SIZE;
        const sy = (START.row - cameraY) * TILE_SIZE;
        if (sx > -TILE_SIZE && sx < VIEWPORT_COLS * TILE_SIZE + TILE_SIZE &&
            sy > -TILE_SIZE && sy < VIEWPORT_ROWS * TILE_SIZE + TILE_SIZE) {
          ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
          ctx.fillRect(sx + 4, sy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.font = `${TILE_SIZE * 0.45}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🏁', sx + TILE_SIZE / 2, sy + TILE_SIZE / 2);
          ctx.fillStyle = 'rgba(255,215,0,0.7)';
          ctx.font = `bold ${TILE_SIZE * 0.22}px Arial`;
          ctx.fillText('START', sx + TILE_SIZE / 2, sy + TILE_SIZE * 0.82);
        }
      }

      {
        const ex = (END.col - cameraX) * TILE_SIZE;
        const ey = (END.row - cameraY) * TILE_SIZE;
        if (ex > -TILE_SIZE && ex < VIEWPORT_COLS * TILE_SIZE + TILE_SIZE &&
            ey > -TILE_SIZE && ey < VIEWPORT_ROWS * TILE_SIZE + TILE_SIZE) {
          const allDone = visitedRef.current.length === DOORS.length;
          const pulse = Math.sin(Date.now() / 400) * 0.3 + 0.7;
          if (allDone) {
            const grd = ctx.createRadialGradient(
              ex + TILE_SIZE / 2, ey + TILE_SIZE / 2, 0,
              ex + TILE_SIZE / 2, ey + TILE_SIZE / 2, TILE_SIZE * 0.7
            );
            grd.addColorStop(0, `rgba(255,215,0,${pulse * 0.5})`);
            grd.addColorStop(1, 'rgba(255,215,0,0)');
            ctx.fillStyle = grd;
            ctx.fillRect(ex, ey, TILE_SIZE, TILE_SIZE);
            ctx.font = `${TILE_SIZE * 0.5}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🌟', ex + TILE_SIZE / 2, ey + TILE_SIZE / 2);
            ctx.fillStyle = `rgba(255,215,0,${pulse * 0.9})`;
            ctx.font = `bold ${TILE_SIZE * 0.22}px Arial`;
            ctx.fillText('END', ex + TILE_SIZE / 2, ey + TILE_SIZE * 0.82);
          } else {
            ctx.fillStyle = 'rgba(100,100,100,0.2)';
            ctx.fillRect(ex + 4, ey + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            ctx.font = `${TILE_SIZE * 0.45}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(180,180,180,0.5)';
            ctx.fillText('🔒', ex + TILE_SIZE / 2, ey + TILE_SIZE / 2);
            ctx.fillStyle = 'rgba(180,180,180,0.4)';
            ctx.font = `bold ${TILE_SIZE * 0.22}px Arial`;
            ctx.fillText('END', ex + TILE_SIZE / 2, ey + TILE_SIZE * 0.82);
          }
        }
      }

      DOORS.forEach(door => {
        const screenX = (door.col - cameraX) * TILE_SIZE;
        const screenY = (door.row - cameraY) * TILE_SIZE;

        if (screenX < -TILE_SIZE || screenX > VIEWPORT_COLS * TILE_SIZE + TILE_SIZE ||
            screenY < -TILE_SIZE || screenY > VIEWPORT_ROWS * TILE_SIZE + TILE_SIZE) {
          return;
        }

        const isVisited = visitedRef.current.includes(door.id);

        if (!isVisited) {
          const dist = Math.hypot(pos.col - door.col, pos.row - door.row);
          const pulse = Math.sin(Date.now() / 500) * 0.2 + 0.6;

          if (dist <= 1.5) {
            ctx.fillStyle = `rgba(255, 61, 154, ${pulse + 0.2})`;
          } else {
            ctx.fillStyle = `rgba(255, 61, 154, ${pulse})`;
          }

          ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.font = `${TILE_SIZE * 0.5}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🚪', screenX + TILE_SIZE/2, screenY + TILE_SIZE/2);
        } else {
          ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
          ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.font = `${TILE_SIZE * 0.5}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✨', screenX + TILE_SIZE/2, screenY + TILE_SIZE/2);
        }
      });

      trailRef.current.forEach((t, i) => {
        const screenX = (t.col - cameraX) * TILE_SIZE + TILE_SIZE/2;
        const screenY = (t.row - cameraY) * TILE_SIZE + TILE_SIZE/2;
        const alpha = (i + 1) / trailRef.current.length * 0.3;

        const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, TILE_SIZE * 0.4);
        grad.addColorStop(0, `rgba(255, 110, 180, ${alpha})`);
        grad.addColorStop(1, 'rgba(255, 110, 180, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(screenX, screenY, TILE_SIZE * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });

      const playerX = (smoothPosRef.current.x - cameraX) * TILE_SIZE + TILE_SIZE/2;
      const playerY = (smoothPosRef.current.y - cameraY) * TILE_SIZE + TILE_SIZE/2;

      const playerGrad = ctx.createRadialGradient(playerX, playerY, 0, playerX, playerY, TILE_SIZE);
      playerGrad.addColorStop(0, 'rgba(255, 110, 180, 0.5)');
      playerGrad.addColorStop(1, 'rgba(255, 110, 180, 0)');

      ctx.fillStyle = playerGrad;
      ctx.beginPath();
      ctx.arc(playerX, playerY, TILE_SIZE, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `${TILE_SIZE * 0.6}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', playerX, playerY);

      ctx.restore();

      const absolutePlayerX = cx + playerX;
      const absolutePlayerY = cy + playerY;

      const fog = ctx.createRadialGradient(absolutePlayerX, absolutePlayerY, 0, absolutePlayerX, absolutePlayerY, TILE_SIZE * 4.5);
      fog.addColorStop(0, 'rgba(0,0,0,0)');
      fog.addColorStop(0.5, 'rgba(0,0,0,0.15)');
      fog.addColorStop(0.8, 'rgba(0,0,0,0.6)');
      fog.addColorStop(1, 'rgba(0,0,0,0.92)');

      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mapW = 150;
      const mapH = 110;
      const mapX = canvas.width - mapW - 20;
      const mapY = 80;

      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(mapX, mapY, mapW, mapH);

      const mw = mapW / COLS;
      const mh = mapH / ROWS;

      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (GRID[r][c] === 1) {
            ctx.fillRect(mapX + c * mw, mapY + r * mh, mw, mh);
          }
        }
      }

      ctx.fillStyle = 'rgba(255,215,0,0.7)';
      ctx.fillRect(mapX + START.col * mw, mapY + START.row * mh, mw, mh);

      ctx.fillStyle = visitedRef.current.length === DOORS.length ? 'rgba(255,215,0,1)' : 'rgba(160,160,160,0.5)';
      ctx.beginPath();
      ctx.arc(mapX + END.col * mw + mw/2, mapY + END.row * mh + mh/2, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff6eb4';
      ctx.beginPath();
      ctx.arc(mapX + pos.col * mw + mw/2, mapY + pos.row * mh + mh/2, 3, 0, Math.PI*2);
      ctx.fill();

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoor) return;

    const isCorrect = activeDoor.a.some(a => answer.toLowerCase().trim().includes(a.toLowerCase()));

    if (isCorrect) {
      SoundManager.playSuccess();
      setShowSuccess(true);

      const doorId = activeDoor.id;

      setTimeout(() => {
        setVisited(prev => {
          if (prev.includes(doorId)) return prev;
          return [...prev, doorId];
        });
        setActiveDoor(null);
        setAnswer("");
        setShowSuccess(false);
        setShowError(false);

        const newSparkles = Array.from({length: 12}).map((_, i) => ({
          id: Date.now() + i,
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          dx: (Math.random() - 0.5) * 400,
          dy: (Math.random() - 0.5) * 400
        }));
        setSparkles(newSparkles);
      }, 1800);
    } else {
      SoundManager.playError();
      setShowError(true);
      if (modalRef.current) {
        gsap.to(modalRef.current, { keyframes: [{x:-12},{x:12},{x:-8},{x:8},{x:0}], duration: 0.45, ease: "none" });
      }
      setTimeout(() => setShowError(false), 2500);
    }
  };

  return (
    <AnimatedBackground showHearts={false}>
      <div className="absolute inset-0 overflow-hidden touch-none select-none">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />

        <div className="absolute top-0 left-0 w-full p-3 pointer-events-none z-10 flex flex-col items-center justify-center gap-1">
          <h2 className="font-serif text-lg sm:text-xl text-[#ff6eb4] drop-shadow-md">
            Door {visited.length} / 8 Completed
          </h2>
          <div className="flex gap-1.5 mt-1">
            {DOORS.map((d) => (
              <div
                key={d.id}
                className={`w-7 h-7 rounded-sm border flex items-center justify-center transition-all ${visited.includes(d.id) ? 'bg-[#ff6eb4]/30 border-[#ff6eb4]' : 'bg-black/40 border-white/20'}`}
              >
                {visited.includes(d.id) && <span className="text-[10px]">🧩</span>}
              </div>
            ))}
          </div>

          {!endReached && (() => {
            if (visited.length === DOORS.length) {
              const dc = END.col - currentPos.col;
              const dr = END.row - currentPos.row;
              const absDc = Math.abs(dc);
              const absDr = Math.abs(dr);
              let arrows = '';
              if (absDc === 0 && absDr === 0) arrows = '🌟';
              else if (absDr > absDc) arrows = dr > 0 ? '↓' : '↑';
              else if (absDc > absDr) arrows = dc > 0 ? '→' : '←';
              else arrows = `${dr > 0 ? '↓' : '↑'}${dc > 0 ? '→' : '←'}`;
              const dist = Math.round(Math.hypot(dc, dr));
              return (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  className="text-yellow-300 text-sm font-mono mt-0.5 drop-shadow-[0_0_6px_rgba(255,215,0,0.8)]"
                >
                  {arrows} Go to END portal — {dist} steps
                </motion.div>
              );
            }
            const unvisited = DOORS.filter(d => !visited.includes(d.id));
            const nearest = unvisited.reduce((a, b) =>
              Math.hypot(a.col - currentPos.col, a.row - currentPos.row) <=
              Math.hypot(b.col - currentPos.col, b.row - currentPos.row) ? a : b
            );
            const dc = nearest.col - currentPos.col;
            const dr = nearest.row - currentPos.row;
            const absDc = Math.abs(dc);
            const absDr = Math.abs(dr);
            let arrows = '';
            if (absDc === 0 && absDr === 0) arrows = '🚪';
            else if (absDr > absDc) arrows = dr > 0 ? '↓' : '↑';
            else if (absDc > absDr) arrows = dc > 0 ? '→' : '←';
            else arrows = `${dr > 0 ? '↓' : '↑'}${dc > 0 ? '→' : '←'}`;
            const dist = Math.round(Math.hypot(dc, dr));
            return (
              <motion.div
                key={nearest.id}
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-[#c084fc] text-sm font-mono mt-0.5"
              >
                {arrows} Door {nearest.id} — {dist} steps
              </motion.div>
            );
          })()}
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 grid grid-cols-3 gap-2 w-48 md:hidden z-20">
          <div />
          <Button variant="outline" className="glass-card h-12 w-full bg-black/50 border-[#ff6eb4]/50 text-white" onPointerDown={() => tryMove(0, -1)}>↑</Button>
          <div />
          <Button variant="outline" className="glass-card h-12 w-full bg-black/50 border-[#ff6eb4]/50 text-white" onPointerDown={() => tryMove(-1, 0)}>←</Button>
          <Button variant="outline" className="glass-card h-12 w-full bg-black/50 border-[#ff6eb4]/50 text-white" onPointerDown={() => tryMove(0, 1)}>↓</Button>
          <Button variant="outline" className="glass-card h-12 w-full bg-black/50 border-[#ff6eb4]/50 text-white" onPointerDown={() => tryMove(1, 0)}>→</Button>
        </div>

        <AnimatePresence>
          {activeDoor && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card ref={modalRef} className="glass-card max-w-md w-full p-8 flex flex-col gap-6 relative bg-[#1e0040]/80 border-[#ff6eb4]/50 shadow-[0_0_30px_rgba(255,110,180,0.2)]">
                <span className="text-[#ff6eb4] text-sm uppercase tracking-widest text-center">Door {activeDoor.id} of 8</span>
                <h3 className="font-serif text-2xl md:text-3xl text-center text-[#ff6eb4] leading-relaxed">{activeDoor.q}</h3>

                {showSuccess ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-8"
                  >
                    <p className="font-serif text-2xl text-white">You remember us ❤️</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleAnswerSubmit} className="flex flex-col gap-4">
                    <div className="relative">
                      <Input
                        autoFocus
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Your answer..."
                        className="text-center text-lg h-14 bg-black/50 border-[#ff6eb4]/50 text-white focus:ring-[#ff6eb4] focus:border-[#ff6eb4] transition-all"
                      />
                      {showError && (
                        <p className="text-red-400 text-center font-serif text-sm mt-2 absolute -bottom-6 w-full">
                          Idhu kuda theriyadha 😏 Try again
                        </p>
                      )}
                    </div>
                    <Button type="submit" className="h-14 mt-4 bg-[#ff6eb4] hover:bg-[#ff6eb4]/80 text-black font-bold text-lg rounded-xl transition-all shadow-[0_0_15px_rgba(255,110,180,0.5)]">
                      Remember ❤️
                    </Button>
                  </form>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showCompletion && !isTransitioning && (
            <motion.div
              className="fixed inset-0 z-[100] flex items-center justify-center"
              style={{ background: "radial-gradient(ellipse at center, #1a0035 0%, #06000f 100%)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.9, ease: "easeOut" }}
                className="flex flex-col items-center gap-6 px-8 text-center"
              >
                <motion.div
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                  className="text-7xl drop-shadow-[0_0_30px_rgba(255,110,180,0.9)]"
                >
                  ❤️
                </motion.div>
                <h1
                  className="text-4xl md:text-5xl text-[#ff6eb4] drop-shadow-[0_0_20px_rgba(255,110,180,0.6)]"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  All memories collected
                </h1>
                <p className="text-[#c084fc] text-lg font-serif opacity-80">
                  You remembered everything…
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isTransitioning && (
            <motion.div
              className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: 1, scale: 1.06 }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                style={{
                  background: `
                    radial-gradient(ellipse 80% 60% at 50% 50%, rgba(192,132,252,0.35) 0%, transparent 70%),
                    radial-gradient(ellipse 60% 80% at 40% 60%, rgba(255,61,154,0.25) 0%, transparent 65%),
                    #06000f
                  `,
                }}
              />
              {[0, 0.2, 0.4].map((delay, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-[#c084fc]/20"
                  style={{ width: 200 + i * 180, height: 200 + i * 180 }}
                  initial={{ opacity: 0.6, scale: 0.7 }}
                  animate={{ opacity: 0, scale: 2.2 }}
                  transition={{ duration: 1.6, delay, ease: "easeOut", repeat: Infinity }}
                />
              ))}
              <motion.div
                className="relative z-10 flex flex-col items-center gap-4 text-center px-8"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                <p
                  className="text-3xl md:text-4xl text-[#c084fc] drop-shadow-[0_0_24px_rgba(192,132,252,0.8)]"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Unlocking Memory…
                </p>
                <motion.div
                  className="flex gap-2 mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  {[0, 0.15, 0.3].map((d, i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-[#ff6eb4]"
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                      transition={{ duration: 0.9, delay: d, repeat: Infinity, ease: "easeInOut" }}
                    />
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {sparkles.map(s => (
          <motion.div key={s.id}
            className="absolute pointer-events-none text-2xl z-50"
            style={{ left: s.x, top: s.y }}
            initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
            animate={{ opacity: 0, scale: 2, x: s.dx, y: s.dy }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            onAnimationComplete={() => setSparkles(p => p.filter(sp => sp.id !== s.id))}
          >
            ✨
          </motion.div>
        ))}
      </div>
    </AnimatedBackground>
  );
}
