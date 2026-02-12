import { useReducer, useEffect, useCallback, useRef } from 'react';
import type { PomodoroState, PomodoroAction, PomodoroMode } from '../types/pomodoro.types';
import {
  POMODORO_MODES,
  getTotalDuration,
  computeProgress,
  playNotificationSound,
  loadCompletedCount,
  saveCompletedCount,
} from '../services/timerUtils';

// ── Reducer ────────────────────────────────────────────────────────

function pomodoroReducer(state: PomodoroState, action: PomodoroAction): PomodoroState {
  switch (action.type) {
    case 'START':
      if (state.phase === 'IDLE') {
        const total = state.mode.workDuration;
        return {
          ...state,
          phase: 'WORK',
          secondsRemaining: total,
          isRunning: true,
          progress: 0,
        };
      }
      return { ...state, isRunning: true };

    case 'PAUSE':
      return { ...state, isRunning: false };

    case 'RESET':
      return createInitialState(state.mode, state.completedPomodoros);

    case 'TICK': {
      if (!state.isRunning || state.phase === 'IDLE') return state;

      const next = state.secondsRemaining - 1;
      if (next >= 0) {
        const total = getTotalDuration(state.mode, state.phase);
        return {
          ...state,
          secondsRemaining: next,
          progress: computeProgress(next, total),
        };
      }
      // Le temps est écoulé — on laisse PHASE_COMPLETE gérer la transition
      return state;
    }

    case 'PHASE_COMPLETE': {
      if (state.phase === 'WORK') {
        const newCount = state.completedPomodoros + 1;
        return {
          ...state,
          phase: 'BREAK',
          secondsRemaining: state.mode.breakDuration,
          progress: 0,
          isRunning: true,
          completedPomodoros: newCount,
        };
      }
      // Fin du BREAK → retour à IDLE
      return createInitialState(state.mode, state.completedPomodoros);
    }

    case 'SET_MODE': {
      return createInitialState(action.payload, state.completedPomodoros);
    }

    default:
      return state;
  }
}

function createInitialState(mode: PomodoroMode, completedPomodoros = 0): PomodoroState {
  return {
    phase: 'IDLE',
    mode,
    secondsRemaining: mode.workDuration,
    isRunning: false,
    progress: 0,
    completedPomodoros,
  };
}

// ── Hook ───────────────────────────────────────────────────────────

export function usePomodoro() {
  const [state, dispatch] = useReducer(
    pomodoroReducer,
    POMODORO_MODES[0],
    (mode) => createInitialState(mode, loadCompletedCount()),
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick toutes les secondes quand le timer tourne
  useEffect(() => {
    if (state.isRunning) {
      intervalRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isRunning]);

  // Détection de fin de phase (secondsRemaining atteint 0)
  useEffect(() => {
    if (state.isRunning && state.secondsRemaining === 0 && state.phase !== 'IDLE') {
      playNotificationSound();
      dispatch({ type: 'PHASE_COMPLETE' });
    }
  }, [state.secondsRemaining, state.isRunning, state.phase]);

  // Persistance du compteur
  useEffect(() => {
    saveCompletedCount(state.completedPomodoros);
  }, [state.completedPomodoros]);

  const start = useCallback(() => dispatch({ type: 'START' }), []);
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  const setMode = useCallback(
    (mode: PomodoroMode) => dispatch({ type: 'SET_MODE', payload: mode }),
    [],
  );

  return { state, start, pause, reset, setMode };
}

// Export pour les tests
export { pomodoroReducer, createInitialState };
