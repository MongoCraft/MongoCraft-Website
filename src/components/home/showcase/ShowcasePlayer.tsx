import { useEffect, useRef, useState } from "preact/hooks";
import {
  ArrowsPointingOutIcon,
  PauseIcon,
  PlayIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
} from "@heroicons/react/24/solid";

const faDigits = (value: number) =>
  Math.max(0, Math.floor(value)).toLocaleString("fa-IR", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) return "۰۰:۰۰";
  return `${faDigits(value / 60)}:${faDigits(value % 60)}`;
};

export default function ShowcasePlayer() {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  // `preload="metadata"` can finish before the island hydrates, so the
  // `loadedmetadata` event may have already fired. Read the video state on
  // mount as well, otherwise duration stays 0 and the seek bar never enables.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const sync = () => {
      if (Number.isFinite(video.duration)) setDuration(video.duration);
      setCurrent(video.currentTime);
    };

    sync();
    video.addEventListener("loadedmetadata", sync);
    video.addEventListener("durationchange", sync);

    return () => {
      video.removeEventListener("loadedmetadata", sync);
      video.removeEventListener("durationchange", sync);
    };
  }, []);

  // Keep the seek bar and current time in sync while playing.
  useEffect(() => {
    if (!playing) return;

    let frame = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video) setCurrent(video.currentTime);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  const startShowcase = () => {
    const video = videoRef.current;
    if (!video || started) return;

    setStarted(true);
    video.play().catch(() => {
      setStarted(false);
      setPlaying(false);
    });
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || !started) return;

    if (video.paused) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const seek = (event: Event) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const time = Number((event.currentTarget as HTMLInputElement).value);
    if (!Number.isFinite(time)) return;
    video.currentTime = time;
    setCurrent(time);
  };

  const toggleFullscreen = () => {
    const player = playerRef.current;
    if (!player) return;

    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void player.requestFullscreen?.();
    }
  };

  return (
    <div
      ref={playerRef}
      class={`showcase-player${started ? " is-started" : ""}`}
    >
      <video
        ref={videoRef}
        class="showcase-player__video"
        src="/showcase.mp4"
        poster="/showcase-poster.jpg"
        preload="metadata"
        playsInline
        aria-label="نمایش دنیای سرور مونگو کرفت"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) =>
          setCurrent(event.currentTarget.currentTime)
        }
      />

      <div
        class={`showcase-player__overlay${started ? " is-hidden" : ""}`}
        aria-hidden={started}
      >
        <button
          type="button"
          class="showcase-player__title"
          onClick={startShowcase}
          disabled={started}
        >
          <span class="showcase-player__eyebrow">MONGOCRAFT SHOWCASE</span>
          <span class="showcase-player__title-text">سرور را از نزدیک ببین</span>
          <span class="showcase-player__hint">
            <PlayIcon class="showcase-player__icon" />
            پخش تیزر
          </span>
        </button>
      </div>

      <div class="showcase-player__controls">
        <button
          type="button"
          class="showcase-player__button"
          aria-label={playing ? "توقف" : "پخش"}
          disabled={!started}
          onClick={togglePlay}
        >
          {playing ? (
            <PauseIcon class="showcase-player__icon" />
          ) : (
            <PlayIcon class="showcase-player__icon" />
          )}
        </button>

        <span class="showcase-player__time">{formatTime(current)}</span>

        <input
          class="showcase-player__seek"
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={current}
          style={{ "--seek": `${progress}%` }}
          aria-label="زمان ویدیو"
          disabled={duration === 0}
          onInput={seek}
        />

        <span class="showcase-player__time">{formatTime(duration)}</span>

        <button
          type="button"
          class="showcase-player__button"
          aria-label={muted ? "روشن کردن صدا" : "قطع صدا"}
          disabled={!started}
          onClick={toggleMute}
        >
          {muted ? (
            <SpeakerXMarkIcon class="showcase-player__icon" />
          ) : (
            <SpeakerWaveIcon class="showcase-player__icon" />
          )}
        </button>

        <button
          type="button"
          class="showcase-player__button"
          aria-label="تمام‌صفحه"
          onClick={toggleFullscreen}
        >
          <ArrowsPointingOutIcon class="showcase-player__icon" />
        </button>
      </div>
    </div>
  );
}

