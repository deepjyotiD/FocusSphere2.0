import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────────────────────

export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';
export type TimerStatus = 'idle' | 'running' | 'paused';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Environment = 'sphere' | 'planet' | 'neonGrid' | 'desk';

export interface Task {
  id: string;
  title: string;
  tags: string[];
  priority: TaskPriority;
  estimatedPomodoros: number;
  completedPomodoros: number;
  status: TaskStatus;
  createdAt: number;
}

export interface Session {
  id: string;
  taskId: string | null;
  duration: number;
  type: TimerPhase;
  completed: boolean;
  timestamp: number;
}

export interface TimerSettings {
  focusDuration: number;      // in minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: number | null;
  requirement: number;
  type: 'sessions' | 'streak' | 'hours' | 'tasks';
}

export interface UserStats {
  totalFocusTime: number;     // in seconds
  totalSessions: number;
  longestStreak: number;
  currentStreak: number;
  lastSessionDate: string | null;
  level: number;
  xp: number;
  xpToNextLevel: number;
}

// ─── Achievements Definition ─────────────────────────────────────────────

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-session', title: 'First Focus', description: 'Complete your first focus session', icon: '🎯', unlocked: false, unlockedAt: null, requirement: 1, type: 'sessions' },
  { id: '10-sessions', title: 'Getting Focused', description: 'Complete 10 focus sessions', icon: '⚡', unlocked: false, unlockedAt: null, requirement: 10, type: 'sessions' },
  { id: '50-sessions', title: 'Focus Master', description: 'Complete 50 focus sessions', icon: '🔥', unlocked: false, unlockedAt: null, requirement: 50, type: 'sessions' },
  { id: '100-sessions', title: 'Centurion', description: 'Complete 100 focus sessions', icon: '💎', unlocked: false, unlockedAt: null, requirement: 100, type: 'sessions' },
  { id: '3-day-streak', title: 'Consistent', description: 'Maintain a 3-day streak', icon: '📅', unlocked: false, unlockedAt: null, requirement: 3, type: 'streak' },
  { id: '7-day-streak', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🏆', unlocked: false, unlockedAt: null, requirement: 7, type: 'streak' },
  { id: '30-day-streak', title: 'Monthly Master', description: 'Maintain a 30-day streak', icon: '👑', unlocked: false, unlockedAt: null, requirement: 30, type: 'streak' },
  { id: '10-hours', title: 'Time Investor', description: 'Accumulate 10 hours of focus', icon: '⏰', unlocked: false, unlockedAt: null, requirement: 10, type: 'hours' },
  { id: '100-hours', title: 'Deep Worker', description: 'Accumulate 100 hours of focus', icon: '🧠', unlocked: false, unlockedAt: null, requirement: 100, type: 'hours' },
  { id: '5-tasks', title: 'Task Crusher', description: 'Complete 5 tasks', icon: '✅', unlocked: false, unlockedAt: null, requirement: 5, type: 'tasks' },
];

// ─── Store Interface ─────────────────────────────────────────────────────

interface FocusSphereStore {
  // Timer State
  timerPhase: TimerPhase;
  timerStatus: TimerStatus;
  timeRemaining: number;       // in seconds
  completedSessions: number;   // sessions in current cycle
  timerSettings: TimerSettings;

  // Tasks
  tasks: Task[];
  activeTaskId: string | null;

  // Sessions History
  sessions: Session[];

  // Stats
  stats: UserStats;

  // Achievements
  achievements: Achievement[];

  // UI State
  environment: Environment;
  focusModeEnabled: boolean;
  ambientSound: string | null;
  ambientVolume: number;
  sidebarOpen: boolean;
  isPanelOpen: boolean;
  activePanel: 'tasks' | 'stats' | 'settings' | 'achievements' | 'challenges';

  // Timer Actions
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  skipPhase: () => void;
  tick: () => void;
  completePhase: () => void;
  updateTimerSettings: (settings: Partial<TimerSettings>) => void;

