
import React from 'react';
import { Prize } from '../types';

interface RouletteWheelProps {
  prizes: Prize[];
  rotation: number;
  isSpinning: boolean;
}

export const RouletteWheel: React.FC<RouletteWheelProps> = ({ prizes, rotation, isSpinning }) => {
  const totalSlices = prizes.length;
  const sliceAngle = 360 / totalSlices;
  const radius = 150;
  const centerX = 200;
  const centerY = 200;

  // Helper to calculate coordinates for SVG paths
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
    <div className="relative w-full max-w-[400px] aspect-square flex items-center justify-center">
      {/* Outer Golden Border/Frame */}
      <div className="absolute inset-0 rounded-full border-[10px] border-[#f1c40f] cartoon-border bg-[#e67e22] z-0" />
      
      {/* Inner Decorative Bulbs (Cartoon Style) */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i}
            className={`absolute w-4 h-4 bg-yellow-200 border-2 border-black rounded-full ${isSpinning ? 'animate-pulse' : ''}`}
            style={{
              top: '50%',
              left: '50%',
              transform: `rotate(${i * 30}deg) translateY(-185px) translateX(-50%)`,
            }}
          />
        ))}
      </div>

      {/* The Actual Spinning Part */}
      <div 
        className="w-[90%] h-[90%] z-10"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning ? 'transform 5s cubic-bezier(0.1, 0, 0.2, 1)' : 'none',
        }}
      >
        <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-lg">
          {prizes.map((prize, index) => {
            const startAngle = index * sliceAngle;
            const endAngle = (index + 1) * sliceAngle;
            const textAngle = startAngle + sliceAngle / 2;
            const textPos = polarToCartesian(centerX, centerY, radius * 0.7, textAngle);

            return (
              <g key={prize.id}>
                {/* Slice */}
                <path
                  d={describeArc(centerX, centerY, radius + 20, startAngle, endAngle)}
                  fill={prize.color}
                  stroke="#1a1a1a"
                  strokeWidth="4"
                />
                {/* Text Label */}
                <text
                  x={textPos.x}
                  y={textPos.y}
                  fill="#ffffff"
                  fontSize="16"
                  fontWeight="bold"
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  transform={`rotate(${textAngle}, ${textPos.x}, ${textPos.y})`}
                  style={{ 
                    paintOrder: 'stroke',
                    stroke: '#000',
                    strokeWidth: '4px',
                    fontFamily: "'Poppins', sans-serif"
                  }}
                >
                  {prize.label}
                </text>
              </g>
            );
          })}
          
          {/* Central Cap */}
          <circle 
            cx={centerX} 
            cy={centerY} 
            r="30" 
            fill="#bdc3c7" 
            stroke="#1a1a1a" 
            strokeWidth="6" 
          />
          <circle 
            cx={centerX} 
            cy={centerY} 
            r="15" 
            fill="#95a5a6" 
            stroke="#1a1a1a" 
            strokeWidth="2" 
          />
        </svg>
      </div>
    </div>
  );
};
