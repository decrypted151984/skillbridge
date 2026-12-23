"use client";

import Image from "next/image";
import { useRef } from "react";

const HeroRobot = () => {
  const tiltRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };

  const handleLeave = () => {
    if (tiltRef.current) tiltRef.current.style.transform = "";
  };

  return (
    <div
      className="relative max-sm:hidden"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="robot-glow" />
      <div ref={tiltRef} className="robot-tilt relative">
        <div className="robot-float">
          <Image
            src="/orange-robot.png"
            alt="Orange SkillBridge robot"
            width={400}
            height={400}
            priority
          />
        </div>
      </div>
      <div className="robot-shadow" />
    </div>
  );
};

export default HeroRobot;