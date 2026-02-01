
import React from 'react';
import { Prize } from '../types';

interface StaticRouletteProps {
  prizes: Prize[];
  activeIndex: number;
  isSpinning: boolean;
  selectedLabels?: string[];
}

export const StaticRoulette: React.FC<StaticRouletteProps> = ({ 
  prizes, 
  activeIndex, 
  isSpinning,
  selectedLabels = []
}) => {
  const totalSlices = prizes.length;
  const sliceAngle = 360 / totalSlices;
  const radius = 160;
  const centerX = 200;
  const centerY = 200;

  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, r, endAngle);
    const end = polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', x, y,
      'L', start.x, start.y,
      'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
      'Z'
    ].join(' ');
  };

  return (
    <div className="relative w-[280px] md:w-[420px] aspect-square flex items-center justify-center p-2 md:p-4">
      {/* Outer Decorative Frame */}
      <div className="absolute inset-2 md:inset-4 rounded-full border-[8px] md:border-[12px] border-[#a4662d] bg-[#6d412e] cartoon-border z-0 shadow-[0_0_30px_rgba(0,0,0,0.8)]" />

      <svg viewBox="0 0 400 400" className="w-full h-full z-10 overflow-visible">
        <defs>
          <filter id="bulb-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* LED Bulbs */}
        <g>
          {[...Array(20)].map((_, i) => {
            const pos = polarToCartesian(centerX, centerY, 192, i * 18);
            return (
              <circle
                key={i}
                cx={pos.x}
                cy={pos.y}
                r="4"
                fill={isSpinning ? '#fff7ad' : '#4a3728'}
                stroke="#000"
                strokeWidth="1"
                filter={isSpinning ? "url(#bulb-glow)" : "none"}
                className={isSpinning ? 'animate-pulse' : ''}
              />
            );
          })}
        </g>

        {prizes.map((prize, index) => {
          const startAngle = index * sliceAngle;
          const endAngle = (index + 1) * sliceAngle;
          const isActive = index === activeIndex;
          const isSelected = selectedLabels.includes(prize.label);

          return (
            <g key={prize.id} className="transition-all duration-100">
              {/* Main Slice Path */}
              <path
                d={describeArc(centerX, centerY, radius + 15, startAngle, endAngle)}
                fill={prize.color}
                stroke={isSelected ? "#ffffff" : "#1a1a1a"}
                strokeWidth={isSelected ? "4" : "2"}
                className={`transition-all duration-150 ${
                  isActive 
                    ? 'brightness-125 saturate-150' 
                    : isSelected 
                      ? 'brightness-105 opacity-100' 
                      : 'brightness-75 opacity-90'
                }`}
              />

              {/* Selection Border Indicator (Internal) */}
              {isSelected && !isActive && (
                 <path
                  d={describeArc(centerX, centerY, radius + 5, startAngle + 1, endAngle - 1)}
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
              )}

              {/* Neon Highlight Effect on Active Slice */}
              {isActive && (
                <path
                  d={describeArc(centerX, centerY, radius + 22, startAngle, endAngle)}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="active-slice-pulse"
                  style={{ color: prize.color }}
                />
              )}
            </g>
          );
        })}
        
        {/* Central Cap */}
        <circle cx={centerX} cy={centerY} r="35" fill="#a4d3a4" stroke="#1a1a1a" strokeWidth="4" />
        <circle cx={centerX} cy={centerY} r="22" fill="#c4eec4" stroke="#1a1a1a" strokeWidth="1.5" opacity="0.6" />
        
        <path d="M192 200 L208 200 M200 192 L200 208" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
        
        <text 
          x={centerX} y={centerY + 5} 
          fill="#1a1a1a" textAnchor="middle" 
          fontSize="12" fontWeight="900" 
          className="cartoon-font pointer-events-none select-none"
        >
          GO!
        </text>
      </svg>
    </div>
  );
};