  // Task Actions
  addTask: (task: Omit<Task, 'id' | 'completedPomodoros' | 'status' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  clearCompletedTasks: () => void;
  setActiveTask: (id: string | null) => void;
  completeTask: (id: string) => void;

  // UI Actions
  setEnvironment: (env: Environment) => void;
  toggleFocusMode: () => void;
  setAmbientSound: (sound: string | null) => void;
  setAmbientVolume: (volume: number) => void;
  toggleSidebar: () => void;
  togglePanel: () => void;
  setPanelOpen: (isOpen: boolean) => void;
  setActivePanel: (panel: 'tasks' | 'stats' | 'settings' | 'achievements' | 'challenges') => void;

  // Stats Actions
  checkAchievements: () => void;
  addXP: (amount: number) => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getDateString(timestamp?: number): string {
  const d = timestamp ? new Date(timestamp) : new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getPhaseDuration(settings: TimerSettings, phase: TimerPhase): number {
  switch (phase) {
    case 'focus': return settings.focusDuration * 60;
    case 'shortBreak': return settings.shortBreakDuration * 60;
    case 'longBreak': return settings.longBreakDuration * 60;
  }
}

function playAlarmSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    
    // Fundamental frequency (e.g., C5)
    const baseFreq = 523.25; 
    // Overtones for a bell/chime sound
    const overtones = [1, 2.01, 3.16, 4.3];
    const duration = 4.0;
    
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    masterGain.gain.value = 0.4;
    
    overtones.forEach((multiplier, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = baseFreq * multiplier;
      
      // Fast attack
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3 / (index + 1), ctx.currentTime + 0.05);
      
      // Long exponential decay - higher frequencies decay faster
      const decayTime = duration / (index + 1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decayTime);
      
      osc.connect(gain);
      gain.connect(masterGain);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + decayTime);
    });
  } catch (e) {
    console.error("Audio API error:", e);
  }
}

function sendNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.ico' });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification(title, { body, icon: '/favicon.ico' });
      }
    });
  }
}

// ─── Store ───────────────────────────────────────────────────────────────

