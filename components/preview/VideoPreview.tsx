"use client"

import { useEffect, useRef, useState } from "react";
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import { IconLoader2, IconAlertCircle } from "@tabler/icons-react";

interface VideoPlayerProps {
  src: string;
  useFixedFrame?: boolean;
}

export default function VideoPlayer({ src, useFixedFrame = false }: VideoPlayerProps) {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Make sure Video.js player is only initialized once
    if (!playerRef.current && videoRef.current) {
      const videoElement = document.createElement("video");
      videoElement.classList.add('video-js', 'vjs-big-play-centered');
      videoRef.current.appendChild(videoElement);

      const player = playerRef.current = videojs(videoElement, {
        controls: true,
        responsive: !useFixedFrame,
        fluid: !useFixedFrame,
        preload: 'auto',
        aspectRatio: useFixedFrame ? undefined : '16:9',
        width: useFixedFrame ? 1280 : undefined,
        height: useFixedFrame ? 720 : undefined,
        playbackRates: [0.5, 1, 1.5, 2],
        controlBar: {
          volumePanel: {
            inline: false
          }
        },
        sources: [{
          src: src,
          type: 'video/mp4'
        }]
      }, () => {
        console.log('Video.js player is ready');
        setIsLoading(false);
      });

      // Error handling
      player.on('error', () => {
        console.error('Video error:', player.error());
        setHasError(true);
        setIsLoading(false);
      });

      // Loading events
      player.on('loadstart', () => setIsLoading(true));
      player.on('canplay', () => setIsLoading(false));

    } else if (playerRef.current) {
      // Update source if it changes
      const player = playerRef.current;
      player.src({ src: src, type: 'video/mp4' });
    }
  }, [src, useFixedFrame]);

  // Dispose the Video.js player when the component unmounts
  useEffect(() => {
    const player = playerRef.current;

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  return (
    <div className={useFixedFrame ? "w-full flex justify-center" : "w-full max-w-5xl mx-auto"}>
      <div className={`relative rounded-xl overflow-hidden bg-black shadow-2xl ${useFixedFrame ? 'w-auto' : 'w-full'}`}>
        
        {/* Loading State */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-50">
            <div className="flex flex-col items-center gap-3">
              <IconLoader2 className="size-10 text-white animate-spin" />
              <p className="text-white/70 text-sm">Loading video...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-50">
            <div className="flex flex-col items-center gap-3 text-center px-4">
              <IconAlertCircle className="size-12 text-red-400" />
              <p className="text-white font-medium">Failed to load video</p>
              <p className="text-white/60 text-sm">The video may be corrupted or unavailable</p>
            </div>
          </div>
        )}

        {/* Video.js player container */}
        <div data-vjs-player>
          <div ref={videoRef} className="video-container" />
        </div>
      </div>

      {/* Video Info */}
      <div className="mt-4 px-2 text-center">
        <p className="text-xs text-muted-foreground">
          Use controls to play, adjust volume, and go fullscreen
        </p>
      </div>
    </div>
  );
}