import type { PomodoroMode, PomodoroPhase } from '../types/pomodoro.types';

/** Modes prédéfinis */
export const POMODORO_MODES: PomodoroMode[] = [
  { label: '25 / 5', workDuration: 25 * 60, breakDuration: 5 * 60 },
  { label: '45 / 15', workDuration: 45 * 60, breakDuration: 15 * 60 },
];

/** Durée totale de la phase en cours */
export function getTotalDuration(mode: PomodoroMode, phase: PomodoroPhase): number {
  if (phase === 'WORK') return mode.workDuration;
  if (phase === 'BREAK') return mode.breakDuration;
  return 0;
}

/** Calcule la progression (0 → 1) à partir du temps restant */
export function computeProgress(
  secondsRemaining: number,
  totalDuration: number,
): number {
  if (totalDuration === 0) return 0;
  return 1 - secondsRemaining / totalDuration;
}

/** Formate les secondes en MM:SS */
export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Joue un son de notification via l'API Web Audio */
export function playNotificationSound(): void {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.frequency.value = 880;
    oscillator.type = 'sine';
    gain.gain.value = 0.3;

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    oscillator.stop(ctx.currentTime + 0.8);
  } catch {
    // Web Audio non supporté — silencieux
  }
}

/** Persistance du nombre de pomodoros complétés */
const STORAGE_KEY = 'pomodoro_completed_count';

export function loadCompletedCount(): number {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveCompletedCount(count: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(count));
  } catch {
    // localStorage indisponible
  }
}
