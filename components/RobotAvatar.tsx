import { ROBOT_AVATARS, type RobotPreset } from "@/lib/avatars";

const FACE = "#0d0e1a";

const Antenna = ({ type, color }: { type: RobotPreset["antenna"]; color: string }) => {
  switch (type) {
    case "ball":
      return (
        <>
          <line x1="50" y1="25" x2="50" y2="13" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="11" r="4.5" fill={color} />
        </>
      );
    case "twin":
      return (
        <>
          <line x1="42" y1="25" x2="36" y2="13" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="35" cy="11" r="3.5" fill={color} />
          <line x1="58" y1="25" x2="64" y2="13" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="65" cy="11" r="3.5" fill={color} />
        </>
      );
    case "bolt":
      return <polygon points="53,4 44,16 50,16 46,28 57,13 51,13" fill={color} />;
    default:
      return null;
  }
};

const Eyes = ({ type, color }: { type: RobotPreset["eyes"]; color: string }) => {
  switch (type) {
    case "visor":
      return <rect x="35" y="42" width="30" height="8" rx="4" fill={color} />;
    case "happy":
      return (
        <>
          <path d="M35 49 Q40.5 41 46 49" stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M54 49 Q59.5 41 65 49" stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      );
    case "cyclops":
      return (
        <>
          <circle cx="50" cy="46" r="7" fill={color} />
          <circle cx="50" cy="46" r="3" fill={FACE} />
        </>
      );
    default:
      return (
        <>
          <circle cx="40.5" cy="46" r="4.5" fill={color} />
          <circle cx="59.5" cy="46" r="4.5" fill={color} />
        </>
      );
  }
};

const Mouth = ({ type, color }: { type: RobotPreset["mouth"]; color: string }) => {
  switch (type) {
    case "line":
      return <rect x="43" y="55.5" width="14" height="3" rx="1.5" fill={color} />;
    case "grid":
      return (
        <>
          <rect x="41" y="55" width="4" height="4" rx="1" fill={color} />
          <rect x="48" y="55" width="4" height="4" rx="1" fill={color} />
          <rect x="55" y="55" width="4" height="4" rx="1" fill={color} />
        </>
      );
    case "o":
      return <circle cx="50" cy="57" r="2.8" stroke={color} strokeWidth="2" fill="none" />;
    default:
      return <path d="M43 56 Q50 61 57 56" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  }
};

interface RobotAvatarProps {
  id?: string | null;
  size?: number;
  className?: string;
}

const RobotAvatar = ({ id, size = 40, className = "" }: RobotAvatarProps) => {
  const p = ROBOT_AVATARS.find((a) => a.id === id) ?? ROBOT_AVATARS[0];

  return (
    <span
      className={`block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label={`${p.name} robot avatar`}>
        <rect width="100" height="100" fill={p.bg} />

        <Antenna type={p.antenna} color={p.accent} />

        {/* shoulders */}
        <rect x="26" y="72" width="48" height="34" rx="16" fill={p.accent} />
        <circle cx="50" cy="88" r="3" fill={p.eye} />

        {/* ears */}
        <rect x="15" y="44" width="8" height="16" rx="3" fill={p.accent} />
        <rect x="77" y="44" width="8" height="16" rx="3" fill={p.accent} />

        {/* head */}
        <rect x="22" y="24" width="56" height="50" rx="16" fill={p.body} />
        <rect x="30" y="27" width="14" height="4" rx="2" fill="#fff" opacity="0.35" />

        {/* face plate */}
        <rect x="29" y="33" width="42" height="30" rx="10" fill={FACE} />
        <Eyes type={p.eyes} color={p.eye} />
        <Mouth type={p.mouth} color={p.eye} />
      </svg>
    </span>
  );
};

export default RobotAvatar;