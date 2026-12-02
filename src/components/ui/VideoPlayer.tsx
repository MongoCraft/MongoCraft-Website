import {useEffect, useRef, useState} from "preact/hooks";
import type {ComponentChildren} from "preact";
import {
    ArrowsPointingOutIcon,
    PauseIcon,
    PlayIcon,
    SpeakerWaveIcon,
    SpeakerXMarkIcon,
} from "@heroicons/react/24/solid";
import {formatTime} from "@/lib/formatTime.ts";

export interface VideoPlayerLabels {
    play?: string;
    pause?: string;
    mute?: string;
    unmute?: string;
    fullscreen?: string;
    seek?: string;
}

export interface VideoPlayerProps {
    src: string;
    poster?: string;
    /** Accessible name for the video element. */
    videoLabel: string;
    className?: string;
    /** Optional start screen content, rendered inside the start button. */
    children?: ComponentChildren;
    /** Text shown under the overlay content, next to a play icon. */
    startLabel?: string;
    labels?: VideoPlayerLabels;
}

const defaultLabels: Required<VideoPlayerLabels> = {
    play: "Play",
    pause: "Pause",
    mute: "Mute",
    unmute: "Unmute",
    fullscreen: "Fullscreen",
    seek: "Seek",
};

/*
  A simple video player with a start overlay, seek bar, mute and fullscreen.
 */
export default function VideoPlayer({
    src,
    poster,
    videoLabel,
    className,
    children,
    startLabel,
    labels,
}: VideoPlayerProps) {
    const playerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const [started, setStarted] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(false);
    const [duration, setDuration] = useState(0);
    const [current, setCurrent] = useState(0);

    const text = {...defaultLabels, ...labels};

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

    const startPlayback = () => {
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
        if (!video) return;

        if (!started) {
            startPlayback();
            return;
        }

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
            class={`video-player${started ? " is-started" : ""}${className ? ` ${className}` : ""}`}
        >
            <video
                ref={videoRef}
                class="video-player__video"
                src={src}
                poster={poster}
                preload="metadata"
                playsInline
                aria-label={videoLabel}
                onClick={togglePlay}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onTimeUpdate={(event) =>
                    setCurrent(event.currentTarget.currentTime)
                }
            />

            {children && (
                <div
                    class={`video-player__overlay${started ? " is-hidden" : ""}`}
                    aria-hidden={started}
                >
                    <button
                        type="button"
                        class="video-player__overlay-button"
                        onClick={startPlayback}
                        disabled={started}
                    >
                        {children}
                        {startLabel && (
                            <span class="video-player__start-hint">
                                <PlayIcon class="video-player__icon"/>
                                {startLabel}
                            </span>
                        )}
                    </button>
                </div>
            )}

            <div class="video-player__controls">
                <button
                    type="button"
                    class="video-player__button"
                    aria-label={playing ? text.pause : text.play}
                    disabled={!started}
                    onClick={togglePlay}
                >
                    {playing ? (
                        <PauseIcon class="video-player__icon"/>
                    ) : (
                        <PlayIcon class="video-player__icon"/>
                    )}
                </button>

                <span class="video-player__time">{formatTime(duration)}</span>

                <input
                    class="video-player__seek"
                    type="range"
                    min="0"
                    max={duration || 0}
                    step="0.1"
                    value={current}
                    style={{"--seek": `${progress}%`}}
                    aria-label={text.seek}
                    disabled={duration === 0}
                    onInput={seek}
                />

                <span class="video-player__time">{formatTime(current)}</span>

                <button
                    type="button"
                    class="video-player__button"
                    aria-label={muted ? text.unmute : text.mute}
                    disabled={!started}
                    onClick={toggleMute}
                >
                    {muted ? (
                        <SpeakerXMarkIcon class="video-player__icon"/>
                    ) : (
                        <SpeakerWaveIcon class="video-player__icon"/>
                    )}
                </button>

                <button
                    type="button"
                    class="video-player__button"
                    aria-label={text.fullscreen}
                    onClick={toggleFullscreen}
                >
                    <ArrowsPointingOutIcon class="video-player__icon"/>
                </button>
            </div>
        </div>
    );
}
