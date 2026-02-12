import { useEffect, useRef, useState, useCallback } from 'react';
import type { PomodoroPhase, YoutubePlaylist } from '../types/pomodoro.types';
import { PLAYLISTS, loadYoutubeApi, createPlayer } from '../services/youtubeService';

interface YoutubePlayerProps {
  phase: PomodoroPhase;
  isRunning: boolean;
}

const PLAYER_ELEMENT_ID = 'yt-player';

export default function YoutubePlayer({ phase, isRunning }: YoutubePlayerProps) {
  const playerRef = useRef<YT.Player | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [playlist, setPlaylist] = useState<YoutubePlaylist>(PLAYLISTS[0]);
  const [videoIndex, setVideoIndex] = useState(0);
  const [autoPauseOnBreak, setAutoPauseOnBreak] = useState(true);

  // Charger l'API et créer le player
  useEffect(() => {
    let cancelled = false;

    loadYoutubeApi().then(() => {
      if (cancelled) return;
      const player = createPlayer(
        PLAYER_ELEMENT_ID,
        playlist.videos[videoIndex].id,
        () => setIsReady(true),
      );
      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      setIsReady(false);
    };
    // On ne recrée le player que si la playlist change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlist]);

  // Auto-play pendant WORK, auto-pause pendant BREAK
  useEffect(() => {
    if (!isReady || !playerRef.current) return;

    if (phase === 'WORK' && isRunning) {
      playerRef.current.playVideo();
    } else if (phase === 'BREAK' && autoPauseOnBreak) {
      playerRef.current.pauseVideo();
    } else if (phase === 'IDLE') {
      playerRef.current.pauseVideo();
    }
  }, [phase, isRunning, isReady, autoPauseOnBreak]);

  const handlePlaylistChange = useCallback((pl: YoutubePlaylist) => {
    setPlaylist(pl);
    setVideoIndex(0);
  }, []);

  const handleNextVideo = useCallback(() => {
    const nextIdx = (videoIndex + 1) % playlist.videos.length;
    setVideoIndex(nextIdx);
    if (isReady && playerRef.current) {
      playerRef.current.loadVideoById(playlist.videos[nextIdx].id);
    }
  }, [videoIndex, playlist, isReady]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {/* Sélecteur de playlist */}
      <div className="flex flex-wrap gap-2">
        {PLAYLISTS.map((pl) => (
          <button
            key={pl.name}
            onClick={() => handlePlaylistChange(pl)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all
              ${pl.name === playlist.name
                ? 'bg-violet-500 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
          >
            {pl.name}
          </button>
        ))}
      </div>

      {/* Player YouTube */}
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black/40">
        <div id={PLAYER_ELEMENT_ID} />
      </div>

      {/* Contrôles */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleNextVideo}
          disabled={!isReady}
          className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-gray-400
                     transition-all hover:bg-white/10 hover:text-white
                     disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next track
        </button>

        <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoPauseOnBreak}
            onChange={(e) => setAutoPauseOnBreak(e.target.checked)}
            className="accent-violet-500"
          />
          Pause on break
        </label>
      </div>
    </div>
  );
}
