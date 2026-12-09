'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { HeroFocusPoint, HeroMediaType, HeroScrimStrength } from '@/lib/defaultContent';

export interface HeroMediaProps {
  mediaType?: HeroMediaType;
  imageSrc: string;
  imageAlt: string;
  isDecorative?: boolean;
  videoSrc?: string;
  scrim?: HeroScrimStrength;
  focus?: HeroFocusPoint;
  previewOnly?: boolean;
  controlsClassName?: string;
  isEn?: boolean;
}

/**
 * Maps focal-point X/Y settings to standard CSS object-position values.
 */
export function getHeroObjectPosition(focus?: HeroFocusPoint): string {
  const x = focus?.x === 'left' || focus?.x === 'right' ? focus.x : 'center';
  const y = focus?.y === 'top' || focus?.y === 'bottom' ? focus.y : 'center';
  return `${x} ${y}`;
}

/**
 * Returns brand-navy (#0C1830) directional scrim gradients for desktop (L->R) and mobile (B->T).
 */
export function getHeroScrimGradients(scrim: HeroScrimStrength = 'medium'): {
  desktop: string;
  mobile: string;
} {
  if (scrim === 'soft') {
    return {
      desktop:
        'linear-gradient(to right, rgba(12, 24, 48, 0.84) 0%, rgba(12, 24, 48, 0.68) 45%, rgba(12, 24, 48, 0.18) 75%, rgba(12, 24, 48, 0) 100%)',
      mobile:
        'linear-gradient(to top, rgba(12, 24, 48, 0.86) 0%, rgba(12, 24, 48, 0.58) 55%, rgba(12, 24, 48, 0.1) 100%)',
    };
  }
  if (scrim === 'strong') {
    return {
      desktop:
        'linear-gradient(to right, rgba(12, 24, 48, 0.96) 0%, rgba(12, 24, 48, 0.86) 45%, rgba(12, 24, 48, 0.4) 75%, rgba(12, 24, 48, 0.1) 100%)',
      mobile:
        'linear-gradient(to top, rgba(12, 24, 48, 0.96) 0%, rgba(12, 24, 48, 0.75) 55%, rgba(12, 24, 48, 0.25) 100%)',
    };
  }
  return {
    desktop:
      'linear-gradient(to right, rgba(12, 24, 48, 0.92) 0%, rgba(12, 24, 48, 0.78) 45%, rgba(12, 24, 48, 0.25) 75%, rgba(12, 24, 48, 0) 100%)',
    mobile:
      'linear-gradient(to top, rgba(12, 24, 48, 0.92) 0%, rgba(12, 24, 48, 0.6) 55%, rgba(12, 24, 48, 0.15) 100%)',
  };
}

