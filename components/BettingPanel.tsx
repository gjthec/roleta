
import React from 'react';
import { INITIAL_PRIZES } from '../constants';

interface BettingPanelProps {
  selectedColors: string[];
  onToggleColor: (label: string) => void;
  betAmount: number;
  onBetChange: (amount: number) => void;
  balance: number;
  disabled: boolean;
}

export const BettingPanel: React.FC<BettingPanelProps> = ({
  selectedColors,
  onToggleColor,
  betAmount,
  onBetChange,
  balance,
  disabled
}) => {
  const uniqueColorOptions = INITIAL_PRIZES.slice(0, 5);
  const betOptions = [10, 50, 100];

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border-2 md:border-4 border-slate-700 p-3 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl flex flex-col gap-3 md:gap-6">
      {/* Color Selection Section */}
      <div>
        <h3 className="text-yellow-400 cartoon-font text-lg md:text-2xl mb-2 md:mb-4 text-center">ESCOLHA AS CORES</h3>
        <p className="text-slate-400 text-[10px] text-center mb-2 uppercase font-bold">Máximo 2 cores</p>
        <div className="grid grid-cols-5 lg:grid-cols-2 gap-1.5 md:gap-3">
          {uniqueColorOptions.map((opt) => {
            const isSelected = selectedColors.includes(opt.label);
            return (
              <button
                key={opt.label}
                disabled={disabled || (!isSelected && selectedColors.length >= 2)}
                onClick={() => onToggleColor(opt.label)}
                title={opt.label}
                className={`
                  relative flex items-center justify-center aspect-square md:aspect-auto md:p-3 rounded-lg md:rounded-2xl border-2 md:border-4 transition-all duration-200
                  ${isSelected 
                    ? 'border-white scale-105 shadow-lg' 
                    : (!isSelected && selectedColors.length >= 2)
                      ? 'border-transparent opacity-20 cursor-not-allowed'
                      : 'border-black hover:border-slate-500 opacity-60 grayscale-[0.3]'
                  }
                `}
                style={{ backgroundColor: opt.color }}
              >
                <span className="hidden md:inline text-black font-black uppercase text-[10px] md:text-xs cartoon-font">
                  {opt.label}
                </span>
                {/* Visual marker for mobile circle style */}
                <div className="md:hidden w-2 h-2 rounded-full bg-black/20" />
                
                {isSelected && (
                  <div className="absolute -top-1 -right-1 bg-white text-black text-[8px] font-bold px-1 rounded-full border border-black md:hidden">
                    ✓
                  </div>
                )}
              </button>
            );
          })}
        </div>
        
        {/* Multiplier Hint */}
        <div className="mt-4 p-2 bg-black/30 rounded-xl text-center">
          <span className="text-indigo-300 text-[10px] font-black uppercase tracking-widest">
            {selectedColors.length === 1 && "BÔNUS: 3X O VALOR!"}
            {selectedColors.length === 2 && "BÔNUS: 2X O VALOR!"}
            {selectedColors.length === 0 && "SELECIONE ATÉ 2 CORES"}
          </span>
        </div>
      </div>

      {/* Bet Amount Section */}
      <div className="flex lg:flex-col gap-3 md:gap-4 items-center">
        <div className="flex-1 w-full">
          <div className="hidden lg:block text-yellow-400 cartoon-font text-xl mb-2 text-center">APOSTA</div>
          <div className="flex justify-center gap-1.5 md:gap-2 mb-2">
            {betOptions.map(val => (
              <button
                key={val}
                disabled={disabled}
                onClick={() => onBetChange(val)}
                className={`
                  px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl font-black cartoon-font text-[10px] md:text-sm border transition-all
                  ${betAmount === val 
                    ? 'bg-yellow-400 text-black border-white scale-105' 
                    : 'bg-slate-700 text-slate-300 border-black'}
                `}
              >
                ${val}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2 bg-black/40 p-1.5 md:p-2 rounded-xl border border-slate-600">
             <button 
               disabled={disabled || betAmount <= 10} 
               onClick={() => onBetChange(Math.max(10, betAmount - 10))}
               className="w-7 h-7 md:w-9 md:h-9 flex items-center justify-center bg-slate-700 rounded-lg font-black text-sm hover:bg-slate-600 active:scale-95 disabled:opacity-30"
             >
               -
             </button>
             <div className="flex-1 text-center">
               <span className="text-white cartoon-font text-base md:text-xl">${betAmount}</span>
             </div>
             <button 
               disabled={disabled || betAmount + 10 > balance} 
               onClick={() => onBetChange(Math.min(balance, betAmount + 10))}
               className="w-7 h-7 md:w-9 md:h-9 flex items-center justify-center bg-slate-700 rounded-lg font-black text-sm hover:bg-slate-600 active:scale-95 disabled:opacity-30"
             >
               +
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