export const useStore = create<FocusSphereStore>()(
  persist(
    (set, get) => ({
      // Initial Timer State
      timerPhase: 'focus',
      timerStatus: 'idle',
      timeRemaining: 25 * 60,
      completedSessions: 0,
      timerSettings: {
        focusDuration: 25,
        shortBreakDuration: 5,
        longBreakDuration: 15,
        sessionsBeforeLongBreak: 4,
      },

      // Initial Tasks
      tasks: [],
      activeTaskId: null,

      // Sessions
      sessions: [],

      // Stats
      stats: {
        totalFocusTime: 0,
        totalSessions: 0,
        longestStreak: 0,
        currentStreak: 0,
        lastSessionDate: null,
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
      },

      // Achievements
      achievements: ACHIEVEMENTS,

      // UI State
      environment: 'sphere',
      focusModeEnabled: false,
      ambientSound: null,
      ambientVolume: 0.5,
      sidebarOpen: true,
      isPanelOpen: true,
      activePanel: 'tasks',

      // ─── Timer Actions ─────────────────────────────────────────────

      startTimer: () => {
        const { timerSettings, timerPhase } = get();
        set({
          timerStatus: 'running',
          timeRemaining: getPhaseDuration(timerSettings, timerPhase),
        });
      },

      pauseTimer: () => set({ timerStatus: 'paused' }),

      resumeTimer: () => set({ timerStatus: 'running' }),

      resetTimer: () => {
        const { timerSettings, timerPhase } = get();
        set({
          timerStatus: 'idle',
          timeRemaining: getPhaseDuration(timerSettings, timerPhase),
        });
      },

      skipPhase: () => {
        const state = get();
        state.completePhase();
      },

      tick: () => {
        const { timeRemaining, timerStatus } = get();
        if (timerStatus !== 'running') return;
        
        if (timeRemaining <= 1) {
          get().completePhase();
        } else {
          set({ timeRemaining: timeRemaining - 1 });
        }
      },

      completePhase: () => {
        const state = get();
        const { timerPhase, completedSessions, timerSettings, activeTaskId } = state;
        
        playAlarmSound();

        if (timerPhase === 'focus') {
          // Record session
          const session: Session = {
            id: generateId(),
            taskId: activeTaskId,
            duration: timerSettings.focusDuration * 60,
            type: 'focus',
            completed: true,
            timestamp: Date.now(),
          };

          const newCompletedSessions = completedSessions + 1;
          const isLongBreak = newCompletedSessions >= timerSettings.sessionsBeforeLongBreak;
          const nextPhase: TimerPhase = isLongBreak ? 'longBreak' : 'shortBreak';
          
          sendNotification('Focus Complete!', `Time for a ${isLongBreak ? 'long' : 'short'} break.`);

          // Update task pomodoros
          let updatedTasks = state.tasks;
          if (activeTaskId) {
            updatedTasks = state.tasks.map(t =>
              t.id === activeTaskId
                ? { ...t, completedPomodoros: t.completedPomodoros + 1, status: 'in-progress' as TaskStatus }
                : t
            );
          }

          // Update streak
          const today = getDateString();
          const yesterday = getDateString(Date.now() - 86400000);
          let { currentStreak, longestStreak, lastSessionDate } = state.stats;
          
          if (lastSessionDate !== today) {
            if (lastSessionDate === yesterday) {
              currentStreak += 1;
            } else if (lastSessionDate !== today) {
              currentStreak = 1;
            }
            longestStreak = Math.max(longestStreak, currentStreak);
          }

          set({
            sessions: [...state.sessions, session],
            timerPhase: nextPhase,
            timerStatus: 'idle',
            timeRemaining: getPhaseDuration(timerSettings, nextPhase),
            completedSessions: isLongBreak ? 0 : newCompletedSessions,
            tasks: updatedTasks,
            stats: {
              ...state.stats,
              totalFocusTime: state.stats.totalFocusTime + timerSettings.focusDuration * 60,
              totalSessions: state.stats.totalSessions + 1,
              currentStreak,
              longestStreak,
              lastSessionDate: today,
            },
          });

          // Award XP and check achievements
          get().addXP(25);
          get().checkAchievements();
        } else {
          // Break completed, back to focus
          sendNotification('Break Over!', 'Time to get back to focus.');
          
          set({
            timerPhase: 'focus',
            timerStatus: 'idle',
            timeRemaining: getPhaseDuration(timerSettings, 'focus'),
          });
        }
      },

      updateTimerSettings: (settings) => {
        const newSettings = { ...get().timerSettings, ...settings };
        set({
          timerSettings: newSettings,
          timeRemaining: getPhaseDuration(newSettings, get().timerPhase),
          timerStatus: 'idle',
        });
      },

      // ─── Task Actions ──────────────────────────────────────────────

      addTask: (task) => {
        const newTask: Task = {
          ...task,
          id: generateId(),
          completedPomodoros: 0,
          status: 'todo',
          createdAt: Date.now(),
        };
        set({ tasks: [...get().tasks, newTask] });
      },

      updateTask: (id, updates) => {
        set({
          tasks: get().tasks.map(t => t.id === id ? { ...t, ...updates } : t),
        });
      },

      deleteTask: (id) => {
        set({
          tasks: get().tasks.filter(t => t.id !== id),
          activeTaskId: get().activeTaskId === id ? null : get().activeTaskId,
        });
      },

      clearCompletedTasks: () => {
        set({
          tasks: get().tasks.filter(t => t.status !== 'done'),
        });
      },

      setActiveTask: (id) => set({ activeTaskId: id }),

      completeTask: (id) => {
        set({
          tasks: get().tasks.map(t =>
            t.id === id ? { ...t, status: 'done' as TaskStatus } : t
          ),
        });
        get().addXP(50);
        get().checkAchievements();
      },

      // ─── UI Actions ────────────────────────────────────────────────

      setEnvironment: (env) => set({ environment: env }),

      toggleFocusMode: () => set({ focusModeEnabled: !get().focusModeEnabled }),

      setAmbientSound: (sound) => set({ ambientSound: sound }),

      setAmbientVolume: (volume) => set({ ambientVolume: volume }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      togglePanel: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),
      setPanelOpen: (isOpen) => set({ isPanelOpen: isOpen }),
      setActivePanel: (panel) => set({ activePanel: panel, isPanelOpen: true }),

      // ─── Stats & Achievements ──────────────────────────────────────

      checkAchievements: () => {
        const { stats, tasks } = get();
        const completedTasks = tasks.filter(t => t.status === 'done').length;

        const updated = get().achievements.map(a => {
          if (a.unlocked) return a;
          
          let achieved = false;
          switch (a.type) {
            case 'sessions':
              achieved = stats.totalSessions >= a.requirement;
              break;
            case 'streak':
              achieved = stats.longestStreak >= a.requirement;
              break;
            case 'hours':
              achieved = (stats.totalFocusTime / 3600) >= a.requirement;
              break;
            case 'tasks':
              achieved = completedTasks >= a.requirement;
              break;
          }

          return achieved ? { ...a, unlocked: true, unlockedAt: Date.now() } : a;
        });

        set({ achievements: updated });
      },

      addXP: (amount) => {
        const { stats } = get();
        let newXP = stats.xp + amount;
        let newLevel = stats.level;
        let newXPToNext = stats.xpToNextLevel;

        while (newXP >= newXPToNext) {
          newXP -= newXPToNext;
          newLevel += 1;
          newXPToNext = Math.floor(newXPToNext * 1.5);
        }

        set({
          stats: {
            ...stats,
            xp: newXP,
            level: newLevel,
            xpToNextLevel: newXPToNext,
          },
        });
      },
    }),
    {
      name: 'focussphere-storage',
      partialize: (state) => ({
        tasks: state.tasks,
        sessions: state.sessions,
        stats: state.stats,
        achievements: state.achievements,
        timerSettings: state.timerSettings,
        environment: state.environment,
      }),
    }
  )
);
