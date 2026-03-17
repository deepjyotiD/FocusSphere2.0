'use client';

import { useEffect, useRef, useCallback, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Coffee,
  Brain,
  Zap,
} from 'lucide-react';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TimerControls() {
  const {
    timerPhase,
    timerStatus,
    timeRemaining,
    completedSessions,
    timerSettings,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipPhase,
    tick,
  } = useStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Timer tick effect
  useEffect(() => {
    if (timerStatus === 'running') {
      intervalRef.current = setInterval(() => {
        tick();
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerStatus, tick]);

  // Update document title with timer
  useEffect(() => {
    const formatted = formatTime(timeRemaining);
    const phaseName = timerPhase === 'focus' ? 'Focus' : timerPhase === 'shortBreak' ? 'Short Break' : 'Long Break';
    
    if (timerStatus === 'running') {
      document.title = `${formatted} - ${phaseName} | FocusSphere`;
    } else {
      document.title = 'FocusSphere — Immersive 3D Pomodoro Timer';
    }
  }, [timeRemaining, timerStatus, timerPhase]);

  const handlePlayPause = useCallback(() => {
    if (timerStatus === 'idle') {
      startTimer();
    } else if (timerStatus === 'running') {
      pauseTimer();
    } else if (timerStatus === 'paused') {
      resumeTimer();
    }
  }, [timerStatus, startTimer, pauseTimer, resumeTimer]);

  const totalTime = useMemo(() => {
    switch (timerPhase) {
      case 'focus': return timerSettings.focusDuration * 60;
      case 'shortBreak': return timerSettings.shortBreakDuration * 60;
      case 'longBreak': return timerSettings.longBreakDuration * 60;
    }
  }, [timerPhase, timerSettings]);

  const progress = ((totalTime - timeRemaining) / totalTime) * 100;

  const phaseConfig = {
    focus: { label: 'Focus Time', icon: Brain, color: 'var(--color-purple)' },
    shortBreak: { label: 'Short Break', icon: Coffee, color: 'var(--color-cyan)' },
    longBreak: { label: 'Long Break', icon: Zap, color: 'var(--color-blue)' },
  };

  const currentPhase = phaseConfig[timerPhase];
  const PhaseIcon = currentPhase.icon;

  return (
    <div className={`timer-controls ${timerStatus === 'running' ? 'running' : ''}`}>
      {/* Phase indicator */}
      <div className="timer-phase-indicator">
        <PhaseIcon size={14} />
        <span>{currentPhase.label}</span>
      </div>

      {/* Time display */}
      <div className="timer-display">
        <span className="timer-time" style={{ color: currentPhase.color }}>
          {formatTime(timeRemaining)}
        </span>
      </div>

      {/* Progress bar */}
      <div className="timer-progress-bar">
        <div
          className="timer-progress-fill"
          style={{ width: `${progress}%`, background: currentPhase.color }}
        />
      </div>

      {/* Session dots */}
      <div className="timer-session-dots">
        {Array.from({ length: timerSettings.sessionsBeforeLongBreak }).map((_, i) => (
          <div
            key={i}
            className={`session-dot ${i < completedSessions ? 'completed' : ''}`}
            style={{
              background: i < completedSessions ? currentPhase.color : 'rgba(255,255,255,0.15)',
              boxShadow: i < completedSessions ? `0 0 8px ${currentPhase.color}` : 'none',
            }}
          />
        ))}
      </div>

      {/* Control buttons */}
      <div className="timer-buttons">
        <button
          className="timer-btn timer-btn-secondary"
          onClick={resetTimer}
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>
        
        <button
          className="timer-btn timer-btn-primary"
          onClick={handlePlayPause}
          style={{ borderColor: currentPhase.color, boxShadow: `0 0 20px ${currentPhase.color}40` }}
          title={timerStatus === 'running' ? 'Pause' : 'Start'}
        >
          {timerStatus === 'running' ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: 2 }} />}
        </button>

        <button
          className="timer-btn timer-btn-secondary"
          onClick={skipPhase}
          title="Skip"
        >
          <SkipForward size={18} />
        </button>
      </div>
    </div>
  );
}
