
import React from 'react';

interface UserMenuProps {
  balance: number;
  userName?: string;
  onDepositClick: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ balance, userName = "Jogador", onDepositClick }) => {
  return (
    <div className="flex items-center gap-2 md:gap-4 bg-slate-800/40 backdrop-blur-md border border-slate-700 p-1 md:p-1.5 pr-2 md:pr-4 rounded-full shadow-lg transition-all duration-300">
      <button 
        onClick={onDepositClick}
        className="px-3 py-1.5 md:px-6 md:py-2.5 bg-yellow-400 border-2 border-black rounded-full cartoon-font text-black text-[10px] md:text-sm hover:bg-yellow-300 active:scale-95 transition-all shadow-[2px_2px_0_#000] flex items-center justify-center gap-2"
      >
        <svg className="w-3 h-3 md:w-4 md:h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
        <span className="font-black uppercase">DEPOSITAR</span>
      </button>

      <div className="flex flex-col items-end">
        <span className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none hidden xs:block">
          {userName}
        </span>
        <div className="flex items-center gap-1">
          <span className="text-yellow-400 font-black cartoon-font text-xs md:text-xl drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]">
            R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      <div className="relative shrink-0 hidden sm:block">
        <div className="w-8 h-8 md:w-11 md:h-11 rounded-full border-2 border-indigo-500 bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-md overflow-hidden">
          <svg className="w-5 h-5 md:w-7 md:h-7 text-white opacity-90" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        </div>
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
      </div>
    </div>
  );
};
