"use client";

import { useEffect, useRef } from "react";

// fixed positions (not random) so server and client render the same thing
const cells = [
  { col: 2,  row: 1, delay: 0,   dur: 6 },
  { col: 5,  row: 3, delay: 2,   dur: 7 },
  { col: 8,  row: 0, delay: 4,   dur: 5 },
  { col: 11, row: 4, delay: 1,   dur: 8 },
  { col: 14, row: 2, delay: 3,   dur: 6 },
  { col: 17, row: 5, delay: 5,   dur: 7 },
  { col: 20, row: 1, delay: 2.5, dur: 9 },
  { col: 23, row: 3, delay: 0.5, dur: 6 },
  { col: 26, row: 6, delay: 4.5, dur: 8 },
  { col: 3,  row: 8, delay: 1.5, dur: 7 },
  { col: 9,  row: 10, delay: 3.5, dur: 6 },
  { col: 15, row: 9, delay: 0,   dur: 9 },
  { col: 21, row: 11, delay: 2,  dur: 7 },
];

const sparkles = [
  { left: "8%",  top: "12%", delay: 0,   dur: 4 },
  { left: "22%", top: "40%", delay: 1.2, dur: 5 },
  { left: "38%", top: "8%",  delay: 2.4, dur: 4.5 },
  { left: "55%", top: "28%", delay: 0.6, dur: 6 },
  { left: "70%", top: "10%", delay: 3,   dur: 5 },
  { left: "85%", top: "35%", delay: 1.8, dur: 4 },
  { left: "15%", top: "70%", delay: 2.8, dur: 5.5 },
  { left: "48%", top: "65%", delay: 0.3, dur: 6 },
  { left: "78%", top: "75%", delay: 3.6, dur: 4.5 },
  { left: "92%", top: "88%", delay: 1,   dur: 5 },
];

const streaks = [
  { left: "0%",  top: "5%",  delay: 2,  dur: 14 },
  { left: "10%", top: "30%", delay: 7,  dur: 18 },
  { left: "-5%", top: "55%", delay: 11, dur: 16 },
];

const BackgroundFX = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      el.style.setProperty("--mx", `${e.clientX}px`);
      el.style.setProperty("--my", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div ref={ref} className="bg-fx" aria-hidden>
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <div className="bg-grid" />

      {cells.map((c, i) => (
        <span
          key={i}
          className="bg-cell"
          style={{
            left: c.col * 64,
            top: c.row * 64,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.dur}s`,
          }}
        />
      ))}

      {sparkles.map((s, i) => (
        <span
          key={i}
          className="bg-sparkle"
          style={{
            left: s.left,
            top: s.top,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}

      {streaks.map((s, i) => (
        <span
          key={i}
          className="bg-streak"
          style={{
            left: s.left,
            top: s.top,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}

      <div className="bg-scan" />
      <div className="bg-spotlight" />
    </div>
  );
};

export default BackgroundFX;