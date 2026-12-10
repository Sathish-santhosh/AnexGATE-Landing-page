'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls, Html, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export type HeroLensMode = 'fabric' | 'sdwan' | 'defense';

interface NodeMeta {
  pos: [number, number, number];
  label: string;
  role: string;
  color: string;
  size: number;
}

const NETWORK_NODES: NodeMeta[] = [
  { pos: [0, 0, 0], label: 'USG Core Gateway', role: 'Deep Inspection + IPS', color: '#1D4ED8', size: 0.38 },
  { pos: [-2.5, 1.15, -0.45], label: 'ACE Branch North', role: 'SD-WAN + LTE SIM', color: '#3B82F6', size: 0.18 },
  { pos: [2.55, 1.2, -0.35], label: 'AnexConnect NMS', role: 'Cloud Fleet Control', color: '#8B5CF6', size: 0.19 },
  { pos: [-2.15, -1.25, 0.9], label: 'VPN Concentrator', role: 'IPsec / SSL Hub', color: '#8B5CF6', size: 0.18 },
  { pos: [2.2, -1.15, 0.85], label: 'OT / SCADA Edge', role: 'Isolated Plant Zone', color: '#E11D48', size: 0.18 },
  { pos: [0.1, 2.2, 0.4], label: 'AnexHub ZTD', role: 'Zero-Touch Onboarding', color: '#10B981', size: 0.17 },
  { pos: [-0.05, -2.05, -0.65], label: 'AnexSPOT AAA', role: 'Guest Wi-Fi Portal', color: '#10B981', size: 0.17 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 5],
  [2, 4],
  [1, 3],
  [2, 5],
];

function NetworkGraphScene({ mode }: { mode: HeroLensMode }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreWireRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const primaryRingColor =
    mode === 'defense' ? '#E11D48' : mode === 'sdwan' ? '#10B981' : '#8B5CF6';
  const secondaryRingColor =
    mode === 'defense' ? '#8B5CF6' : mode === 'sdwan' ? '#3B82F6' : '#1D4ED8';

  const packets = useMemo(
    () =>
      EDGES.map(([a, b], idx) => ({
        start: new THREE.Vector3(...NETWORK_NODES[a].pos),
        end: new THREE.Vector3(...NETWORK_NODES[b].pos),
        speed: mode === 'sdwan' ? 0.42 + (idx % 3) * 0.12 : 0.28 + (idx % 3) * 0.1,
        offset: idx * 0.17,
        color:
          mode === 'defense'
            ? idx % 2 === 0
              ? '#E11D48'
              : '#3B82F6'
            : mode === 'sdwan'
            ? idx % 2 === 0
              ? '#10B981'
              : '#3B82F6'
            : idx % 4 === 0
            ? '#10B981'
            : idx % 3 === 0
            ? '#8B5CF6'
            : '#3B82F6',
      })),
    [mode]
  );

  useFrame((state, delta) => {
    const rotSpeed = mode === 'sdwan' ? 0.12 : 0.08;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * rotSpeed;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.14,
        0.04
      );
    }
    if (coreWireRef.current) {
      coreWireRef.current.rotation.y -= delta * 0.35;
      coreWireRef.current.rotation.z += delta * 0.15;
    }
    if (ringARef.current) ringARef.current.rotation.z += delta * 0.28;
    if (ringBRef.current) ringBRef.current.rotation.x -= delta * 0.22;
    if (ringCRef.current) ringCRef.current.rotation.y += delta * 0.19;

    const t = state.clock.getElapsedTime();
    packets.forEach((p, i) => {
      const mesh = packetRefs.current[i];
      if (!mesh) return;
      const alpha = (t * p.speed + p.offset) % 1;
      mesh.position.lerpVectors(p.start, p.end, alpha);
    });
  });

  return (
    <group ref={groupRef}>
      {/* Atmospheric Orbital Field */}
      <Sparkles count={48} scale={6.5} size={1.6} speed={0.25} opacity={0.45} color={secondaryRingColor} />

      {/* Outer Crystalline Shield Cage around Core */}
      <mesh ref={coreWireRef}>
        <icosahedronGeometry args={[0.56, 1]} />
        <meshBasicMaterial color={secondaryRingColor} wireframe transparent opacity={0.34} />
      </mesh>

      {/* Enterprise Nodes */}
      {NETWORK_NODES.map((node, idx) => {
        const isHovered = hoveredIndex === idx;
        const highlighted =
          (mode === 'sdwan' && (idx === 1 || idx === 2 || idx === 5)) ||
          (mode === 'defense' && (idx === 0 || idx === 4));
        return (
          <group key={node.label} position={node.pos}>
            <mesh
              onPointerOver={() => setHoveredIndex(idx)}
              onPointerOut={() => setHoveredIndex(null)}
            >
              <octahedronGeometry args={[isHovered ? node.size * 1.28 : highlighted ? node.size * 1.15 : node.size, 1]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={isHovered ? 2.1 : highlighted ? 1.5 : idx === 0 ? 1.25 : 0.7}
                roughness={0.2}
                metalness={0.75}
              />
            </mesh>
            {(isHovered || idx === 0) && (
              <Html distanceFactor={8} position={[0, node.size + 0.28, 0]} center>
                <div className="pointer-events-none px-2.5 py-1 rounded-lg bg-[#050811]/95 border border-white/20 text-[10px] font-mono whitespace-nowrap shadow-xl">
                  <span className="text-white font-bold block">{node.label}</span>
                  <span className="text-[#3B82F6]">{node.role}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Triple Orthogonal Gyroscopic Shield Rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.3, 0.25, 0]}>
        <torusGeometry args={[0.82, 0.016, 12, 72]} />
        <meshStandardMaterial color={primaryRingColor} emissive={primaryRingColor} emissiveIntensity={1.1} />
      </mesh>
      <mesh ref={ringBRef} rotation={[0.65, Math.PI / 3, 0]}>
        <torusGeometry args={[1.18, 0.012, 12, 72]} />
        <meshStandardMaterial color={secondaryRingColor} emissive={secondaryRingColor} emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={ringCRef} rotation={[-0.4, 0.2, Math.PI / 4]}>
        <torusGeometry args={[2.85, 0.008, 8, 96]} />
        <meshBasicMaterial color="#3B82F6" transparent opacity={0.18} />
      </mesh>

      {/* Encrypted Conduits */}
      {EDGES.map(([a, b], idx) => (
        <Line
          key={idx}
          points={[NETWORK_NODES[a].pos, NETWORK_NODES[b].pos]}
          color={idx % 3 === 0 ? primaryRingColor : secondaryRingColor}
          lineWidth={1.35}
          transparent
          opacity={0.44}
        />
      ))}

      {/* Bidirectional Packet Streams */}
      {packets.map((p, idx) => (
        <mesh
          key={`pkt-${idx}`}
          ref={(el) => {
            packetRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshBasicMaterial color={p.color} />
        </mesh>
      ))}
    </group>
  );
}

export default function ThreeScene({
  className = '',
  mode = 'fabric',
}: {
  className?: string;
  mode?: HeroLensMode;
}) {
  return (
    <div className={`relative w-full h-full ${className}`} aria-label="Interactive 3D AnexGATE network security architecture">
      <Canvas
        camera={{ position: [0, 0.45, 6.2], fov: 44 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.55} />
        <pointLight position={[5, 5, 5]} intensity={1.9} color="#3B82F6" />
        <pointLight position={[-5, -4, 4]} intensity={1.3} color="#8B5CF6" />
        <pointLight position={[0, -5, -3]} intensity={1.0} color="#E11D48" />
        <NetworkGraphScene mode={mode} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}
