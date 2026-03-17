'use client';

import dynamic from 'next/dynamic';
import { useStore } from '@/store/useStore';
import Sidebar from '@/components/ui/Sidebar';
import TimerControls from '@/components/ui/TimerControls';
import TaskPanel from '@/components/ui/TaskPanel';
import StatsPanel from '@/components/ui/StatsPanel';
import SettingsPanel from '@/components/ui/SettingsPanel';
import AchievementsPanel from '@/components/ui/AchievementsPanel';
import ChallengesPanel from '@/components/ui/ChallengesPanel';
import AmbientSoundBar from '@/components/ui/AmbientSoundBar';
import CursorEffect from '@/components/ui/CursorEffect';
import { Target } from 'lucide-react';

// Dynamic import for 3D scene (no SSR)
const Scene = dynamic(() => import('@/components/three/Scene'), {
  ssr: false,
  loading: () => (
    <div className="scene-loading">
      <div className="scene-loading-spinner"></div>
      <p>Initializing 3D Engine...</p>
    </div>
  ),
});

function ActiveTaskBadge() {
  const { activeTaskId, tasks } = useStore();
  const activeTask = tasks.find(t => t.id === activeTaskId);
  
  if (!activeTask) return null;

  return (
    <div className="active-task-indicator">
      <Target size={12} />
      <span>{activeTask.title}</span>
    </div>
  );
}

function PanelContent() {
  const { activePanel } = useStore();

  switch (activePanel) {
    case 'tasks': return <TaskPanel />;
    case 'stats': return <StatsPanel />;
    case 'settings': return <SettingsPanel />;
    case 'achievements': return <AchievementsPanel />;
    case 'challenges': return <ChallengesPanel />;
    default: return <TaskPanel />;
  }
}

export default function Home() {
  const { focusModeEnabled, isPanelOpen, setPanelOpen } = useStore();

  return (
    <div className={`app-container ${focusModeEnabled ? 'focus-mode' : ''}`}>
      {/* Custom Cursor */}
      <CursorEffect />

      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="app-main">
        <div className="app-content">
          {/* 3D Scene */}
          <Scene />

          {/* Right Panel */}
          <div className={`side-panel ${!isPanelOpen ? 'hidden-on-mobile' : ''}`}>
            {/* Mobile close handle */}
            <button className="mobile-close-btn" onClick={() => setPanelOpen(false)}>
              <span className="close-line"></span>
            </button>
            <PanelContent />
          </div>

          {/* Mobile Overlay */}
          {isPanelOpen && (
            <div className="mobile-overlay" onClick={() => setPanelOpen(false)} />
          )}
        </div>

        {/* Active Task Badge */}
        <ActiveTaskBadge />

        {/* Timer Controls */}
        <TimerControls />

        {/* Ambient Sounds */}
        <AmbientSoundBar />
      </div>
    </div>
  );
}
