# FocusSphere 2.0

An immersive focus and productivity application with stunning 3D visualizations. FocusSphere combines task management, performance tracking, and ambient sounds to create an engaging environment for deep work and productivity.

## ✨ Features

- **3D Immersive Environment** - Dynamic 3D scenes using Three.js including interactive planets, desks, and neon grids
- **Task Management** - Create, track, and manage your daily tasks with an intuitive interface
- **Timer Controls** - Pomodoro-style timer for focused work sessions
- **Performance Stats** - Real-time analytics and productivity metrics
- **Achievement System** - Unlock achievements and track milestones
- **Challenges** - Daily and custom challenges to boost productivity
- **Ambient Sounds** - Immersive audio environment to enhance focus
- **Settings Panel** - Customizable preferences for personalized experience
- **Responsive Design** - Works seamlessly across different screen sizes

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd focussphere2.0
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 📦 Project Structure

```
src/
├── app/              # Next.js app router and main layout
├── components/
│   ├── three/        # 3D components (Desk3D, FocusSphere3D, NeonGrid3D, Planet3D, Scene)
│   └── ui/           # UI components (Panels, Controls, Effects)
└── store/            # Zustand store for state management
```

### Key Components

**3D Components:**
- `Scene.tsx` - Main Three.js scene manager
- `FocusSphere3D.tsx` - Primary focus environment sphere
- `Desk3D.tsx` - 3D desk visualization
- `NeonGrid3D.tsx` - Neon grid background
- `Planet3D.tsx` - Animated planet component

**UI Components:**
- `Sidebar.tsx` - Navigation and panel switching
- `TaskPanel.tsx` - Task creation and management
- `StatsPanel.tsx` - Performance analytics
- `TimerControls.tsx` - Pomodoro timer interface
- `SettingsPanel.tsx` - User preferences
- `AchievementsPanel.tsx` - Achievement tracking
- `ChallengesPanel.tsx` - Challenge management
- `AmbientSoundBar.tsx` - Audio control
- `CursorEffect.tsx` - Interactive cursor effects

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) - React framework
- **3D Graphics:** [Three.js](https://threejs.org) with [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com)
- **UI Icons:** [Lucide React](https://lucide.dev)
- **Animations:** [GSAP](https://greensock.com/gsap/)
- **Charts:** [Recharts](https://recharts.org)
- **Language:** [TypeScript](https://www.typescriptlang.org)

## 💡 Development

The project uses:
- **Client Components** - Interactive UI with `'use client'` directive
- **Dynamic Imports** - 3D scene loaded dynamically to avoid SSR issues
- **Zustand Store** - Centralized state management for tasks, timers, and UI state
- **TypeScript** - Full type safety across the codebase

## 📝 Configuration Files

- `next.config.ts` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.ts` - Tailwind CSS customization
- `eslint.config.mjs` - ESLint rules
- `postcss.config.mjs` - PostCSS plugins

## 🚀 Deployment

Build the application for production:
```bash
npm run build
npm start
```

The application is ready to be deployed on [Vercel](https://vercel.com) or other hosting platforms that support Next.js.

## 📄 License

This project is private and proprietary.
