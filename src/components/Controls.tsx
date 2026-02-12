import type { PomodoroState } from '../types/pomodoro.types';

interface ControlsProps {
  state: PomodoroState;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export default function Controls({ state, onStart, onPause, onReset }: ControlsProps) {
  const showStart = !state.isRunning;
  const showReset = state.phase !== 'IDLE';

  return (
    <div className="flex gap-4">
      {showStart ? (
        <button
          onClick={onStart}
          className="rounded-xl bg-rose-500 px-8 py-3 text-lg font-semibold text-white
                     shadow-lg shadow-rose-500/30 transition-all hover:bg-rose-400
                     hover:shadow-rose-400/40 active:scale-95"
        >
          {state.phase === 'IDLE' ? 'Start' : 'Resume'}
        </button>
      ) : (
        <button
          onClick={onPause}
          className="rounded-xl bg-amber-500 px-8 py-3 text-lg font-semibold text-white
                     shadow-lg shadow-amber-500/30 transition-all hover:bg-amber-400
                     active:scale-95"
        >
          Pause
        </button>
      )}

      {showReset && (
        <button
          onClick={onReset}
          className="rounded-xl bg-white/10 px-8 py-3 text-lg font-semibold text-gray-300
                     transition-all hover:bg-white/20 active:scale-95"
        >
          Reset
        </button>
      )}
    </div>
  );
}
