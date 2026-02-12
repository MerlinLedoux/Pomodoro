import { describe, it, expect } from 'vitest';
import {
  formatTime,
  computeProgress,
  getTotalDuration,
  POMODORO_MODES,
} from '../services/timerUtils';

describe('formatTime', () => {
  it('formate 0 secondes en 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formate 90 secondes en 01:30', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  it('formate 25 minutes en 25:00', () => {
    expect(formatTime(25 * 60)).toBe('25:00');
  });

  it('formate 5 secondes en 00:05', () => {
    expect(formatTime(5)).toBe('00:05');
  });
});

describe('computeProgress', () => {
  it('retourne 0 au début (temps restant = total)', () => {
    expect(computeProgress(1500, 1500)).toBe(0);
  });

  it('retourne 1 à la fin (temps restant = 0)', () => {
    expect(computeProgress(0, 1500)).toBe(1);
  });

  it('retourne 0.5 à mi-chemin', () => {
    expect(computeProgress(750, 1500)).toBe(0.5);
  });

  it('retourne 0 si la durée totale est 0', () => {
    expect(computeProgress(0, 0)).toBe(0);
  });
});

describe('getTotalDuration', () => {
  const mode25_5 = POMODORO_MODES[0];

  it('retourne la durée de travail pour la phase WORK', () => {
    expect(getTotalDuration(mode25_5, 'WORK')).toBe(25 * 60);
  });

  it('retourne la durée de pause pour la phase BREAK', () => {
    expect(getTotalDuration(mode25_5, 'BREAK')).toBe(5 * 60);
  });

  it('retourne 0 pour la phase IDLE', () => {
    expect(getTotalDuration(mode25_5, 'IDLE')).toBe(0);
  });
});
