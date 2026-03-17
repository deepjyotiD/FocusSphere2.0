'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';

// Shader for the glowing sphere
const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vUv = uv;
    
    // Subtle pulsing effect
    float pulse = sin(uTime * 2.0) * 0.02 * uProgress;
    vec3 newPosition = position * (1.0 + pulse);
    
    // Wave distortion during focus
    float wave = sin(position.y * 4.0 + uTime * 1.5) * 0.03 * uProgress;
    newPosition += normal * wave;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPhase; // 0 = focus, 1 = shortBreak, 2 = longBreak
  uniform float uIntensity;
  
  void main() {
    // Fresnel effect for edge glow
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - dot(viewDir, vNormal), 3.0);
    
    // Color based on phase
    vec3 focusColor = vec3(0.4, 0.2, 1.0);    // Purple
    vec3 breakColor = vec3(0.0, 0.8, 0.8);     // Cyan
    vec3 longBreakColor = vec3(0.0, 0.6, 1.0); // Blue
    
    vec3 baseColor;
    if (uPhase < 0.5) {
      baseColor = focusColor;
    } else if (uPhase < 1.5) {
      baseColor = breakColor;
    } else {
      baseColor = longBreakColor;
    }
    
    // Energy fill effect
    float fillLine = vPosition.y / 2.0 + 0.5;
    float fillGlow = smoothstep(uProgress - 0.05, uProgress, fillLine);
    float fillEdge = smoothstep(uProgress - 0.02, uProgress, fillLine) - 
                     smoothstep(uProgress, uProgress + 0.02, fillLine);
    
    // Animated energy lines
    float energyLine = sin(vPosition.y * 20.0 + uTime * 3.0) * 0.5 + 0.5;
    energyLine *= sin(vPosition.x * 15.0 + uTime * 2.0) * 0.5 + 0.5;
    energyLine = pow(energyLine, 8.0) * uProgress;
    
    // Combine
    vec3 color = baseColor * (0.3 + 0.7 * uProgress);
    color += baseColor * fresnel * (1.0 + uIntensity);
    color += vec3(1.0) * fillEdge * 2.0;
    color += baseColor * energyLine * 0.5;
    
    float alpha = 0.6 + fresnel * 0.4 + fillEdge * 0.3;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// Particle system around the sphere
function Particles({ count = 200, phase }: { count?: number; phase: string }) {
  const ref = useRef<THREE.Points>(null);
  
  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1.8 + Math.random() * 1.5;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      vel[i * 3] = (Math.random() - 0.5) * 0.01;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    return [pos, vel];
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const time = state.clock.elapsedTime;
    const posAttr = ref.current.geometry.attributes.position;
    const arr = posAttr.array as Float32Array;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      arr[i3] += velocities[i3] + Math.sin(time + i) * 0.002;
      arr[i3 + 1] += velocities[i3 + 1] + Math.cos(time + i) * 0.002;
      arr[i3 + 2] += velocities[i3 + 2] + Math.sin(time * 0.5 + i) * 0.002;
      
      // Keep particles within range
      const dist = Math.sqrt(arr[i3] ** 2 + arr[i3 + 1] ** 2 + arr[i3 + 2] ** 2);
      if (dist > 3.5 || dist < 1.5) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 1.8 + Math.random() * 1.5;
        arr[i3] = r * Math.sin(phi) * Math.cos(theta);
        arr[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        arr[i3 + 2] = r * Math.cos(phi);
      }
    }
    posAttr.needsUpdate = true;
    ref.current.rotation.y = time * 0.05;
  });

  const color = phase === 'focus' ? '#8b5cf6' : phase === 'shortBreak' ? '#06b6d4' : '#3b82f6';

  const positionAttr = useMemo(() => {
    return new THREE.BufferAttribute(positions, 3);
  }, [positions]);

  return (
    <points ref={ref}>
      <bufferGeometry>
        <primitive object={positionAttr} attach="attributes-position" />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color={color}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// Progress ring around the sphere
function ProgressRing({ progress, phase }: { progress: number; phase: string }) {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.z = state.clock.elapsedTime * 0.2;
  });

  const color = phase === 'focus' ? '#a78bfa' : phase === 'shortBreak' ? '#22d3ee' : '#60a5fa';

  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.6, 0.02, 16, 100, Math.PI * 2 * progress]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}

// Outer glow rings
function GlowRings({ phase }: { phase: string }) {
  const ref1 = useRef<THREE.Mesh>(null);
  const ref2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref1.current) {
      ref1.current.rotation.x = t * 0.1;
      ref1.current.rotation.y = t * 0.15;
    }
    if (ref2.current) {
      ref2.current.rotation.x = t * -0.12;
      ref2.current.rotation.z = t * 0.1;
    }
  });

  const color = phase === 'focus' ? '#7c3aed' : phase === 'shortBreak' ? '#06b6d4' : '#2563eb';

  return (
    <>
      <mesh ref={ref1}>
        <torusGeometry args={[2.0, 0.008, 16, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
      <mesh ref={ref2}>
        <torusGeometry args={[2.2, 0.005, 16, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
    </>
  );
}

export default function FocusSphere3D() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { timerPhase, timerStatus, timeRemaining, timerSettings } = useStore();

  const totalTime = useMemo(() => {
    switch (timerPhase) {
      case 'focus': return timerSettings.focusDuration * 60;
      case 'shortBreak': return timerSettings.shortBreakDuration * 60;
      case 'longBreak': return timerSettings.longBreakDuration * 60;
    }
  }, [timerPhase, timerSettings]);

  const progress = 1 - (timeRemaining / totalTime);
  const phaseNum = timerPhase === 'focus' ? 0 : timerPhase === 'shortBreak' ? 1 : 2;
  const intensity = timerStatus === 'running' ? 1.0 : 0.3;

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPhase: { value: 0 },
    uIntensity: { value: 0.3 },
  }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uProgress.value = THREE.MathUtils.lerp(uniforms.uProgress.value, progress, 0.05);
    uniforms.uPhase.value = THREE.MathUtils.lerp(uniforms.uPhase.value, phaseNum, 0.05);
    uniforms.uIntensity.value = THREE.MathUtils.lerp(uniforms.uIntensity.value, intensity, 0.05);
    
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group>
      {/* Main sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.2, 64, 64]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner glow sphere */}
      <mesh>
        <sphereGeometry args={[1.0, 32, 32]} />
        <meshBasicMaterial
          color={timerPhase === 'focus' ? '#4c1d95' : timerPhase === 'shortBreak' ? '#164e63' : '#1e3a5f'}
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Particles */}
      <Particles phase={timerPhase} count={timerStatus === 'running' ? 300 : 150} />

      {/* Progress ring */}
      <ProgressRing progress={progress} phase={timerPhase} />

      {/* Decorative rings */}
      <GlowRings phase={timerPhase} />

      {/* Ambient light from sphere */}
      <pointLight
        color={timerPhase === 'focus' ? '#8b5cf6' : timerPhase === 'shortBreak' ? '#06b6d4' : '#3b82f6'}
        intensity={intensity * 2}
        distance={10}
      />
    </group>
  );
}
