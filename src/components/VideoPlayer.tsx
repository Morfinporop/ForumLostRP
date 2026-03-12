import { useState, useRef, useEffect, useCallback } from 'react';

interface VideoPlayerProps {
  src: string;
  className?: string;
  showWatermark?: boolean;
}

export default function VideoPlayer({ src, className = '', showWatermark = true }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setCurrentTime(video.currentTime);
    const onMeta = () => setDuration(video.duration);
    const onEnded = () => setIsPlaying(false);
    const onFS = () => setIsFullscreen(!!document.fullscreenElement);

    video.addEventListener('timeupdate', onTime);
    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('ended', onEnded);
    document.addEventListener('fullscreenchange', onFS);
    return () => {
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('loadedmetadata', onMeta);
      video.removeEventListener('ended', onEnded);
      document.removeEventListener('fullscreenchange', onFS);
    };
  }, []);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimeout.current);
    if (isPlaying) {
      hideTimeout.current = setTimeout(() => setShowControls(false), 3000);
    }
  }, [isPlaying]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
      setShowControls(true);
      clearTimeout(hideTimeout.current);
    } else {
      video.play();
      setIsPlaying(true);
      resetHideTimer();
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const progress = progressRef.current;
    if (!video || !progress || !duration) return;
    const rect = progress.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = pos * duration;
    setCurrentTime(pos * duration);
  };

  const handleProgressMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleProgressClick(e);
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => {
      const video = videoRef.current;
      const progress = progressRef.current;
      if (!video || !progress || !duration) return;
      const rect = progress.getBoundingClientRect();
      const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      video.currentTime = pos * duration;
      setCurrentTime(pos * duration);
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDragging, duration]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const val = parseFloat(e.target.value);
    video.volume = val;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      const v = volume || 1;
      video.volume = v;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // Рабочее скачивание
  const handleDownload = async () => {
    try {
      const filename = `LostRP_video_${Date.now()}.mp4`;
      if (src.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = src;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
      const response = await fetch(src, { mode: 'cors' });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      const link = document.createElement('a');
      link.href = src;
      link.target = '_blank';
      link.download = `LostRP_video_${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const formatTime = (t: number) => {
    if (!t || isNaN(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className={`relative group bg-black rounded-2xl overflow-hidden select-none ${className}`}
      onMouseMove={resetHideTimer}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        style={{ cursor: 'pointer' }}
      />

      {/* Водяной знак */}
      {showWatermark && <div className="watermark">LostRP</div>}

      {/* Оверлей Play */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.25)' }}
        >
          <div className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '2px solid rgba(255,255,255,0.2)' }}>
            <img src="https://api.iconify.design/ph:play-fill.svg?color=%23ffffff" alt="" className="w-8 h-8 ml-1" />
          </div>
        </button>
      )}

      {/* Контролы */}
      <div
        className="absolute bottom-0 left-0 right-0 transition-opacity duration-300"
        style={{
          opacity: showControls ? 1 : 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)',
          padding: '32px 16px 16px',
          pointerEvents: showControls ? 'auto' : 'none',
        }}
      >
        {/* Прогресс-бар */}
        <div
          ref={progressRef}
          className="w-full mb-3 cursor-pointer group/bar"
          style={{ height: '20px', display: 'flex', alignItems: 'center' }}
          onMouseDown={handleProgressMouseDown}
          onClick={handleProgressClick}
        >
          <div className="w-full rounded-full relative" style={{ height: '4px', background: 'rgba(255,255,255,0.2)' }}>
            <div
              className="h-full rounded-full relative"
              style={{ width: `${progress}%`, background: 'white', transition: isDragging ? 'none' : 'width 0.1s' }}
            >
              <div
                className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full transition-transform duration-150"
                style={{ width: '12px', height: '12px', background: 'white', transform: 'translateX(50%) translateY(-50%)', boxShadow: '0 0 6px rgba(0,0,0,0.5)' }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg transition-all duration-150 hover:bg-white/20 hover:scale-110"
            >
              <img
                src={isPlaying
                  ? "https://api.iconify.design/ph:pause-fill.svg?color=%23ffffff"
                  : "https://api.iconify.design/ph:play-fill.svg?color=%23ffffff"
                }
                alt=""
                className="w-5 h-5"
              />
            </button>

            {/* Громкость */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-2 rounded-lg transition-all duration-150 hover:bg-white/20 hover:scale-110"
              >
                <img
                  src={isMuted || volume === 0
                    ? "https://api.iconify.design/ph:speaker-x-fill.svg?color=%23ffffff"
                    : volume < 0.5
                      ? "https://api.iconify.design/ph:speaker-low-fill.svg?color=%23ffffff"
                      : "https://api.iconify.design/ph:speaker-high-fill.svg?color=%23ffffff"
                  }
                  alt=""
                  className="w-5 h-5"
                />
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 sm:w-20 cursor-pointer"
                style={{
                  height: '4px',
                  appearance: 'none',
                  background: `linear-gradient(to right, white ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.3) ${(isMuted ? 0 : volume) * 100}%)`,
                  borderRadius: '2px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Время */}
            <span className="text-xs text-white/80 font-medium tabular-nums whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* Скачать */}
            <button
              onClick={handleDownload}
              className="p-2 rounded-lg transition-all duration-150 hover:bg-white/20 hover:scale-110"
              title="Скачать видео"
            >
              <img src="https://api.iconify.design/ph:download-bold.svg?color=%23ffffff" alt="" className="w-5 h-5" />
            </button>

            {/* Полный экран */}
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg transition-all duration-150 hover:bg-white/20 hover:scale-110"
              title={isFullscreen ? 'Выйти из полного экрана' : 'Полный экран'}
            >
              <img
                src={isFullscreen
                  ? "https://api.iconify.design/ph:corners-in-bold.svg?color=%23ffffff"
                  : "https://api.iconify.design/ph:corners-out-bold.svg?color=%23ffffff"
                }
                alt=""
                className="w-5 h-5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
