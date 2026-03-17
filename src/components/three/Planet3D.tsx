'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Torus, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';

export default function Planet3D() {
  const planetRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Group>(null);
  const { timerPhase } = useStore();

  const getPhaseColor = () => {
    switch (timerPhase) {
      case 'focus': return '#8b5cf6';
      case 'shortBreak': return '#06b6d4';
      case 'longBreak': return '#3b82f6';
      default: return '#8b5cf6';
    }
  };

  const color = getPhaseColor();

  useFrame((state, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.15;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.08;
      ringRef.current.rotation.x = Math.PI / 2.5; 
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1.2}>
      <group>
        {/* Planet Core */}
        <Sphere ref={planetRef} args={[2.2, 64, 64]}>
          <meshStandardMaterial 
            color="#0a0a1a"
            emissive={color}
            emissiveIntensity={0.3}
            roughness={0.6}
            metalness={0.4}
            wireframe={true}
          />
        </Sphere>
        
        {/* Atmospheric Glow */}
        <Sphere args={[2.1, 32, 32]}>
           <meshBasicMaterial color={color} transparent opacity={0.4} />
        </Sphere>

        {/* Orbital Rings */}
        <group ref={ringRef}>
          <Torus args={[3.8, 0.06, 16, 100]}>
            <meshStandardMaterial 
              color={color} 
              emissive={color} 
              emissiveIntensity={2}
            />
          </Torus>
          <Torus args={[4.2, 0.02, 16, 100]}>
            <meshStandardMaterial 
              color={color} 
              emissive={color} 
              emissiveIntensity={1}
              transparent
              opacity={0.6}
            />
          </Torus>
          <Torus args={[3.4, 0.01, 16, 100]}>
            <meshStandardMaterial 
              color="#ffffff" 
              transparent
              opacity={0.3}
            />
          </Torus>
        </group>
      </group>
    </Float>
  );
}