function guessVideoMime(src: string): string {
  return src.toLowerCase().split(/[?#]/)[0].endsWith('.webm') ? 'video/webm' : 'video/mp4';
}

/**
 * Shared hero background renderer supporting priority photo poster, optional post-load ambient video,
 * brand-navy directional scrim presets, focal-point positioning, solid navy failure fallback,
 * and keyboard-accessible pause/play control.
 */
export function HeroMedia({
  mediaType = 'image',
  imageSrc,
  imageAlt,
  isDecorative = false,
  videoSrc = '',
  scrim = 'medium',
  focus,
  previewOnly = false,
  controlsClassName = 'bottom-4 right-4 lg:bottom-20 lg:right-6',
  isEn = true,
}: HeroMediaProps) {
  const [imageError, setImageError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoEligible, setVideoEligible] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setImageError(false);
  }, [imageSrc]);

  useEffect(() => {
    setVideoError(false);
    setIsPaused(false);
  }, [videoSrc, mediaType]);

  // Gate optional ambient video behind: post-load, viewport >= 768px, reduced-motion no-preference, and !saveData
  useEffect(() => {
    if (previewOnly || mediaType !== 'video' || !videoSrc) {
      setVideoEligible(false);
      return;
    }

    if (typeof window === 'undefined') return;

    const markLoaded = () => setPageLoaded(true);
    if (document.readyState === 'complete') {
      setPageLoaded(true);
    } else {
      window.addEventListener('load', markLoaded, { once: true });
    }

    const motionMq = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const evaluateEligibility = () => {
      const desktopOrTablet = window.innerWidth >= 768;
      const motionAllowed = motionMq.matches;
      const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
      setVideoEligible(desktopOrTablet && motionAllowed && !saveData);
    };

    evaluateEligibility();
    window.addEventListener('resize', evaluateEligibility);
    motionMq.addEventListener('change', evaluateEligibility);

    return () => {
      window.removeEventListener('load', markLoaded);
      window.removeEventListener('resize', evaluateEligibility);
      motionMq.removeEventListener('change', evaluateEligibility);
    };
  }, [mediaType, videoSrc, previewOnly]);

  const showVideo =
    mediaType === 'video' &&
    Boolean(videoSrc) &&
    !previewOnly &&
    pageLoaded &&
    videoEligible &&
    !videoError;

  useEffect(() => {
    if (!showVideo || !videoRef.current) return;
    if (isPaused) {
      videoRef.current.pause();
      return;
    }
    const playPromise = videoRef.current.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPaused(true);
      });
    }
  }, [showVideo, isPaused]);

  const handleTogglePlayback = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused || isPaused) {
      setIsPaused(false);
      const p = videoRef.current.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => setIsPaused(true));
      }
    } else {
      videoRef.current.pause();
      setIsPaused(true);
    }
  };

  const objectPosition = getHeroObjectPosition(focus);
  const scrimStyles = getHeroScrimGradients(scrim);
  const resolvedAlt = isDecorative ? '' : imageAlt;

  return (
    <div
      className="absolute inset-0 bg-unram-950 overflow-hidden"
      aria-hidden={isDecorative ? true : undefined}
    >
      {/* Base Priority Photo / Video Poster */}
      {!imageError && imageSrc && (
        <Image
          src={imageSrc}
          alt={resolvedAlt}
          fill
          priority={!previewOnly}
          sizes="100vw"
          onError={() => setImageError(true)}
          style={{ objectPosition }}
          className="object-cover"
        />
      )}

      {/* Optional Post-Load Muted Ambient Video Layer */}
      {showVideo && (
        <video
          key={videoSrc}
          ref={videoRef}
          muted
          loop
          playsInline
          preload="metadata"
          poster={!imageError && imageSrc ? imageSrc : undefined}
          onError={() => setVideoError(true)}
          aria-hidden="true"
          style={{ objectPosition }}
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={videoSrc} type={guessVideoMime(videoSrc)} />
        </video>
      )}

      {/* Sole Permitted Gradient Scrim: Brand Navy (#0C1830) Only */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 pointer-events-none"
        style={{ backgroundImage: scrimStyles.desktop }}
      />
      <div
        aria-hidden="true"
        className="md:hidden absolute inset-0 pointer-events-none"
        style={{ backgroundImage: scrimStyles.mobile }}
      />

      {/* Keyboard-Accessible Video Pause / Play Control */}
      {showVideo && (
        <button
          type="button"
          onClick={handleTogglePlayback}
          aria-pressed={isPaused}
          aria-label={
            isPaused
              ? isEn
                ? 'Play background video'
                : 'Putar video latar'
              : isEn
                ? 'Pause background video'
                : 'Jeda video latar'
          }
          className={`absolute z-20 inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 rounded-[4px] bg-unram-950/85 hover:bg-unram-950 border border-white/40 text-white text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-unram-950 ${controlsClassName}`}
        >
          {isPaused ? (
            <>
              <Play className="w-4 h-4 mr-1.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{isEn ? 'Play' : 'Putar'}</span>
            </>
          ) : (
            <>
              <Pause className="w-4 h-4 mr-1.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{isEn ? 'Pause' : 'Jeda'}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
