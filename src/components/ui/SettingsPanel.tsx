'use client';

import { useStore } from '@/store/useStore';
import {
  Settings,
  Clock,
  Monitor,
  Volume2,
} from 'lucide-react';

export default function SettingsPanel() {
  const {
    timerSettings,
    updateTimerSettings,
    environment,
    setEnvironment,
  } = useStore();

  const environments = [
    { id: 'sphere' as const, label: 'Glowing Sphere', icon: '🔮' },
    { id: 'planet' as const, label: 'Floating Planet', icon: '🌍' },
    { id: 'neonGrid' as const, label: 'Neon Grid', icon: '🌐' },
    { id: 'desk' as const, label: 'Study Desk', icon: '📚' },
  ];

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h3>
          <Settings size={18} />
          Settings
        </h3>
      </div>

      {/* Timer Settings */}
      <div className="glass-card settings-section">
        <h4>
          <Clock size={14} />
          Timer
        </h4>
        
        <div className="setting-row">
          <label>Focus Duration</label>
          <div className="setting-control">
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                focusDuration: Math.max(5, timerSettings.focusDuration - 5),
              })}
            >
              −
            </button>
            <span className="setting-value">{timerSettings.focusDuration}m</span>
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                focusDuration: Math.min(60, timerSettings.focusDuration + 5),
              })}
            >
              +
            </button>
          </div>
        </div>

        <div className="setting-row">
          <label>Short Break</label>
          <div className="setting-control">
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                shortBreakDuration: Math.max(1, timerSettings.shortBreakDuration - 1),
              })}
            >
              −
            </button>
            <span className="setting-value">{timerSettings.shortBreakDuration}m</span>
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                shortBreakDuration: Math.min(15, timerSettings.shortBreakDuration + 1),
              })}
            >
              +
            </button>
          </div>
        </div>

        <div className="setting-row">
          <label>Long Break</label>
          <div className="setting-control">
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                longBreakDuration: Math.max(5, timerSettings.longBreakDuration - 5),
              })}
            >
              −
            </button>
            <span className="setting-value">{timerSettings.longBreakDuration}m</span>
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                longBreakDuration: Math.min(30, timerSettings.longBreakDuration + 5),
              })}
            >
              +
            </button>
          </div>
        </div>

        <div className="setting-row">
          <label>Sessions before long break</label>
          <div className="setting-control">
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                sessionsBeforeLongBreak: Math.max(2, timerSettings.sessionsBeforeLongBreak - 1),
              })}
            >
              −
            </button>
            <span className="setting-value">{timerSettings.sessionsBeforeLongBreak}</span>
            <button
              className="setting-btn"
              onClick={() => updateTimerSettings({
                sessionsBeforeLongBreak: Math.min(8, timerSettings.sessionsBeforeLongBreak + 1),
              })}
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Environment */}
      <div className="glass-card settings-section">
        <h4>
          <Monitor size={14} />
          3D Environment
        </h4>
        
        <div className="env-grid">
          {environments.map(env => (
            <button
              key={env.id}
              className={`env-btn ${environment === env.id ? 'active' : ''}`}
              onClick={() => setEnvironment(env.id)}
            >
              <span className="env-icon">{env.icon}</span>
              <span className="env-label">{env.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
