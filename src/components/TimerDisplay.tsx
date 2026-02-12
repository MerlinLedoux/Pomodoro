import type { PomodoroState } from '../types/pomodoro.types';
import { formatTime } from '../services/timerUtils';

interface TimerDisplayProps {
  state: PomodoroState;
}

const PHASE_LABELS: Record<PomodoroState['phase'], string> = {
  IDLE: 'Ready',
  WORK: 'Focus',
  BREAK: 'Break',
};

const PHASE_COLORS: Record<PomodoroState['phase'], string> = {
  IDLE: 'text-gray-400',
  WORK: 'text-rose-400',
  BREAK: 'text-emerald-400',
};

export default function TimerDisplay({ state }: TimerDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className={`text-sm font-semibold uppercase tracking-widest ${PHASE_COLORS[state.phase]}`}>
        {PHASE_LABELS[state.phase]}
      </span>

      <time className="text-7xl font-mono font-bold tabular-nums text-white">
        {formatTime(state.secondsRemaining)}
      </time>

      <span className="text-xs text-gray-500">
        Pomodoros completed: {state.completedPomodoros}
      </span>
    </div>
  );
}
