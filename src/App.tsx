import { useState, useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Starfield } from './components/Starfield';
import { HeroScene } from './components/HeroScene';
import { GridOverlay } from './components/GridOverlay';

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    // Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth exponential out
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    // Synchronize Lenis scrolling with ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Standard high-res RAF loop for Lenis to avoid timing drift
    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // Trigger ScrollTrigger refresh
    ScrollTrigger.refresh();

    return () => {
      lenis.destroy();
      cancelAnimationFrame(rafId);
    };
  }, [isLoaded]);

  return (
    <main className="relative bg-[#020202] text-white min-h-screen selection:bg-accentPrimary/30 selection:text-white">
      {/* Background Starfield */}
      {isLoaded && <Starfield />}

      {/* Main Scrollytelling Scene */}
      <HeroScene onLoaded={() => setIsLoaded(true)} />

      {/* Interactive HUD Overlay */}
      {isLoaded && <GridOverlay />}
    </main>
  );
}

export default App;
