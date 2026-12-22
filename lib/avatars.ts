export type RobotPreset = {
  id: string;
  name: string;
  bg: string;
  body: string;
  accent: string;
  eye: string;
  eyes: "round" | "visor" | "happy" | "cyclops";
  mouth: "smile" | "line" | "grid" | "o";
  antenna: "ball" | "twin" | "bolt" | "none";
};

export const ROBOT_AVATARS: RobotPreset[] = [
  { id: "robot-1",  name: "Nova",  bg: "#2e2a6b", body: "#cac5fe", accent: "#6c5ce7", eye: "#7df9ff", eyes: "round",   mouth: "smile", antenna: "ball" },
  { id: "robot-2",  name: "Pixel", bg: "#17324d", body: "#9fd3ff", accent: "#2b7fff", eye: "#ffd166", eyes: "visor",   mouth: "line",  antenna: "twin" },
  { id: "robot-3",  name: "Rosie", bg: "#4a1d2f", body: "#ffb3c7", accent: "#f75353", eye: "#ffffff", eyes: "happy",   mouth: "smile", antenna: "ball" },
  { id: "robot-4",  name: "Gizmo", bg: "#173d2a", body: "#a8f0c0", accent: "#42c748", eye: "#fff3a3", eyes: "cyclops", mouth: "grid",  antenna: "bolt" },
  { id: "robot-5",  name: "Ember", bg: "#40290f", body: "#ffd59a", accent: "#ff9f1c", eye: "#7df9ff", eyes: "round",   mouth: "o",     antenna: "twin" },
  { id: "robot-6",  name: "Chip",  bg: "#1f1f2b", body: "#e5e7ee", accent: "#8b8fa8", eye: "#f75353", eyes: "visor",   mouth: "grid",  antenna: "none" },
  { id: "robot-7",  name: "Orbit", bg: "#34174d", body: "#e1b3ff", accent: "#a64dff", eye: "#ffffff", eyes: "happy",   mouth: "line",  antenna: "bolt" },
  { id: "robot-8",  name: "Tealy", bg: "#0f3b3b", body: "#9ff2ea", accent: "#14b8a6", eye: "#ff7ad9", eyes: "cyclops", mouth: "smile", antenna: "ball" },
  { id: "robot-9",  name: "Blaze", bg: "#3b1f1f", body: "#ffa89a", accent: "#e8553d", eye: "#ffffff", eyes: "round",   mouth: "grid",  antenna: "none" },
  { id: "robot-10", name: "Echo",  bg: "#1b2a4a", body: "#c9d6ff", accent: "#4f6bff", eye: "#49de50", eyes: "visor",   mouth: "o",     antenna: "ball" },
];

export const isValidAvatar = (id?: string | null): id is string =>
  !!id && ROBOT_AVATARS.some((a) => a.id === id);