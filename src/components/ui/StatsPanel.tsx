'use client';

import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import {
  BarChart3,
  Clock,
  Flame,
  TrendingUp,
  Calendar,
  Target,
} from 'lucide-react';

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

// Simple heatmap calendar component
function HeatmapCalendar({ sessions }: { sessions: any[] }) {
  const heatmapData = useMemo(() => {
    const data: Record<string, number> = {};
    sessions.forEach(s => {
      if (s.type === 'focus') {
        const date = new Date(s.timestamp);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        data[key] = (data[key] || 0) + 1;
      }
    });
    return data;
  }, [sessions]);

  // Generate last 35 days
  const days = useMemo(() => {
    const result = [];
    for (let i = 34; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      result.push({
        date: key,
        count: heatmapData[key] || 0,
        dayLabel: d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 1),
      });
    }
    return result;
  }, [heatmapData]);

  const maxCount = Math.max(...days.map(d => d.count), 1);

  return (
    <div className="heatmap-container">
      <div className="heatmap-grid">
        {days.map((day, i) => {
          const intensity = day.count / maxCount;
          return (
            <div
              key={i}
              className="heatmap-cell"
              title={`${day.date}: ${day.count} sessions`}
              style={{
                background: day.count === 0
                  ? 'rgba(255,255,255,0.05)'
                  : `rgba(139, 92, 246, ${0.2 + intensity * 0.8})`,
                boxShadow: day.count > 0 ? `0 0 ${4 + intensity * 8}px rgba(139, 92, 246, ${intensity * 0.5})` : 'none',
              }}
            />
          );
        })}
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        <div className="heatmap-legend-cells">
          {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
            <div
              key={i}
              className="heatmap-cell"
              style={{
                background: v === 0
                  ? 'rgba(255,255,255,0.05)'
                  : `rgba(139, 92, 246, ${0.2 + v * 0.8})`,
              }}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
}

// Weekly chart
function WeeklyChart({ sessions }: { sessions: any[] }) {
  const weekData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map(d => ({ day: d, minutes: 0 }));
    
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    sessions
      .filter(s => s.type === 'focus' && s.timestamp > weekAgo)
      .forEach(s => {
        const dayIndex = new Date(s.timestamp).getDay();
        data[dayIndex].minutes += s.duration / 60;
      });
    
    return data;
  }, [sessions]);

  const maxMinutes = Math.max(...weekData.map(d => d.minutes), 1);

  return (
    <div className="weekly-chart">
      {weekData.map((d, i) => (
        <div key={i} className="chart-bar-container">
          <div className="chart-bar-wrapper">
            <div
              className="chart-bar"
              style={{
                height: `${(d.minutes / maxMinutes) * 100}%`,
                background: d.minutes > 0
                  ? 'linear-gradient(180deg, #8b5cf6, #6d28d9)'
                  : 'rgba(255,255,255,0.05)',
                boxShadow: d.minutes > 0 ? '0 0 10px rgba(139, 92, 246, 0.4)' : 'none',
              }}
            />
          </div>
          <span className="chart-day-label">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

export default function StatsPanel() {
  const { stats, sessions, tasks } = useStore();

  const todaysSessions = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return sessions.filter(s => {
      const d = new Date(s.timestamp);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return dateStr === todayStr && s.type === 'focus';
    });
  }, [sessions]);

  const todayFocusTime = todaysSessions.reduce((sum, s) => sum + s.duration, 0);
  const completionRate = sessions.length > 0
    ? Math.round((sessions.filter(s => s.completed).length / sessions.length) * 100)
    : 0;

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h3>
          <BarChart3 size={18} />
          Analytics
        </h3>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card glass-card">
          <div className="stat-icon" style={{ color: '#8b5cf6' }}>
            <Clock size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{formatDuration(todayFocusTime)}</span>
            <span className="stat-label">Today</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon" style={{ color: '#06b6d4' }}>
            <TrendingUp size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalSessions}</span>
            <span className="stat-label">Total Sessions</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon" style={{ color: '#f59e0b' }}>
            <Flame size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.currentStreak}🔥</span>
            <span className="stat-label">Streak</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon" style={{ color: '#22c55e' }}>
            <Target size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{completionRate}%</span>
            <span className="stat-label">Completion</span>
          </div>
        </div>
      </div>

      {/* Total focus time */}
      <div className="glass-card stat-total">
        <Clock size={16} />
        <span>Total Focus: <strong>{formatDuration(stats.totalFocusTime)}</strong></span>
      </div>

      {/* Weekly chart */}
      <div className="glass-card stat-section">
        <h4>
          <Calendar size={14} />
          This Week
        </h4>
        <WeeklyChart sessions={sessions} />
      </div>

      {/* Heatmap */}
      <div className="glass-card stat-section">
        <h4>
          <BarChart3 size={14} />
          Activity (Last 35 Days)
        </h4>
        <HeatmapCalendar sessions={sessions} />
      </div>
    </div>
  );
}
