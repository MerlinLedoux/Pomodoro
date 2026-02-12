import { describe, it, expect } from 'vitest';
import { pomodoroReducer, createInitialState } from '../hooks/usePomodoro';
import { POMODORO_MODES } from '../services/timerUtils';
import type { PomodoroState } from '../types/pomodoro.types';

const mode25_5 = POMODORO_MODES[0];
const mode45_15 = POMODORO_MODES[1];

function makeState(overrides: Partial<PomodoroState> = {}): PomodoroState {
  return { ...createInitialState(mode25_5), ...overrides };
}

describe('pomodoroReducer', () => {
  describe('état initial', () => {
    it('crée un état IDLE avec les bonnes valeurs par défaut', () => {
      const state = createInitialState(mode25_5);
      expect(state.phase).toBe('IDLE');
      expect(state.isRunning).toBe(false);
      expect(state.secondsRemaining).toBe(25 * 60);
      expect(state.progress).toBe(0);
      expect(state.completedPomodoros).toBe(0);
    });
  });

  describe('action START', () => {
    it('passe de IDLE à WORK et démarre le timer', () => {
      const state = makeState();
      const next = pomodoroReducer(state, { type: 'START' });

      expect(next.phase).toBe('WORK');
      expect(next.isRunning).toBe(true);
      expect(next.secondsRemaining).toBe(25 * 60);
    });

    it('reprend un timer en pause sans changer la phase', () => {
      const state = makeState({ phase: 'WORK', isRunning: false, secondsRemaining: 600 });
      const next = pomodoroReducer(state, { type: 'START' });

      expect(next.phase).toBe('WORK');
      expect(next.isRunning).toBe(true);
      expect(next.secondsRemaining).toBe(600);
    });
  });

  describe('action PAUSE', () => {
    it('met le timer en pause', () => {
      const state = makeState({ phase: 'WORK', isRunning: true });
      const next = pomodoroReducer(state, { type: 'PAUSE' });

      expect(next.isRunning).toBe(false);
      expect(next.phase).toBe('WORK');
    });
  });

  describe('action RESET', () => {
    it('retourne à IDLE en conservant le compteur de pomodoros', () => {
      const state = makeState({ phase: 'WORK', isRunning: true, completedPomodoros: 3 });
      const next = pomodoroReducer(state, { type: 'RESET' });

      expect(next.phase).toBe('IDLE');
      expect(next.isRunning).toBe(false);
      expect(next.completedPomodoros).toBe(3);
    });
  });

  describe('action TICK', () => {
    it('décrémente le temps restant de 1 seconde', () => {
      const state = makeState({ phase: 'WORK', isRunning: true, secondsRemaining: 100 });
      const next = pomodoroReducer(state, { type: 'TICK' });

      expect(next.secondsRemaining).toBe(99);
    });

    it('met à jour la progression', () => {
      const state = makeState({ phase: 'WORK', isRunning: true, secondsRemaining: 750 });
      const next = pomodoroReducer(state, { type: 'TICK' });

      expect(next.progress).toBeGreaterThan(0);
      expect(next.progress).toBeLessThan(1);
    });

    it('ne fait rien si le timer est en pause', () => {
      const state = makeState({ phase: 'WORK', isRunning: false, secondsRemaining: 100 });
      const next = pomodoroReducer(state, { type: 'TICK' });

      expect(next.secondsRemaining).toBe(100);
    });

    it('ne fait rien en phase IDLE', () => {
      const state = makeState({ phase: 'IDLE', isRunning: false });
      const next = pomodoroReducer(state, { type: 'TICK' });

      expect(next).toEqual(state);
    });
  });

  describe('action PHASE_COMPLETE', () => {
    it('passe de WORK à BREAK et incrémente le compteur', () => {
      const state = makeState({
        phase: 'WORK',
        isRunning: true,
        secondsRemaining: 0,
        completedPomodoros: 2,
      });
      const next = pomodoroReducer(state, { type: 'PHASE_COMPLETE' });

      expect(next.phase).toBe('BREAK');
      expect(next.secondsRemaining).toBe(5 * 60);
      expect(next.completedPomodoros).toBe(3);
      expect(next.progress).toBe(0);
      expect(next.isRunning).toBe(true);
    });

    it('passe de BREAK à IDLE', () => {
      const state = makeState({
        phase: 'BREAK',
        isRunning: true,
        secondsRemaining: 0,
        completedPomodoros: 3,
      });
      const next = pomodoroReducer(state, { type: 'PHASE_COMPLETE' });

      expect(next.phase).toBe('IDLE');
      expect(next.isRunning).toBe(false);
    });
  });

  describe('action SET_MODE', () => {
    it('change le mode et remet à IDLE', () => {
      const state = makeState({ phase: 'WORK', isRunning: true });
      const next = pomodoroReducer(state, { type: 'SET_MODE', payload: mode45_15 });

      expect(next.phase).toBe('IDLE');
      expect(next.isRunning).toBe(false);
      expect(next.mode.label).toBe('45 / 15');
      expect(next.secondsRemaining).toBe(45 * 60);
    });
  });
});
