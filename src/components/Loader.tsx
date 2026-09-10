import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoaderProps {
  progress: number;
  isFinished: boolean;
  onComplete: () => void;
}

const TELEMETRY_MESSAGES = [
  'INITIALIZING SECURE LINK TO ISRO MISSION CONTROL...',
  'ESTABLISHING GEOSYNCHRONOUS ORBIT TRACKING...',
  'ACQUIRING TELEMETRY STREAM FROM SATELLITE CORE...',
  'BOOTING ON-BOARD MULTI-BAND IMAGING SENSORS...',
  'PRELOADING EARTH OBSERVATION SENSOR SEQUENCE...',
  'SYNCING HIGH-FREQUENCY DATALINK TRANSMITTERS...',
  'CALIBRATING ALTIMETER AND ATMOSPHERIC RADIOMETERS...',
  'ALLOCATING DIRECT FRAME BUFFER MEMORY...',
  'COMMENCING REAL-TIME SYSTEM REVEAL...'
];

export const Loader: React.FC<LoaderProps> = ({ progress, isFinished, onComplete }) => {
  const [telemetryIndex, setTelemetryIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [charIndex, setCharIndex] = useState(0);

  // Cycle telemetry messages based on loading progress
  useEffect(() => {
    const targetMsgIndex = Math.min(
      Math.floor((progress / 100) * TELEMETRY_MESSAGES.length),
      TELEMETRY_MESSAGES.length - 1
    );
    if (targetMsgIndex !== telemetryIndex) {
      setTelemetryIndex(targetMsgIndex);
      setCharIndex(0);
    }
  }, [progress, telemetryIndex]);

  // Typewriter effect for current telemetry message
  useEffect(() => {
    const message = TELEMETRY_MESSAGES[telemetryIndex];
    if (charIndex < message.length) {
      const timeout = setTimeout(() => {
        setCurrentText(message.slice(0, charIndex + 1));
        setCharIndex(prev => prev + 1);
      }, 20);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, telemetryIndex]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {!isFinished && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020202] text-white"
        >
          {/* Subtle star overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,80,255,0.05)_0%,rgba(0,0,0,0)_80%)] pointer-events-none" />
          
          <div className="w-full max-w-lg px-8 flex flex-col">
            {/* Top Logo / Identifier */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-2.5 h-2.5 bg-accentPrimary rounded-full animate-ping" />
                <span className="tech-font text-xs tracking-[0.2em] text-accentPrimary font-bold">ISRO EO-INTEL</span>
              </div>
              <span className="tech-font text-xs text-textSecondary">SYS_BOOT: v1.0.9</span>
            </div>

            {/* Main Terminal Frame */}
            <div className="glass-panel p-6 rounded-sm border border-white/5 flex flex-col space-y-4 mb-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-[2px] h-3 bg-accentPrimary" />
              <div className="absolute top-0 left-0 w-3 h-[2px] bg-accentPrimary" />
              <div className="absolute top-0 right-0 w-[2px] h-3 bg-accentPrimary" />
              <div className="absolute top-0 right-0 w-3 h-[2px] bg-accentPrimary" />
              <div className="absolute bottom-0 left-0 w-[2px] h-3 bg-accentPrimary" />
              <div className="absolute bottom-0 left-0 w-3 h-[2px] bg-accentPrimary" />
              <div className="absolute bottom-0 right-0 w-[2px] h-3 bg-accentPrimary" />
              <div className="absolute bottom-0 right-0 w-3 h-[2px] bg-accentPrimary" />

              {/* Progress percentage */}
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-extrabold tracking-tighter text-white">
                  {Math.round(progress)}<span className="text-lg text-accentPrimary font-medium">%</span>
                </span>
                <span className="tech-font text-[10px] text-accentPrimary tracking-wider uppercase">TELEMETRY LINKING</span>
              </div>

              {/* Telemetry log console */}
              <div className="h-10 flex items-center">
                <p className="tech-font text-xs text-textSecondary uppercase select-none leading-relaxed">
                  <span className="text-accentPrimary mr-1.5">&gt;</span>
                  {currentText}
                  <span className="w-1 h-3.5 bg-accentPrimary inline-block animate-pulse ml-0.5 align-middle" />
                </p>
              </div>

              {/* Loading progress bars */}
              <div className="w-full bg-white/5 h-[3px] rounded-full overflow-hidden relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-accentSecondary to-accentPrimary"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Extra status indicators */}
            <div className="flex items-center justify-between text-[9px] tech-font text-textSecondary uppercase tracking-widest px-1">
              <span>SENSORS: STABLE</span>
              <span>BANDWIDTH: 1.2 GBPS</span>
              <span>GRID: ACTIVE</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
