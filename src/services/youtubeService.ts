import type { YoutubePlaylist } from '../types/pomodoro.types';

/** Playlists prédéfinies — vidéos lo-fi / ambiance de travail */
export const PLAYLISTS: YoutubePlaylist[] = [
  {
    name: 'Lo-Fi Hip Hop',
    videos: [
      { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio - beats to relax/study to' },
      { id: '5qap5aO4i9A', title: 'lofi hip hop radio - beats to sleep/chill to' },
    ],
  },
  {
    name: 'Nature Sounds',
    videos: [
      { id: 'eKFTSSKCzWA', title: 'Relaxing Rain and Thunder Sounds' },
      { id: 'f77SKdyn-Mc', title: 'Forest Birdsong - Nature Sounds' },
    ],
  },
  {
    name: 'Classical Focus',
    videos: [
      { id: 'mIYzp5rcTvU', title: 'Classical Music for Studying & Brain Power' },
      { id: 'WPni755-Krg', title: 'Mozart - Classical Music for Studying' },
    ],
  },
];

/**
 * Charge le script de l'API YouTube IFrame.
 * Résout la promesse quand `YT.Player` est prêt.
 */
export function loadYoutubeApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }

    // Callback globale attendue par l'API YouTube
    const existingCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      existingCallback?.();
      resolve();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => reject(new Error('Failed to load YouTube IFrame API'));
      document.head.appendChild(script);
    }
  });
}

/**
 * Crée un player YouTube dans l'élément donné.
 * Retourne l'instance YT.Player pour contrôle programmatique.
 */
export function createPlayer(
  elementId: string,
  videoId: string,
  onReady?: () => void,
  onStateChange?: (state: number) => void,
): YT.Player {
  return new YT.Player(elementId, {
    videoId,
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 0,
      controls: 1,
      modestbranding: 1,
      rel: 0,
    },
    events: {
      onReady: () => onReady?.(),
      onStateChange: (event) => onStateChange?.(event.data),
    },
  });
}
