
import React from 'react';

export const Pointer: React.FC = () => {
  return (
    <div className="absolute top-[-20px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
      {/* Cartoon Style Pointer Triangle */}
      <div 
        className="w-10 h-12 bg-white border-4 border-black relative rounded-b-lg shadow-md"
        style={{
          clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
          filter: 'drop-shadow(3px 3px 0px #000)'
        }}
      />
      {/* Decorative Dot */}
      <div className="w-4 h-4 bg-red-500 border-2 border-black rounded-full absolute top-[-5px]" />
    </div>
  );
};
