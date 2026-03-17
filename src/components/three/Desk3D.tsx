'use client';

import { useRef } from 'react';
import { Cylinder, Box, Float, Torus } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import * as THREE from 'three';

export default function Desk3D() {
  const { timerPhase, timeRemaining } = useStore();

  const getPhaseColor = () => {
    switch (timerPhase) {
      case 'focus': return '#8b5cf6';
      case 'shortBreak': return '#06b6d4';
      case 'longBreak': return '#3b82f6';
      default: return '#8b5cf6';
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const color = getPhaseColor();

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.5} position={[0, -1, 0]}>
      <group>
        {/* Desk Surface */}
        <Box args={[6, 0.4, 4]} position={[0, -0.2, 0]}>
          <meshStandardMaterial color="#1a1a2e" roughness={0.9} metalness={0.1} />
        </Box>
        <Box args={[6.2, 0.05, 4.2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#2d2d4a" roughness={0.7} />
        </Box>
        
        {/* Laptop Base */}
        <Box args={[1.6, 0.08, 1.2]} position={[0, 0.06, 0.5]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.6} />
        </Box>
        
        {/* Laptop Keyboard (dark area) */}
        <Box args={[1.4, 0.081, 0.6]} position={[0, 0.06, 0.7]}>
          <meshStandardMaterial color="#1e293b" />
        </Box>

        {/* Laptop Screen Body */}
        <Box args={[1.6, 1.1, 0.06]} position={[0, 0.6, -0.1]} rotation={[-0.15, 0, 0]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.6} />
        </Box>

        {/* Laptop Screen Glow */}
        <Box args={[1.5, 1.0, 0.01]} position={[0, 0.6, -0.07]} rotation={[-0.15, 0, 0]}>
          <meshBasicMaterial color={color} transparent opacity={0.6} />
        </Box>

        {/* Glowing Apple Logo equivalent */}
        <Cylinder args={[0.08, 0.08, 0.02, 32]} position={[0, 0.6, -0.14]} rotation={[-0.15, 0, 0]} castShadow>
           <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={2} />
        </Cylinder>

        {/* Coffee Mug */}
        <group position={[1.8, 0.25, 0.6]} rotation={[0, -0.5, 0]}>
          <Cylinder args={[0.2, 0.2, 0.4, 32]}>
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </Cylinder>
          <Cylinder args={[0.18, 0.18, 0.41, 32]}>
             <meshStandardMaterial color="#3e2723" />
          </Cylinder>
          {/* Mug Handle */}
          <Cylinder args={[0.2, 0.2, 0.05, 16, 1, false, 0, Math.PI]} rotation={[0, 0, Math.PI/2]} position={[0.25, 0, 0]}>
             <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </Cylinder>
        </group>

        {/* Notebook */}
        <group position={[-1.7, 0.05, 0.4]} rotation={[0, 0.2, 0]}>
          <Box args={[0.8, 0.05, 1.1]}>
             <meshStandardMaterial color={color} />
          </Box>
          <Box args={[0.75, 0.051, 1.05]} position={[0.02, 0.005, 0]}>
             <meshStandardMaterial color="#f8fafc" />
          </Box>
          {/* Pen */}
          <Cylinder args={[0.02, 0.02, 0.6, 8]} position={[0.2, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
             <meshStandardMaterial color="#333" metalness={0.8} />
          </Cylinder>
        </group>

        {/* Little plant */}
        <group position={[-2.2, 0.25, -0.8]}>
          {/* Pot */}
          <Cylinder args={[0.25, 0.18, 0.4, 32]}>
            <meshStandardMaterial color="#e5e7eb" roughness={0.5} />
          </Cylinder>
          {/* Dirt */}
          <Cylinder args={[0.23, 0.23, 0.41, 32]}>
            <meshStandardMaterial color="#1f1209" />
          </Cylinder>
          {/* Plant leaves */}
          <Cylinder args={[0.3, 0.01, 0.6, 4]} position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
             <meshStandardMaterial color="#22c55e" roughness={0.4} />
          </Cylinder>
          <Cylinder args={[0.2, 0.01, 0.4, 4]} position={[0.1, 0.3, 0.1]} rotation={[0.4, Math.PI / 4, 0]}>
             <meshStandardMaterial color="#16a34a" roughness={0.4} />
          </Cylinder>
        </group>

        {/* Futuristic glowing lamp */}
        <group position={[2.0, 1.2, -0.8]}>
           {/* Base */}
           <Cylinder args={[0.3, 0.3, 0.05, 32]} position={[0, -1.15, 0]}>
              <meshStandardMaterial color="#2d2d4a" />
           </Cylinder>
           {/* Stem */}
           <Cylinder args={[0.02, 0.02, 1.2, 16]} position={[0, -0.6, 0]}>
              <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
           </Cylinder>
           {/* Ring Light */}
           <Torus args={[0.4, 0.04, 16, 64]} rotation={[Math.PI / 2, -0.4, 0]}>
               <meshStandardMaterial color="#fff" emissive={color} emissiveIntensity={1.5} />
           </Torus>
           {/* Subtle Light source for the lamp */}
           <pointLight color={color} intensity={2} distance={3} />
        </group>

      </group>
    </Float>
  );
}
