import React, { useEffect, useState } from 'react';

interface AnnotationsProps {
  scrollProgress: number; // 0 to 1
}

interface AnnotationItem {
  id: string;
  title: string;
  spec: string;
  desc: string;
  // Positioning in viewport percentage (desktop)
  labelX: number;
  labelY: number;
  targetX: number;
  targetY: number;
  // Positioning (mobile)
  labelXMobile: number;
  labelYMobile: number;
  targetXMobile: number;
  targetYMobile: number;
  // Animation thresholds
  start: number;
  peak: number;
  end: number;
}

const ANNOTATIONS: AnnotationItem[] = [
  {
    id: 'optical',
    title: 'OPTICAL PAYLOAD',
    spec: '0.25M MULTISPECTRAL RESOLUTION',
    desc: 'High-altitude sub-meter mapping array with hyperspectral imaging.',
    labelX: 18,
    labelY: 30,
    targetX: 47,
    targetY: 42,
    labelXMobile: 10,
    labelYMobile: 22,
    targetXMobile: 50,
    targetYMobile: 42,
    start: 0.75,
    peak: 0.78,
    end: 0.90
  },
  {
    id: 'compute',
    title: 'AI COMPUTE CORE',
    spec: '120 TOPS EDGE INFERENCE ENGINE',
    desc: 'On-board neural processor for real-time cloud and anomaly detection.',
    labelX: 18,
    labelY: 66,
    targetX: 48,
    targetY: 54,
    labelXMobile: 10,
    labelYMobile: 78,
    targetXMobile: 50,
    targetYMobile: 55,
    start: 0.78,
    peak: 0.81,
    end: 0.90
  },
  {
    id: 'power',
    title: 'POWER SYSTEM',
    spec: 'ULTRA-EFFICIENCY GAAS ARRAYS',
    desc: 'Triple-junction solar arrays with carbon-composite substrate backing.',
    labelX: 82,
    labelY: 34,
    targetX: 53,
    targetY: 46,
    labelXMobile: 90,
    labelYMobile: 35,
    targetXMobile: 52,
    targetYMobile: 46,
    start: 0.81,
    peak: 0.84,
    end: 0.90
  },
  {
    id: 'propulsion',
    title: 'PROPULSION MODULE',
    spec: 'HYBRID ELECTRIC HALL THRUSTER',
    desc: 'Precision GSO station-keeping and active orbital maneuverability.',
    labelX: 82,
    labelY: 62,
    targetX: 52,
    targetY: 64,
    labelXMobile: 90,
    labelYMobile: 65,
    targetXMobile: 51,
    targetYMobile: 63,
    start: 0.84,
    peak: 0.87,
    end: 0.90
  }
];

export const Annotations: React.FC<AnnotationsProps> = ({ scrollProgress }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="absolute inset-0 z-20 pointer-events-none w-full h-full">
      {/* SVG Canvas for drawing connector lines */}
      <svg className="absolute inset-0 w-full h-full hidden md:block">
        <defs>
          <linearGradient id="line-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00D6FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0050FF" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {ANNOTATIONS.map((anno) => {
          // Calculate opacity
          let opacity = 0;
          const p = scrollProgress;
          if (p >= anno.start && p <= anno.end) {
            opacity = p < anno.peak ? (p - anno.start) / (anno.peak - anno.start) : 1;
          } else if (p > anno.end && p < anno.end + 0.03) {
            opacity = 1 - (p - anno.end) / 0.03;
          }

          if (opacity === 0) return null;

          const lx = (anno.labelX / 100) * window.innerWidth;
          const ly = (anno.labelY / 100) * window.innerHeight;
          const tx = (anno.targetX / 100) * window.innerWidth;
          const ty = (anno.targetY / 100) * window.innerHeight;

          // Adjust label side offset to draw line from edge of text
          const lineStartX = lx > window.innerWidth / 2 ? lx - 10 : lx + 10;
          
          // Animate line path drawing using strokeDasharray
          const dx = tx - lineStartX;
          const dy = ty - ly;
          const length = Math.sqrt(dx * dx + dy * dy);

          return (
            <g key={`line-${anno.id}`} style={{ opacity }}>
              {/* Connector line */}
              <line
                x1={lineStartX}
                y1={ly}
                x2={tx}
                y2={ty}
                stroke="url(#line-glow)"
                strokeWidth="1"
                strokeDasharray={length}
                strokeDashoffset={length * (1 - opacity)}
                className="transition-all duration-300"
              />
              {/* Target component dot */}
              <circle
                cx={tx}
                cy={ty}
                r="3"
                fill="#00D6FF"
                className="animate-ping"
                style={{ transformOrigin: `${tx}px ${ty}px` }}
              />
              <circle
                cx={tx}
                cy={ty}
                r="1.5"
                fill="#00D6FF"
              />
            </g>
          );
        })}
      </svg>

      {/* HTML Labels */}
      {ANNOTATIONS.map((anno) => {
        // Calculate opacity
        let opacity = 0;
        const p = scrollProgress;
        if (p >= anno.start && p <= anno.end) {
          opacity = p < anno.peak ? (p - anno.start) / (anno.peak - anno.start) : 1;
        } else if (p > anno.end && p < anno.end + 0.03) {
          opacity = 1 - (p - anno.end) / 0.03;
        }

        if (opacity === 0) return null;

        // Position coordinates
        const style: React.CSSProperties = isMobile
          ? {
              left: `${anno.id === 'power' || anno.id === 'propulsion' ? 'auto' : '5%'}`,
              right: `${anno.id === 'power' || anno.id === 'propulsion' ? '5%' : 'auto'}`,
              top: `${anno.labelYMobile}%`,
              opacity,
              transform: `translateY(${(1 - opacity) * 15}px)`
            }
          : {
              left: `${anno.labelX > 50 ? 'auto' : `${anno.labelX}%`}`,
              right: `${anno.labelX > 50 ? `${100 - anno.labelX}%` : 'auto'}`,
              top: `${anno.labelY}%`,
              opacity,
              transform: `translateY(${(1 - opacity) * 15}px)`
            };

        const alignRight = isMobile
          ? (anno.id === 'power' || anno.id === 'propulsion')
          : anno.labelX > 50;

        return (
          <div
            key={`label-${anno.id}`}
            style={style}
            className={`absolute flex flex-col max-w-[280px] md:max-w-[320px] transition-transform duration-300 pointer-events-auto`}
          >
            {/* Minimal line indicator */}
            <div className={`flex flex-col ${alignRight ? 'items-end text-right' : 'items-start text-left'}`}>
              <span className="text-[10px] tech-font text-accentPrimary tracking-widest font-bold">
                // {anno.spec}
              </span>
              <h4 className="text-sm md:text-base font-extrabold tracking-tighter text-white mt-1">
                {anno.title}
              </h4>
              <p className="text-[11px] leading-relaxed text-textSecondary mt-2 glass-panel p-2.5 rounded-sm border border-white/5">
                {anno.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
