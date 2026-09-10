import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Loader } from './Loader';
import { Annotations } from './Annotations';
import { ArrowRight, ChevronDown, Globe, Database } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface HeroSceneProps {
  onLoaded: () => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({ onLoaded }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Text Overlay Refs
  const section1Ref = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section3Ref = useRef<HTMLDivElement>(null);
  const section5Ref = useRef<HTMLDivElement>(null);
  const scrollPromptRef = useRef<HTMLDivElement>(null);

  // States
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoadingComplete, setIsLoadingComplete] = useState(false);
  const [hasBooted, setHasBooted] = useState(false);
  const [scrollProgressState, setScrollProgressState] = useState(0);

  // Diagnostics States
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [tickCount, setTickCount] = useState(0);

  // Image arrays cache
  const vid1ImagesRef = useRef<HTMLImageElement[]>([]);
  const vid2ImagesRef = useRef<HTMLImageElement[]>([]);
  const scrollProgressRef = useRef(0);
  const tickCountRef = useRef(0);
  const diagScrollRef = useRef<HTMLSpanElement>(null);

  const TOTAL_FRAMES = 232;

  // Preloading sequence images
  useEffect(() => {
    let loadedCount = 0;
    const totalToLoad = TOTAL_FRAMES * 2;

    const pad = (n: number) => String(n).padStart(3, '0');

    const img1Array: HTMLImageElement[] = [];
    const img2Array: HTMLImageElement[] = [];

    const handleLoad = () => {
      loadedCount++;
      setSuccessCount((c) => c + 1);
      const percent = (loadedCount / totalToLoad) * 100;
      setLoadingProgress(percent);

      if (loadedCount === totalToLoad) {
        vid1ImagesRef.current = img1Array;
        vid2ImagesRef.current = img2Array;
        setIsLoadingComplete(true);
      }
    };

    const handleError = (e: any) => {
      loadedCount++;
      setErrorCount((c) => c + 1);
      const percent = (loadedCount / totalToLoad) * 100;
      setLoadingProgress(percent);

      console.error("Failed to load image frame:", e);

      if (loadedCount === totalToLoad) {
        vid1ImagesRef.current = img1Array;
        vid2ImagesRef.current = img2Array;
        setIsLoadingComplete(true);
      }
    };

    // Load vid1
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = `/vid1/ezgif-frame-${pad(i)}.jpg`;
      img.onload = handleLoad;
      img.onerror = handleError;
      img1Array.push(img);
    }

    // Load vid2
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = `/vid2/ezgif-frame-${pad(i)}.jpg`;
      img.onload = handleLoad;
      img.onerror = handleError;
      img2Array.push(img);
    }
  }, []);

  // Update tick count periodically for the debug HUD (prevents render loops)
  useEffect(() => {
    if (!hasBooted) return;
    const interval = setInterval(() => {
      setTickCount(tickCountRef.current);
    }, 500);
    return () => clearInterval(interval);
  }, [hasBooted]);

  // Set up GSAP scroll triggers and render loop after preloading completes
  useEffect(() => {
    if (!hasBooted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize handler
    const handleResize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Canvas drawing utility
    const drawImageCover = (image: HTMLImageElement) => {
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgWidth = image.naturalWidth || image.width;
      const imgHeight = image.naturalHeight || image.height;

      if (imgWidth === 0 || imgHeight === 0) return;

      const canvasRatio = canvasWidth / canvasHeight;
      const imgRatio = imgWidth / imgHeight;

      let drawWidth = canvasWidth;
      let drawHeight = canvasHeight;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imgRatio) {
        drawHeight = canvasWidth / imgRatio;
        offsetY = (canvasHeight - drawHeight) / 2;
      } else {
        drawWidth = canvasHeight * imgRatio;
        offsetX = (canvasWidth - drawWidth) / 2;
      }

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
    };

    // Canvas Render Loop using requestAnimationFrame
    let animationFrameId: number;
    let lastSeq = '';
    let lastFrame = -1;

    const tick = () => {
      const p = scrollProgressRef.current;
      let activeImg: HTMLImageElement | null = null;
      let seq = 'vid1';
      let frameIdx = 0;

      if (p <= 0.40) {
        // 0% -> 40% maps to vid1 (1 to 232)
        const t = p / 0.40;
        frameIdx = Math.min(Math.floor(t * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
        activeImg = vid1ImagesRef.current[frameIdx];
        seq = 'vid1';
      } else if (p <= 0.75) {
        // 40% -> 75% maps to vid2 (1 to 232)
        const t = (p - 0.40) / 0.35;
        frameIdx = Math.min(Math.floor(t * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
        activeImg = vid2ImagesRef.current[frameIdx];
        seq = 'vid2';
      } else {
        // 75% -> 100% holds final frame of vid2
        frameIdx = TOTAL_FRAMES - 1;
        activeImg = vid2ImagesRef.current[frameIdx];
        seq = 'vid2';
      }

      if (activeImg && (frameIdx !== lastFrame || seq !== lastSeq)) {
        drawImageCover(activeImg);
        lastFrame = frameIdx;
        lastSeq = seq;
        tickCountRef.current += 1;
      }

      animationFrameId = requestAnimationFrame(tick);
    };
    animationFrameId = requestAnimationFrame(tick);

    // Initial draw
    if (vid1ImagesRef.current[0]) {
      drawImageCover(vid1ImagesRef.current[0]);
    }

    // GSAP ScrollTrigger Timeline
    const scrollTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: '+=400%',
        scrub: 0.5,
        pin: true,
        pinSpacing: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollProgressRef.current = p;

          // Direct DOM update for performance HUD
          if (diagScrollRef.current) {
            diagScrollRef.current.innerText = `SCR=${(p * 100).toFixed(0)}%`;
          }

          // Throttled React state update for SVG Annotations and CTA transitions
          if (p >= 0.70 && p <= 0.96) {
            setScrollProgressState(p);
          } else if (p > 0.96) {
            setScrollProgressState(p);
          } else {
            setScrollProgressState(0);
          }
        }
      }
    });

    // Build timeline sections
    scrollTimeline
      // Section 1: 0% -> 20%
      .fromTo(section1Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1 })
      .to(section1Ref.current, { opacity: 0, y: -50, duration: 1 }, '+=1.5')

      // Scroll Prompt fades out quickly on scroll
      .to(scrollPromptRef.current, { opacity: 0, y: -20, duration: 0.8 }, 0.2)

      // Section 2: 20% -> 40%
      .fromTo(section2Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1 }, '+=0.5')
      .to(section2Ref.current, { opacity: 0, y: -50, duration: 1 }, '+=1.5')

      // Section 3: 40% -> 75%
      .fromTo(section3Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1 }, '+=0.5')
      .to(section3Ref.current, { opacity: 0, y: -50, duration: 1 }, '+=1.5')

      // Section 5: 90% -> 100%
      .fromTo(section5Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.5 }, '+=0.8');

    // Force ScrollTrigger refresh once the DOM height layout recalculation completes
    const refreshTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(refreshTimeout);
      window.removeEventListener('resize', handleResize);
      if (scrollTimeline.scrollTrigger) {
        scrollTimeline.scrollTrigger.kill();
      }
      scrollTimeline.kill();
    };
  }, [hasBooted]);

  const handleLoaderComplete = () => {
    setHasBooted(true);
    onLoaded();
  };

  // Compute values for Section 5 blue intelligence glow & CTAs
  const showSection5 = scrollProgressState >= 0.88;
  const section5Opacity = showSection5 ? Math.min((scrollProgressState - 0.88) / 0.05, 1) : 0;

  return (
    <>
      <Loader
        progress={loadingProgress}
        isFinished={isLoadingComplete}
        onComplete={handleLoaderComplete}
      />

      {hasBooted && (
        <div ref={containerRef} className="relative w-full h-screen bg-[#020202]">
          {/* Fixed Canvas Container */}
          <div className="w-full h-full overflow-hidden bg-[#020202] relative">
            <canvas ref={canvasRef} className="block w-full h-full object-cover" />

            {/* Diagnostic HUD Telemetry overlay */}
            <div className="absolute top-24 left-12 flex items-center space-x-3 tech-font text-[9px] text-textSecondary uppercase tracking-widest pointer-events-none z-30">
              <span className="text-accentPrimary font-bold">// SYS_DIAG:</span>
              <span>L_OK={successCount}</span>
              <span className={errorCount > 0 ? "text-red-500 font-extrabold animate-pulse" : ""}>L_ERR={errorCount}</span>
              <span>RAF={tickCount}</span>
              <span ref={diagScrollRef} className="text-accentPrimary">SCR=0%</span>
            </div>

            {/* Blue Intelligence Glow & Data Grid Overlay (Section 5) */}
            <div
              style={{ opacity: section5Opacity }}
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,214,255,0.1)_0%,rgba(0,80,255,0.03)_50%,transparent_80%)] mix-blend-screen pointer-events-none transition-opacity duration-500"
            />
            {showSection5 && (
              <div 
                style={{ opacity: section5Opacity * 0.4 }}
                className="absolute inset-0 bg-[linear-gradient(rgba(0,214,255,0.05)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none mix-blend-overlay animate-[pulse_4s_infinite]"
              />
            )}

            {/* Scroll Indicator Prompt */}
            <div
              ref={scrollPromptRef}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2 text-textSecondary text-[10px] tech-font tracking-[0.2em] uppercase transition-opacity duration-300"
            >
              <span>INJECT TELEMETRY</span>
              <ChevronDown className="w-4 h-4 animate-bounce text-accentPrimary" />
            </div>

            {/* Section 1 Text Overlay */}
            <div
              ref={section1Ref}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 opacity-0 select-none pointer-events-none"
            >
              <span className="text-xs md:text-sm font-bold text-accentPrimary tracking-[0.25em] uppercase mb-4 tech-font accent-glow-cyan">
                EARTH OBSERVATION INTELLIGENCE PLATFORM
              </span>
              <h1 className="text-4xl md:text-7xl font-extrabold tracking-tightest text-white leading-none uppercase max-w-4xl">
                OBSERVE EVERY SIGNAL
              </h1>
            </div>

            {/* Section 2 Text Overlay */}
            <div
              ref={section2Ref}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 opacity-0 select-none pointer-events-none"
            >
              <span className="text-xs md:text-sm font-bold text-accentPrimary tracking-[0.25em] uppercase mb-4 tech-font accent-glow-cyan">
                PRECISION TRACKING
              </span>
              <h2 className="text-4xl md:text-7xl font-extrabold tracking-tightest text-white leading-none uppercase max-w-5xl mb-4">
                PRECISION FROM ORBIT
              </h2>
              <p className="text-sm md:text-lg text-textSecondary max-w-xl font-medium tracking-wide leading-relaxed">
                Transforming raw orbital imagery and signals into actionable intelligence.
              </p>
            </div>

            {/* Section 3 Text Overlay */}
            <div
              ref={section3Ref}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 opacity-0 select-none pointer-events-none"
            >
              <span className="text-xs md:text-sm font-bold text-accentPrimary tracking-[0.25em] uppercase mb-4 tech-font accent-glow-cyan">
                SUBSYSTEM ANALYSIS
              </span>
              <h2 className="text-4xl md:text-7xl font-extrabold tracking-tightest text-white leading-none uppercase max-w-5xl mb-4">
                SEE BEYOND THE SURFACE
              </h2>
              <p className="text-sm md:text-lg text-textSecondary max-w-2xl font-medium tracking-wide leading-relaxed">
                Every sensor, node, and subsystem engineered for ultimate intelligence gather.
              </p>
            </div>

            {/* Section 4 Technical Annotations */}
            <Annotations scrollProgress={scrollProgressState} />

            {/* Section 5 Final Reveal & Call to Actions */}
            <div
              ref={section5Ref}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 opacity-0 pointer-events-none"
            >
              <span className="text-xs md:text-sm font-bold text-accentPrimary tracking-[0.25em] uppercase mb-4 tech-font accent-glow-cyan">
                GLOBAL MISSION INTEL
              </span>
              <h2 className="text-4xl md:text-7xl font-extrabold tracking-tightest text-white leading-none uppercase max-w-5xl mb-4">
                TURNING OBSERVATION<br />INTO ACTION
              </h2>
              <p className="text-sm md:text-lg text-textSecondary max-w-2xl font-medium tracking-wide mb-10 leading-relaxed">
                From real-time orbital telemetry to mission-critical, localized insights.
              </p>
              
              {/* Call to Action Buttons */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 pointer-events-auto">
                <button className="group relative flex items-center justify-center px-8 py-4 bg-accentSecondary/80 hover:bg-accentSecondary text-white font-semibold text-sm rounded-sm border border-accentPrimary/40 transition-all duration-300 backdrop-blur-md shadow-lg shadow-accentSecondary/20 overflow-hidden">
                  <span className="relative z-10 flex items-center space-x-2">
                    <span>EXPLORE MISSION INTELLIGENCE</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-accentPrimary/20 to-transparent transition-transform duration-500 ease-out" />
                </button>
                <button className="group flex items-center justify-center px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm rounded-sm border border-white/10 hover:border-white/30 transition-all duration-300 backdrop-blur-md">
                  <span>VIEW TECHNICAL ARCHITECTURE</span>
                </button>
              </div>

              {/* Extra micro HUD telemetry on GSO status */}
              <div className="absolute bottom-24 flex space-x-12 tech-font text-[10px] text-textSecondary uppercase tracking-widest">
                <div className="flex items-center space-x-2">
                  <Globe className="w-3.5 h-3.5 text-accentPrimary" />
                  <span>CONSTELLATION: ACTIVE</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Database className="w-3.5 h-3.5 text-accentPrimary" />
                  <span>TELEMETRY SYNCED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
