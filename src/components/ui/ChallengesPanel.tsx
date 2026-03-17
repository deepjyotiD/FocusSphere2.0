'use client';

import { useStore } from '@/store/useStore';
import {
  Flame,
  Leaf,
  Sprout,
  TreePine,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function ChallengesPanel() {
  const { stats, tasks } = useStore();

  // Compute Growth Stage based on Streak
  const getGrowthStage = () => {
    if (stats.currentStreak < 2) return { stage: 'Seed', icon: Leaf, color: '#22c55e', desc: 'Plant the seed of focus.' };
    if (stats.currentStreak < 4) return { stage: 'Sprout', icon: Sprout, color: '#10b981', desc: 'Your habits are beginning to take root.' };
    if (stats.currentStreak < 7) return { stage: 'Sapling', icon: TreePine, color: '#059669', desc: 'Growing stronger every day. Keep it up!' };
    return { stage: 'Mature Tree', icon: TreePine, color: '#047857', desc: 'A deeply rooted habit of focus.' };
  };

  const growth = getGrowthStage();
  const PlantIcon = growth.icon;

  // Mocked Daily Challenges for UI completeness based on actual store data
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  
  const dailyChallenges = [
    {
      id: 1,
      title: 'Deep Worker',
      description: 'Complete 3 tasks today',
      progress: Math.min(completedTasksCount, 3),
      target: 3,
      reward: '50 XP',
      completed: completedTasksCount >= 3,
    },
    {
      id: 2,
      title: 'Consistency Key',
      description: 'Maintain a 2-day streak',
      progress: Math.min(stats.currentStreak, 2),
      target: 2,
      reward: '100 XP',
      completed: stats.currentStreak >= 2,
    },
    {
      id: 3,
      title: 'Focus Pioneer',
      description: 'Reach Level 2',
      progress: Math.min(stats.level, 2),
      target: 2,
      reward: 'New Title',
      completed: stats.level >= 2,
    }
  ];

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h3>
          <Flame size={18} />
          Growth & Challenges
        </h3>
      </div>

      {/* Focus Tree Section */}
      <div className="glass-card growth-section">
        <div className="growth-header">
          <h4>Your Focus Tree</h4>
          <span className="streak-badge">
            <Flame size={14} className={stats.currentStreak > 0 ? 'text-orange-500' : 'text-gray-400'} />
            {stats.currentStreak} Day Streak
          </span>
        </div>
        
        <div className="tree-container">
          <div className="tree-visual">
            <div className="glow-circle" style={{ backgroundColor: `${growth.color}40` }} />
            <PlantIcon size={64} color={growth.color} strokeWidth={1.5} className="tree-icon" />
          </div>
          <div className="tree-info">
            <h5>{growth.stage}</h5>
            <p>{growth.desc}</p>
          </div>
        </div>

        <div className="growth-progress">
          <div className="growth-labels">
            <span>Next Stage</span>
            <span>{stats.currentStreak} / {stats.currentStreak < 2 ? 2 : stats.currentStreak < 4 ? 4 : 7} Days</span>
          </div>
          <div className="timer-progress-bar" style={{ height: '6px', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              className="timer-progress-fill"
              style={{ 
                width: `${(stats.currentStreak / (stats.currentStreak < 2 ? 2 : stats.currentStreak < 4 ? 4 : 7)) * 100}%`,
                background: growth.color,
                transition: 'width 1s ease-out'
              }}
            />
          </div>
        </div>
      </div>

      {/* Daily Challenges */}
      <div className="challenges-section">
        <h4 className="section-subtitle">Daily Challenges</h4>
        <div className="challenges-list">
          {dailyChallenges.map(challenge => (
            <div key={challenge.id} className={`glass-card challenge-item ${challenge.completed ? 'completed' : ''}`}>
              <div className="challenge-icon">
                {challenge.completed ? (
                  <CheckCircle2 size={24} color="#10b981" />
                ) : (
                  <ShieldCheck size={24} color="var(--text-tertiary)" />
                )}
              </div>
              <div className="challenge-info">
                <h5>{challenge.title}</h5>
                <p>{challenge.description}</p>
                <div className="challenge-progress-container">
                  <div className="challenge-bar">
                    <div 
                      className="challenge-fill" 
                      style={{ width: `${(challenge.progress / challenge.target) * 100}%` }}
                    />
                  </div>
                  <span className="challenge-text">
                    {challenge.progress} / {challenge.target}
                  </span>
                </div>
              </div>
              <div className="challenge-reward">
                {challenge.completed ? (
                  <span className="reward-badge earned">Earned</span>
                ) : (
                  <span className="reward-badge">
                    <Lock size={10} style={{ marginRight: '4px' }} />
                    {challenge.reward}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
