"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import InterviewerRobot from "@/components/InterviewerRobot";

const greetings: { match: RegExp; text: string }[] = [
  { match: /^\/$/, text: "Hi! Ready for a mock interview?" },
  { match: /^\/sign-in/, text: "Welcome back! Sign in to keep practicing." },
  { match: /^\/sign-up/, text: "New here? Create an account to start." },
  { match: /^\/forgot-password/, text: "No worries, we'll get you back in." },
  { match: /^\/profile/, text: "Make it yours. Pick an avatar!" },
  { match: /^\/interview\/[^/]+\/feedback/, text: "Nice work! Let's review your feedback." },
];

const tips = [
  "Tip: use the STAR method for behavioral answers.",
  "Tip: pause for a second before you answer.",
  "Tip: speak slowly and clearly.",
  "Tip: give one concrete example per answer.",
  "Tip: ask a question at the end of the interview.",
];

// pages where the big interviewer robot is already on screen
const CALL_PAGE = /^\/interview(\/[^/]+)?\/?$/;

const FloatingRobot = () => {
  const pathname = usePathname();

  const [enabled, setEnabled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [waveKey, setWaveKey] = useState(0);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipIndex = useRef(0);

  const say = useCallback((text: string) => {
    setBubble(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setBubble(null), 5000);
  }, []);

  // on mount: respect reduced-motion and the saved "hidden" choice
  useEffect(() => {
    setEnabled(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      setHidden(localStorage.getItem("robot-hidden") === "1");
    } catch {}
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // greet on every page change
  useEffect(() => {
    if (!enabled || hidden) return;
    const text = greetings.find((g) => g.match.test(pathname))?.text ?? "Let's practice!";
    say(text);
    setWaveKey((k) => k + 1);
  }, [pathname, enabled, hidden, say]);

  const hide = () => {
    setHidden(true);
    setBubble(null);
    try {
      localStorage.setItem("robot-hidden", "1");
    } catch {}
  };

  const show = () => {
    setHidden(false);
    try {
      localStorage.removeItem("robot-hidden");
    } catch {}
  };

  const onPoke = () => {
    setWaveKey((k) => k + 1);
    say(tips[tipIndex.current++ % tips.length]);
  };

  if (!enabled || CALL_PAGE.test(pathname)) return null;

  if (hidden) {
    return (
      <button
        type="button"
        onClick={show}
        aria-label="Show AI interviewer"
        className="fixed bottom-4 right-4 z-40 hidden size-12 cursor-pointer items-center justify-center rounded-full bg-[#0258df] text-sm font-bold text-white shadow-lg sm:flex"
      >
        AI
      </button>
    );
  }

  return (
    <div className="group fixed bottom-2 right-4 z-40 hidden h-[230px] w-[190px] sm:block">
      {bubble && (
        <div className="animate-fadeIn absolute right-[165px] top-6 w-52 rounded-2xl rounded-br-sm border border-[#b2e2ff] bg-white text-[#101828] px-4 py-3 shadow-lg">
          <p className="text-sm">{bubble}</p>
        </div>
      )}

      <button
        type="button"
        onClick={hide}
        aria-label="Hide robot"
        className="absolute right-1 top-1 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-white text-[#0258df] shadow opacity-0 transition-opacity group-hover:opacity-100"
      >
        <X size={14} />
      </button>

      <button
        type="button"
        onClick={onPoke}
        aria-label="Wave at the AI interviewer"
        className="block h-full w-full cursor-pointer"
      >
        <InterviewerRobot
          mood={bubble ? "speaking" : "idle"}
          waveKey={waveKey}
          className="h-full w-full"
        />
      </button>
    </div>
  );
};

export default FloatingRobot;