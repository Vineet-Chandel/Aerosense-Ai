import React, { useEffect, useState } from 'react';
import { Compass, Radio } from 'lucide-react';

export const GridOverlay: React.FC = () => {
  const [coords, setCoords] = useState({ lat: 13.7258, lng: 80.2266 }); // Sriharikota ISRO coordinates
  const [utcTime, setUtcTime] = useState('');

  // Simulate satellite orbit telemetry drifting
  useEffect(() => {
    const interval = setInterval(() => {
      setCoords(prev => ({
        lat: prev.lat + (Math.random() - 0.5) * 0.0005,
        lng: prev.lng + (Math.random() - 0.5) * 0.0005
      }));
    }, 200);

    return () => clearInterval(interval);
  }, []);

  // Update UTC clock
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setUtcTime(d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Format coordinates to DMS
  const formatDMS = (val: number, isLat: boolean) => {
    const absVal = Math.abs(val);
    const d = Math.floor(absVal);
    const m = Math.floor((absVal - d) * 60);
    const s = ((absVal - d - m / 60) * 3600).toFixed(1);
    const dir = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
    return `${d}° ${m}' ${s}" ${dir}`;
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Subtle Aerospace Blueprint Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px]" />
      
      {/* 4 Corner Crosshairs */}
      <div className="absolute top-8 left-8 w-4 h-4 border-l border-t border-white/20" />
      <div className="absolute top-8 right-8 w-4 h-4 border-r border-t border-white/20" />
      <div className="absolute bottom-8 left-8 w-4 h-4 border-l border-b border-white/20" />
      <div className="absolute bottom-8 right-8 w-4 h-4 border-r border-b border-white/20" />

      {/* Atmospheric center glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[800px] max-h-[800px] bg-[radial-gradient(circle,rgba(0,214,255,0.02)_0%,rgba(0,0,0,0)_70%)] pointer-events-none" />

      {/* HUD HEADER - Left */}
      <div className="absolute top-8 left-12 flex flex-col space-y-1.5 text-left">
        <div className="flex items-center space-x-2">
          <Radio className="w-3.5 h-3.5 text-accentPrimary animate-pulse" />
          <span className="tech-font text-xs font-bold tracking-[0.15em] text-white">TELEMETRY LINK ACTIVE</span>
        </div>
        <div className="flex items-center space-x-3 text-[10px] tech-font text-textSecondary uppercase">
          <span>LAT: {formatDMS(coords.lat, true)}</span>
          <span className="text-white/20">|</span>
          <span>LNG: {formatDMS(coords.lng, false)}</span>
        </div>
      </div>

      {/* HUD HEADER - Right */}
      <div className="absolute top-8 right-12 flex flex-col space-y-1 text-right items-end">
        <span className="tech-font text-xs font-medium tracking-[0.1em] text-white">ISRO-EO-PLATFORM [1B]</span>
        <span className="tech-font text-[9px] text-textSecondary tracking-wider">{utcTime}</span>
        <div className="flex items-center space-x-2 text-[9px] tech-font text-accentPrimary mt-1">
          <Compass className="w-3 h-3 animate-[spin_10s_linear_infinite]" />
          <span>AZM: 142.84°</span>
        </div>
      </div>



      {/* Bottom Horizontal Indicators */}
      <div className="absolute bottom-8 left-12 right-12 flex justify-between items-center">
        <div className="flex items-center space-x-4 text-[9px] tech-font text-textSecondary tracking-wider">
          <div className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>COMM: STABLE</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accentPrimary" />
            <span>SPECTRAL RESOLUTION: 0.25M</span>
          </div>
        </div>
        <div className="tech-font text-[9px] text-textSecondary tracking-widest uppercase">
          SECURE ENCRYPTED CHANNEL // AUTH_LEVEL: MASTER
        </div>
      </div>
    </div>
  );
};
