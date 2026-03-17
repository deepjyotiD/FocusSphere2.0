'use client';

import { useStore } from '@/store/useStore';
import { Trophy, Lock, Star } from 'lucide-react';

export default function AchievementsPanel() {
  const { achievements, stats } = useStore();

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const xpProgress = (stats.xp / stats.xpToNextLevel) * 100;

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h3>
          <Trophy size={18} />
          Achievements
        </h3>
      </div>

      {/* Level / XP Card */}
      <div className="glass-card level-card">
        <div className="level-info">
          <div className="level-badge">
            <Star size={20} />
            <span className="level-number">{stats.level}</span>
          </div>
          <div className="level-details">
            <span className="level-title">Level {stats.level}</span>
            <span className="xp-text">{stats.xp} / {stats.xpToNextLevel} XP</span>
          </div>
        </div>
        <div className="xp-bar">
          <div
            className="xp-bar-fill"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      {/* Achievement Stats */}
      <div className="achievement-summary">
        <span>{unlockedCount} / {achievements.length} unlocked</span>
      </div>

      {/* Achievement List */}
      <div className="achievement-list">
        {achievements.map(achievement => (
          <div
            key={achievement.id}
            className={`achievement-item glass-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
          >
            <div className="achievement-icon">
              {achievement.unlocked ? (
                <span className="achievement-emoji">{achievement.icon}</span>
              ) : (
                <Lock size={20} />
              )}
            </div>
            <div className="achievement-info">
              <span className="achievement-title">{achievement.title}</span>
              <span className="achievement-desc">{achievement.description}</span>
              {achievement.unlocked && achievement.unlockedAt && (
                <span className="achievement-date">
                  Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
