'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import {
  Plus,
  Trash2,
  Check,
  ChevronRight,
  Tag,
  Flag,
  Target,
} from 'lucide-react';

const priorityColors = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
};

export default function TaskPanel() {
  const {
    tasks,
    activeTaskId,
    addTask,
    deleteTask,
    clearCompletedTasks,
    setActiveTask,
    completeTask,
  } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    tags: [] as string[],
    priority: 'medium' as 'low' | 'medium' | 'high',
    estimatedPomodoros: 4,
  });
  const [tagInput, setTagInput] = useState('');

  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    addTask(newTask);
    setNewTask({ title: '', tags: [], priority: 'medium', estimatedPomodoros: 4 });
    setShowForm(false);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      setNewTask(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const activeTasks = tasks.filter(t => t.status !== 'done');
  const completedTasks = tasks.filter(t => t.status === 'done');

  return (
    <div className="panel-content">
      <div className="panel-header">
        <h3>
          <Target size={18} />
          Tasks
        </h3>
        <button className="icon-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} />
        </button>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <div className="task-form glass-card">
          <input
            type="text"
            placeholder="Task title..."
            value={newTask.title}
            onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
            className="task-input"
            autoFocus
          />

          <div className="task-form-row">
            <label>Priority</label>
            <div className="priority-selector">
              {(['low', 'medium', 'high'] as const).map(p => (
                <button
                  key={p}
                  className={`priority-btn ${newTask.priority === p ? 'active' : ''}`}
                  onClick={() => setNewTask(prev => ({ ...prev, priority: p }))}
                  style={{
                    borderColor: newTask.priority === p ? priorityColors[p] : 'transparent',
                    color: newTask.priority === p ? priorityColors[p] : 'var(--text-secondary)',
                  }}
                >
                  <Flag size={12} />
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="task-form-row">
            <label>Est. Pomodoros</label>
            <div className="pomodoro-selector">
              {[1, 2, 3, 4, 6, 8].map(n => (
                <button
                  key={n}
                  className={`pomo-btn ${newTask.estimatedPomodoros === n ? 'active' : ''}`}
                  onClick={() => setNewTask(prev => ({ ...prev, estimatedPomodoros: n }))}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="task-form-row">
            <label>Tags</label>
            <div className="tags-input-container">
              {newTask.tags.map((tag, i) => (
                <span key={i} className="tag-chip">
                  {tag}
                  <button onClick={() => setNewTask(prev => ({
                    ...prev,
                    tags: prev.tags.filter((_, j) => j !== i),
                  }))}>×</button>
                </span>
              ))}
              <input
                type="text"
                placeholder="Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="tag-input"
              />
            </div>
          </div>

          <div className="task-form-actions">
            <button className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-add" onClick={handleAddTask}>Add Task</button>
          </div>
        </div>
      )}

      {/* Active Tasks */}
      <div className="task-list">
        {activeTasks.length === 0 && !showForm && (
          <div className="empty-state">
            <Target size={32} />
            <p>No tasks yet</p>
            <span>Create a task to start tracking your focus</span>
          </div>
        )}
        
        {activeTasks.map(task => (
          <div
            key={task.id}
            className={`task-item glass-card ${activeTaskId === task.id ? 'active' : ''}`}
            onClick={() => setActiveTask(activeTaskId === task.id ? null : task.id)}
          >
            <div className="task-item-left">
              <button
                className="task-complete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  completeTask(task.id);
                }}
              >
                <Check size={14} />
              </button>
              <div className="task-item-info">
                <span className="task-item-title">{task.title}</span>
                <div className="task-item-meta">
                  <span
                    className="task-priority-dot"
                    style={{ background: priorityColors[task.priority] }}
                  />
                  <span className="task-pomo-count">
                    {task.completedPomodoros}/{task.estimatedPomodoros} 🍅
                  </span>
                  {task.tags.map((tag, i) => (
                    <span key={i} className="task-tag-mini">
                      <Tag size={10} />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="task-item-right">
              <button
                className="task-delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
              >
                <Trash2 size={14} />
              </button>
              <ChevronRight size={14} className="task-chevron" />
            </div>
          </div>
        ))}
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div className="completed-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h4 style={{ marginBottom: 0 }}>Completed ({completedTasks.length})</h4>
            <button 
              onClick={clearCompletedTasks}
              style={{ fontSize: '10px', color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px' }}
            >
              Clear All
            </button>
          </div>
          {completedTasks.map(task => (
            <div key={task.id} className="task-item completed glass-card">
              <div className="task-item-left">
                <div className="task-done-icon">
                  <Check size={14} />
                </div>
                <div className="task-item-info">
                  <span className="task-item-title done">{task.title}</span>
                  <span className="task-pomo-count">
                    {task.completedPomodoros} 🍅
                  </span>
                </div>
              </div>
              <button
                className="task-delete-btn"
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
