"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export type RobotMood = "idle" | "connecting" | "listening" | "speaking";

interface RobotProps {
  mood?: RobotMood;
  waveKey?: number; // change this number to make the robot wave
  className?: string;
  fallback?: ReactNode; // shown if the browser has no WebGL
}

const BODY = "#eaf3ff";
const ACCENT = "#1463e6";
const FACE = "#0b2a6b";
const GLOW = "#56deff";
const WAVE_TIME = 2.2;
const BAR_X = [-0.28, -0.14, 0, 0.14, 0.28];

const damp = THREE.MathUtils.damp;

const hasWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
};

const RobotModel = ({ mood, waveKey }: { mood: RobotMood; waveKey: number }) => {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);
  const antennaTip = useRef<THREE.Mesh>(null);
  const chestLight = useRef<THREE.Mesh>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]);

  const gl = useThree((s) => s.gl);
  const pointer = useRef({ x: 0, y: 0 });
  const waveRequested = useRef(false);
  const waveStart = useRef<number | null>(null);
  const nextBlink = useRef(2);
  const blinkUntil = useRef(0);

  // wave whenever waveKey changes (also once on mount)
  useEffect(() => {
    waveRequested.current = true;
  }, [waveKey]);

  // head follows the mouse anywhere on the page
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 3;
      pointer.current.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth / 2), -1, 1);
      pointer.current.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight / 2), -1, 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speaking = mood === "speaking";
    const listening = mood === "listening";
    const connecting = mood === "connecting";

    // floating + gentle sway
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.5) * 0.08;
      root.current.rotation.y = Math.sin(t * 0.6) * 0.08;
    }

    // head tracking
    if (head.current) {
      const ty = pointer.current.x * 0.6 + (connecting ? Math.sin(t * 2.5) * 0.5 : 0);
      const tx =
        pointer.current.y * 0.35 +
        (listening ? 0.08 : 0) +
        (speaking ? Math.sin(t * 6) * 0.04 : 0);
      const tz = listening ? Math.sin(t * 0.8) * 0.06 : 0;
      head.current.rotation.y = damp(head.current.rotation.y, ty, 6, delta);
      head.current.rotation.x = damp(head.current.rotation.x, tx, 6, delta);
      head.current.rotation.z = damp(head.current.rotation.z, tz, 4, delta);
    }

    // blinking
    if (t > nextBlink.current) {
      blinkUntil.current = t + 0.14;
      nextBlink.current = t + 2 + Math.random() * 3;
    }
    const blinking = t < blinkUntil.current;
    const eyeTarget = blinking ? 0.12 : 1.3 * (speaking ? 1 + Math.sin(t * 14) * 0.08 : 1);
    const eyeGlow = speaking
      ? 1.7 + Math.sin(t * 12) * 0.6
      : connecting
        ? (Math.sin(t * 6) > 0 ? 1.7 : 0.3)
        : 1.2;

    [leftEye.current, rightEye.current].forEach((eye) => {
      if (!eye) return;
      eye.scale.y = damp(eye.scale.y, eyeTarget, 30, delta);
      (eye.material as THREE.MeshStandardMaterial).emissiveIntensity = eyeGlow;
    });

    // antenna light
    if (antennaTip.current) {
      const pulse = speaking
        ? 1 + Math.sin(t * 12) * 0.25
        : connecting
          ? (Math.sin(t * 6) > 0 ? 1.2 : 0.7)
          : 1 + Math.sin(t * 2) * 0.08;
      antennaTip.current.scale.setScalar(pulse);
      (antennaTip.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        speaking ? 2 : 1 + Math.sin(t * 2) * 0.3;
    }

    // chest light
    if (chestLight.current) {
      (chestLight.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        1 + Math.sin(t * 2) * 0.5;
    }

    // voice-bar mouth
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const target = speaking
        ? 0.6 + Math.abs(Math.sin(t * 11 + i * 1.7)) * 1.8
        : listening
          ? 0.5 + (Math.sin(t * 2 + i) * 0.5 + 0.5) * 0.4
          : 0.45;
      bar.scale.y = damp(bar.scale.y, target, 25, delta);
    });

    // wave (right arm)
    if (waveRequested.current) {
      waveStart.current = t;
      waveRequested.current = false;
    }
    let k = 0;
    let wt = 0;
    if (waveStart.current !== null) {
      wt = t - waveStart.current;
      if (wt > WAVE_TIME) {
        waveStart.current = null;
      } else {
        k = Math.min(1, wt / 0.3, (WAVE_TIME - wt) / 0.3);
      }
    }
    if (rightArm.current) {
      const rest = 0.12 + Math.sin(t * 1.5 + 1) * 0.03;
      const raised = 2.5 + Math.sin(wt * 13) * 0.3;
      rightArm.current.rotation.z = THREE.MathUtils.lerp(rest, raised, k);
    }

    // left arm gestures a little while talking
    if (leftArm.current) {
      const target = speaking
        ? -0.2 - (Math.sin(t * 3) * 0.5 + 0.5) * 0.4
        : -0.12 - Math.sin(t * 1.5) * 0.03;
      leftArm.current.rotation.z = damp(leftArm.current.rotation.z, target, 8, delta);
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      <group ref={root}>
        {/* body */}
        <RoundedBox args={[1.15, 1.0, 0.85]} radius={0.28} smoothness={4} position={[0, -0.95, 0]}>
          <meshStandardMaterial color={BODY} roughness={0.45} metalness={0.15} />
        </RoundedBox>
        <RoundedBox args={[0.55, 0.3, 0.06]} radius={0.08} position={[0, -0.9, 0.44]}>
          <meshStandardMaterial color={FACE} />
        </RoundedBox>
        <mesh ref={chestLight} position={[0, -0.9, 0.49]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={1} toneMapped={false} />
        </mesh>

        {/* neck */}
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.25, 16]} />
          <meshStandardMaterial color={ACCENT} roughness={0.5} />
        </mesh>

        {/* arms */}
        <group ref={rightArm} position={[0.72, -0.62, 0]}>
          <mesh position={[0, -0.32, 0]}>
            <capsuleGeometry args={[0.11, 0.42, 6, 12]} />
            <meshStandardMaterial color={BODY} roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, -0.68, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={ACCENT} roughness={0.5} />
          </mesh>
        </group>
        <group ref={leftArm} position={[-0.72, -0.62, 0]}>
          <mesh position={[0, -0.32, 0]}>
            <capsuleGeometry args={[0.11, 0.42, 6, 12]} />
            <meshStandardMaterial color={BODY} roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, -0.68, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={ACCENT} roughness={0.5} />
          </mesh>
        </group>

        {/* head */}
        <group ref={head} position={[0, 0.35, 0]}>
          <RoundedBox args={[1.7, 1.25, 1.2]} radius={0.38} smoothness={4}>
            <meshStandardMaterial color={BODY} roughness={0.4} metalness={0.15} />
          </RoundedBox>

          {/* face screen */}
          <RoundedBox args={[1.4, 0.9, 0.1]} radius={0.22} position={[0, 0, 0.6]}>
            <meshStandardMaterial color={FACE} roughness={0.2} />
          </RoundedBox>

          {/* eyes */}
          <mesh ref={leftEye} position={[-0.34, 0.14, 0.68]} scale={[1, 1.3, 0.4]}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial color={GLOW} emissive={GLOW} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          <mesh ref={rightEye} position={[0.34, 0.14, 0.68]} scale={[1, 1.3, 0.4]}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial color={GLOW} emissive={GLOW} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>

          {/* voice-bar mouth */}
          {BAR_X.map((x, i) => (
            <mesh
              key={x}
              ref={(el) => {
                bars.current[i] = el;
              }}
              position={[x, -0.24, 0.68]}
            >
              <boxGeometry args={[0.07, 0.08, 0.04]} />
              <meshStandardMaterial color={GLOW} emissive={GLOW} emissiveIntensity={1.2} toneMapped={false} />
            </mesh>
          ))}

          {/* ears */}
          <mesh position={[-0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.2, 24]} />
            <meshStandardMaterial color={ACCENT} roughness={0.5} />
          </mesh>
          <mesh position={[0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.2, 24]} />
            <meshStandardMaterial color={ACCENT} roughness={0.5} />
          </mesh>

          {/* antenna */}
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
            <meshStandardMaterial color={ACCENT} />
          </mesh>
          <mesh ref={antennaTip} position={[0, 1.02, 0]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={1} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const Robot3D = ({ mood = "idle", waveKey = 0, className = "", fallback = null }: RobotProps) => {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  if (webgl === null) return <div className={className} />;
  if (!webgl) return <>{fallback}</>;

  return (
    <div className={`relative ${className}`}>
      {/* soft glow behind the robot */}
      <div
        className="pointer-events-none absolute inset-[12%] rounded-full blur-2xl"
        style={{ background: "radial-gradient(circle, rgb(202 197 254 / 0.35), transparent 70%)" }}
      />
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.1, 7], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <hemisphereLight args={["#eaf6ff", "#0241aa", 0.65]} />
        <directionalLight position={[3, 4, 5]} intensity={1.8} />
        <pointLight position={[-3, 1, 3]} intensity={30} color="#3eabe4" />
        <RobotModel mood={mood} waveKey={waveKey} />
      </Canvas>
    </div>
  );
};

export default Robot3D;