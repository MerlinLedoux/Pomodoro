/** Phases possibles du Pomodoro */
export type PomodoroPhase = 'IDLE' | 'WORK' | 'BREAK';

/** Modes de travail disponibles (work/break en secondes) */
export interface PomodoroMode {
  label: string;
  workDuration: number;
  breakDuration: number;
}

/** État complet du Pomodoro géré par le reducer */
export interface PomodoroState {
  phase: PomodoroPhase;
  mode: PomodoroMode;
  secondsRemaining: number;
  isRunning: boolean;
  /** Progression entre 0 (début) et 1 (fin) */
  progress: number;
  completedPomodoros: number;
}

/** Actions du reducer */
export type PomodoroAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK' }
  | { type: 'SET_MODE'; payload: PomodoroMode }
  | { type: 'PHASE_COMPLETE' };

/** Playlist YouTube prédéfinie */
export interface YoutubePlaylist {
  name: string;
  videos: YoutubeVideo[];
}

export interface YoutubeVideo {
  id: string;
  title: string;
}

/** État du player YouTube */
export interface YoutubePlayerState {
  isReady: boolean;
  isPlaying: boolean;
  currentVideoIndex: number;
}
