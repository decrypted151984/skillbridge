"use client";

import dynamic from "next/dynamic";

const InterviewerRobot = dynamic(() => import("@/components/Robot3D"), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});

export default InterviewerRobot;