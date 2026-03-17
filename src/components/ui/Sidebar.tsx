'use client';

import { useStore } from '@/store/useStore';
import {
  Target,
  BarChart3,
  Settings,
  Trophy,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Moon,
  Flame,
} from 'lucide-react';

export default function Sidebar() {
  const {
    sidebarOpen,
    toggleSidebar,
    activePanel,
    setActivePanel,
    focusModeEnabled,
    toggleFocusMode,
    stats,
  } = useStore();

  const navItems = [
    { id: 'tasks' as const, label: 'Tasks', icon: Target },
    { id: 'challenges' as const, label: 'Challenges', icon: Flame },
    { id: 'stats' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'achievements' as const, label: 'Achievements', icon: Trophy },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
      <div className="sidebar-header">
        {sidebarOpen && (
          <div className="sidebar-logo">
            <Sparkles size={20} className="logo-icon" />
            <span className="logo-text">FocusSphere</span>
          </div>
        )}
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>
      </div>

      <div className="sidebar-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`sidebar-nav-btn ${activePanel === item.id ? 'active' : ''}`}
              onClick={() => setActivePanel(item.id)}
              title={item.label}
            >
              <Icon size={18} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <button
          className={`sidebar-nav-btn focus-mode-btn ${focusModeEnabled ? 'active' : ''}`}
          onClick={toggleFocusMode}
          title="Focus Mode"
        >
          <Moon size={18} />
          {sidebarOpen && <span>Focus Mode</span>}
        </button>

        {sidebarOpen && (
          <div className="sidebar-level glass-card">
            <div className="level-mini">
              <Trophy size={14} />
              <span>Level {stats.level}</span>
            </div>
            <div className="xp-bar-mini">
              <div
                className="xp-bar-fill"
                style={{ width: `${(stats.xp / stats.xpToNextLevel) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
