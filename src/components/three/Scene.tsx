'use client';

import { Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Stars } from '@react-three/drei';
import FocusSphere3D from './FocusSphere3D';
import Planet3D from './Planet3D';
import NeonGrid3D from './NeonGrid3D';
import Desk3D from './Desk3D';
import { useStore } from '@/store/useStore';

function SceneContent() {
  const controlsRef = useRef<any>(null);
  const { timerStatus, environment } = useStore();

  useEffect(() => {
    if (controlsRef.current) {
      // Rotate slowly when idle/paused, rotate slightly faster when running
      controlsRef.current.autoRotate = true;
      controlsRef.current.autoRotateSpeed = timerStatus === 'running' ? 0.8 : 0.3;
    }
  }, [timerStatus]);

  return (
    <>
      {/* Camera controls */}
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={3}
        maxDistance={8}
        enableDamping
        dampingFactor={0.05}
        autoRotate
        autoRotateSpeed={0.5}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 8, 5]} intensity={0.5} color="#a78bfa" />
      <directionalLight position={[-5, -5, -5]} intensity={0.3} color="#06b6d4" />
      <pointLight position={[0, 0, 0]} intensity={1.5} color="#8b5cf6" distance={8} />

      {/* Background stars (larger and more depth) */}
      <Stars radius={100} depth={50} count={3000} factor={5} saturation={0.8} fade speed={timerStatus === 'running' ? 1.5 : 0.5} />

      {/* Main 3D Object Based on Environment */}
      {environment === 'sphere' && <FocusSphere3D />}
      {environment === 'planet' && <Planet3D />}
      {environment === 'neonGrid' && <NeonGrid3D />}
      {environment === 'desk' && <Desk3D />}

      {/* Environment map for reflections */}
      <Environment preset="night" />
    </>
  );
}

// Loading fallback for the 3D scene
function LoadingFallback() {
  return (
    <div className="scene-loading">
      <div className="scene-loading-spinner"></div>
      <p>Loading 3D Scene...</p>
    </div>
  );
}

export default function Scene() {
  return (
    <div className="scene-container">
      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          dpr={[1, 2]}
          style={{ background: 'transparent' }}
        >
          <SceneContent />
        </Canvas>
      </Suspense>
    </div>
  );
}
