'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Icosahedron, Float, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';

export default function NeonGrid3D() {
  const { timerPhase } = useStore();
  const shapeRef = useRef<THREE.Mesh>(null);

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
    if (shapeRef.current) {
      shapeRef.current.rotation.x += delta * 0.2;
      shapeRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group position={[0, -2, 0]}>
      {/* Moving Floor Grid */}
      <Grid 
        args={[30, 30]} 
        position={[0, 0, 0]} 
        cellColor={color} 
        sectionColor={color}
        sectionThickness={1.5}
        fadeDistance={25}
        cellThickness={0.5}
      />
      
      {/* Floating Center Object */}
      <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
        <group position={[0, 4, 0]}>
          <Icosahedron ref={shapeRef} args={[2, 0]}>
            <meshStandardMaterial 
              color="#000" 
              emissive={color} 
              emissiveIntensity={1} 
              wireframe 
            />
          </Icosahedron>
          {/* Core inner shape */}
          <Icosahedron args={[1.5, 1]}>
            <meshStandardMaterial 
              color={color} 
              transparent
              opacity={0.8}
              roughness={0.2}
              metalness={0.9}
            />
          </Icosahedron>

          {/* Little hovering cubes */}
          <Float speed={3} rotationIntensity={2} floatIntensity={1}>
            <Box args={[0.3, 0.3, 0.3]} position={[2.5, 1.5, 1]}>
               <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </Box>
          </Float>
          <Float speed={4} rotationIntensity={3} floatIntensity={1}>
            <Box args={[0.5, 0.5, 0.5]} position={[-2.5, -1, -1]}>
               <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
            </Box>
          </Float>
        </group>
      </Float>
    </group>
  );
}
