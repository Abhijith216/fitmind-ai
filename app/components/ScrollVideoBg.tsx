'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, ArrowDownUp } from 'lucide-react';
/** A paused video whose position follows scrolling; no autoplay, loop or frame cache. */
export default function ScrollVideoBg({
  className = '',
  controls = true,
}: {
  className?: string;
  controls?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const scene = element.closest<HTMLElement>('[data-scroll-scene], .auth-page');
    if (!scene) return;
    const pinned = scene.hasAttribute('data-scroll-scene');
    let userPaused = false,
      userAllowed = false,
      inView = true,
      frame = 0;
    const motionAllowed = () =>
      !userPaused && (userAllowed || (!preference.matches && !connection?.saveData));
    const seek = () => {
      frame = 0;
      if (
        document.hidden ||
        !inView ||
        !motionAllowed() ||
        element.seeking ||
        !Number.isFinite(element.duration) ||
        element.duration <= 0
      )
        return;
      const stage = element.closest<HTMLElement>('.reference-hero');
      const range = pinned
        ? scene.offsetHeight - (stage?.offsetHeight ?? innerHeight)
        : Math.max(scene.offsetHeight, innerHeight);
      const progress = Math.max(
        0,
        Math.min(1, -scene.getBoundingClientRect().top / Math.max(1, range)),
      );
      const target = progress * Math.max(0, element.duration - 1 / 30);
      if (Math.abs(element.currentTime - target) >= 1 / 60) element.currentTime = target;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(seek);
    };
    const configure = () => {
      setPaused(!motionAllowed());
      schedule();
    };
    const toggle = (event: Event) => {
      userPaused = (event as CustomEvent<boolean>).detail;
      userAllowed = !userPaused;
      configure();
    };
    const observer = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      schedule();
    });
    observer.observe(element);
    preference.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    element.addEventListener('loadedmetadata', schedule);
    element.addEventListener('seeked', schedule);
    element.addEventListener('fitmind-toggle-motion', toggle);
    element.pause();
    queueMicrotask(configure);
    return () => {
      element.pause();
      cancelAnimationFrame(frame);
      observer.disconnect();
      preference.removeEventListener('change', configure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      element.removeEventListener('loadedmetadata', schedule);
      element.removeEventListener('seeked', schedule);
      element.removeEventListener('fitmind-toggle-motion', toggle);
    };
  }, []);
  return (
    <div className={'scroll-video-background ' + className}>
      <video
        ref={video}
        muted
        playsInline
        preload="metadata"
        poster="/media/reference-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
        onLoadedData={() => setReady(true)}
        onError={(event) => {
          // A source fallback can emit an error while the selected video is healthy.
          if (event.target !== event.currentTarget || !event.currentTarget.error) return;
          setReady(false);
          setPaused(true);
        }}
        data-ready={ready}
      >
        <source
          src="/media/reference-scroll-mobile.mp4"
          media="(max-width: 640px)"
          type="video/mp4"
        />
        <source src="/media/reference-scroll.mp4" type="video/mp4" />
      </video>
      {controls && (
        <button
          className="video-motion-control"
          aria-label={paused ? 'Enable scroll animation' : 'Pause scroll animation'}
          onClick={() => {
            const element = video.current;
            if (!element) return;
            element.dispatchEvent(new CustomEvent('fitmind-toggle-motion', { detail: !paused }));
          }}
        >
          {paused ? <ArrowDownUp size={16} /> : <Pause size={16} />}
          <span>{paused ? 'Enable scroll motion' : 'Pause scroll motion'}</span>
        </button>
      )}
    </div>
  );
}
