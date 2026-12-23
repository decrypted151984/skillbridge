"use client";

import Image from "next/image";

type RobotMood = "idle" | "speaking" | "listening" | "connecting";

interface Props {
  mood?: RobotMood;
  waveKey?: number;
  className?: string;
  fallback?: React.ReactNode;
}

// Orange robot chosen by Sandeep, replacing the 3D robot everywhere:
// interview call screen, floating helper and hero.
const InterviewerRobot = ({ mood = "idle", waveKey = 0, className = "" }: Props) => {
  return (
    <div className={`orange-robot-wrap ${className}`} aria-label="SkillBridge AI interviewer robot">
      <div key={waveKey} className={`orange-robot orange-robot--${mood}`}>
        <Image
          src="/orange-robot.png"
          alt="Orange SkillBridge robot waving"
          width={312}
          height={335}
          priority
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
      {mood === "speaking" && (
        <div className="orange-robot__bars" aria-hidden="true">
          <span /><span /><span /><span /><span />
        </div>
      )}
    </div>
  );
};

export default InterviewerRobot;
