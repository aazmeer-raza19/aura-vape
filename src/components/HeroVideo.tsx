"use client";

import { useEffect, useRef, useState } from "react";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const play = async () => {
      try {
        video.muted = true;
        await video.play();
        setReady(true);
      } catch {
        const onClick = () => {
          video.play().then(() => setReady(true));
          document.removeEventListener("click", onClick);
        };
        document.addEventListener("click", onClick, { once: true });
      }
    };

    if (video.readyState >= 3) {
      play();
    } else {
      video.addEventListener("canplay", play, { once: true });
    }

    return () => video.removeEventListener("canplay", play);
  }, []);

  return (
    <div className="hero-video-wrapper" aria-hidden>
      <div className={`hero-video-placeholder ${ready ? "opacity-0" : "opacity-100"}`} />

      <video
        ref={videoRef}
        className={`hero-video-element ${ready ? "hero-video-ready" : ""}`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        controls={false}
        controlsList="nodownload noplaybackrate noremoteplayback"
      >
        <source src="/videos/smoke.mp4" type="video/mp4" />
      </video>

      <div className="hero-video-overlay" />
    </div>
  );
}
