import { usePomodoro } from './hooks/usePomodoro';
import ThreeScene from './components/ThreeScene';
import TimerDisplay from './components/TimerDisplay';
import ModeSelector from './components/ModeSelector';
import Controls from './components/Controls';
import YoutubePlayer from './components/YoutubePlayer';

export default function App() {
  const { state, start, pause, reset, setMode } = usePomodoro();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-8 bg-gray-950 px-4 py-10">
      {/* Titre */}
      <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Pomodoro<span className="text-rose-400">Flow</span>
      </h1>

      {/* Sélecteur de mode */}
      <ModeSelector
        currentMode={state.mode}
        onSelect={setMode}
        disabled={state.isRunning}
      />

      {/* Scène 3D + Timer superposé */}
      <div className="relative flex items-center justify-center">
        <ThreeScene progress={state.progress} phase={state.phase} />
        <div className="absolute inset-0 flex items-center justify-center">
          <TimerDisplay state={state} />
        </div>
      </div>

      {/* Contrôles */}
      <Controls
        state={state}
        onStart={start}
        onPause={pause}
        onReset={reset}
      />

      {/* Lecteur YouTube */}
      <YoutubePlayer phase={state.phase} isRunning={state.isRunning} />
    </div>
  );
}
