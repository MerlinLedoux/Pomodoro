import type { PomodoroMode } from '../types/pomodoro.types';
import { POMODORO_MODES } from '../services/timerUtils';

interface ModeSelectorProps {
  currentMode: PomodoroMode;
  onSelect: (mode: PomodoroMode) => void;
  disabled: boolean;
}

export default function ModeSelector({ currentMode, onSelect, disabled }: ModeSelectorProps) {
  return (
    <div className="flex gap-3">
      {POMODORO_MODES.map((mode) => {
        const isActive = mode.label === currentMode.label;
        return (
          <button
            key={mode.label}
            onClick={() => onSelect(mode)}
            disabled={disabled}
            className={`
              rounded-lg px-4 py-2 text-sm font-medium transition-all
              ${isActive
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}
              disabled:opacity-40 disabled:cursor-not-allowed
            `}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
