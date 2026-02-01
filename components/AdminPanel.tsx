
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BetHistory } from '../types';
import { INITIAL_PRIZES } from '../constants';

interface AdminPanelProps {
  history: BetHistory[];
  globalStats?: {
    totalBets: number;
    totalPayouts: number;
    totalSpins: number;
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ history, globalStats }) => {
  const navigate = useNavigate();

  // Se globalStats existir (do Firebase), usamos ele. Caso contrário, calculamos do histórico local.
  const totalBets = globalStats?.totalBets ?? history.reduce((acc, h) => acc + h.betAmount, 0);
  const totalPayouts = globalStats?.totalPayouts ?? history.reduce((acc, h) => acc + h.payout, 0);
  const houseProfit = totalBets - totalPayouts;
  
  const winCount = history.filter(h => h.result === 'win').length;
  const lossCount = history.filter(h => h.result === 'loss').length;
  const winRate = history.length > 0 ? (winCount / history.length) * 100 : 0;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-slate-950 animate-in slide-in-from-bottom duration-500 overflow-hidden">
      {/* Header Sticky Area */}
      <div className="shrink-0 bg-slate-900 border-b-4 border-indigo-900 px-4 py-4 md:px-12 md:py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center sm:items-start">
          <h1 className="text-3xl md:text-5xl cartoon-font text-indigo-400 select-none">
            PAINEL ADMIN
          </h1>
          <p className="text-[10px] md:text-xs text-slate-500 font-black uppercase tracking-[0.2em]">Estatísticas Reais do Firebase</p>
        </div>
        
        <button 
          onClick={() => navigate('/')}
          className="w-full sm:w-auto px-8 py-3 bg-red-600 border-4 border-black rounded-2xl cartoon-font text-white text-lg hover:bg-red-500 active:translate-y-1 shadow-[0_4px_0_#000] transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          VOLTAR AO JOGO
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-12 space-y-8 md:space-y-12">
        
        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8">
          <div className="bg-slate-900 p-6 md:p-8 rounded-[2rem] border-4 border-slate-800 relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-2 h-full bg-yellow-500" />
             <span className="text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest block mb-2">Volume Total (Global)</span>
             <p className="text-3xl md:text-5xl cartoon-font text-white transition-transform group-hover:scale-110 origin-left">R${totalBets.toFixed(2)}</p>
             <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
             </div>
          </div>

          <div className="bg-slate-900 p-6 md:p-8 rounded-[2rem] border-4 border-slate-800 relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-2 h-full bg-green-500" />
             <span className="text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest block mb-2">Pagos (Global)</span>
             <p className="text-3xl md:text-5xl cartoon-font text-white transition-transform group-hover:scale-110 origin-left">R${totalPayouts.toFixed(2)}</p>
             <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.82v-1.91c-1.54-.13-3.04-.94-3.71-2.23l1.43-.59c.41.9 1.48 1.43 2.28 1.43 1.1 0 1.76-.55 1.76-1.34 0-.81-.55-1.18-2.03-1.63-1.95-.62-3.33-1.54-3.33-3.37 0-1.62 1.13-2.84 2.82-3.21V5h2.82v1.9c1.23.11 2.3.69 3.01 1.63l-1.31.78c-.46-.66-1.15-1.07-1.7-1.07-1.01 0-1.61.59-1.61 1.25 0 .74.68 1.05 1.95 1.49 2.12.72 3.4 1.63 3.4 3.48 0 1.76-1.29 3.06-3.31 3.51z"/></svg>
             </div>
          </div>

          <div className={`bg-slate-900 p-6 md:p-8 rounded-[2rem] border-4 border-slate-800 relative overflow-hidden group`}>
             <div className={`absolute top-0 left-0 w-2 h-full ${houseProfit >= 0 ? 'bg-indigo-500' : 'bg-red-500'}`} />
             <span className="text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest block mb-2">Lucro Líquido (Geral)</span>
             <p className={`text-3xl md:text-5xl cartoon-font transition-transform group-hover:scale-110 origin-left ${houseProfit >= 0 ? 'text-white' : 'text-red-400'}`}>
               R${houseProfit.toFixed(2)}
             </p>
             <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 17.08l1.5 1.41z"/></svg>
             </div>
          </div>
        </div>

        {/* Visual Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          
          {/* Chart Card */}
          <div className="bg-slate-900/40 p-6 md:p-10 rounded-[2.5rem] border-4 border-slate-800 flex flex-col items-center">
            <h3 className="text-2xl cartoon-font text-indigo-300 mb-8 uppercase text-center w-full">Performance do Jogador</h3>
            
            <div className="w-full max-w-sm flex items-end justify-center gap-6 h-56 border-b-4 border-slate-800 pb-4 relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                <div className="w-full h-px bg-white" />
                <div className="w-full h-px bg-white" />
                <div className="w-full h-px bg-white" />
              </div>

              <div className="flex-1 flex flex-col items-center group">
                <div className="text-[10px] font-black mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{winCount}</div>
                <div 
                  className="w-full bg-green-500 rounded-t-2xl shadow-[0_0_20px_rgba(34,197,94,0.3)] transition-all duration-1000 ease-out" 
                  style={{ height: `${winRate || 2}%` }}
                />
                <span className="text-[9px] md:text-[11px] mt-4 font-black uppercase text-slate-400 whitespace-nowrap">VITÓRIAS</span>
              </div>

              <div className="flex-1 flex flex-col items-center group">
                <div className="text-[10px] font-black mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{lossCount}</div>
                <div 
                  className="w-full bg-red-500 rounded-t-2xl shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all duration-1000 ease-out" 
                  style={{ height: `${(100 - winRate) || 2}%` }}
                />
                <span className="text-[9px] md:text-[11px] mt-4 font-black uppercase text-slate-400 whitespace-nowrap">DERROTAS</span>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center">
              <span className="text-5xl md:text-7xl cartoon-font text-indigo-400 drop-shadow-[0_0_15px_rgba(129,140,248,0.4)]">
                {winRate.toFixed(1)}%
              </span>
              <p className="text-[10px] md:text-xs text-slate-500 font-black uppercase tracking-[0.3em] mt-2">Sua Taxa de Vitória</p>
            </div>
          </div>

          {/* History Card */}
          <div className="bg-slate-900/40 rounded-[2.5rem] border-4 border-slate-800 flex flex-col overflow-hidden">
            <div className="p-6 md:p-10 pb-0 shrink-0">
              <h3 className="text-2xl cartoon-font text-indigo-300 mb-6 uppercase">Seu Histórico (Firebase)</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 md:px-10 pb-10 space-y-3 min-h-[300px]">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-700 py-12">
                   <svg className="w-16 h-16 mb-4 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                   <span className="font-black text-sm uppercase tracking-widest text-center">Nenhuma aposta registrada na nuvem.</span>
                </div>
              ) : (
                history.slice().reverse().map((h, i) => (
                  <div 
                    key={h.id} 
                    className="group flex items-center justify-between p-4 md:p-5 bg-slate-900/80 rounded-3xl border-2 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 transition-all animate-in slide-in-from-right duration-300"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider">{new Date(h.timestamp).toLocaleTimeString()}</span>
                        <div className={`w-1.5 h-1.5 rounded-full ${h.result === 'win' ? 'bg-green-500' : 'bg-red-500'}`} />
                      </div>
                      <span className="text-sm md:text-base font-black text-white mt-1">
                        Aposta: <span className="text-indigo-400">R${h.betAmount}</span>
                      </span>
                      <div className="flex gap-1 mt-1">
                        {h.selectedColors.map(c => (
                          <div key={c} className="w-3 h-3 rounded-full border border-black/50" style={{ backgroundColor: INITIAL_PRIZES.find(p => p.label === c)?.color }} />
                        ))}
                        <span className="text-[10px] text-slate-500 font-bold ml-1">→ {h.winnerColor}</span>
                      </div>
                    </div>
                    <div className={`text-xl md:text-2xl cartoon-font ${h.result === 'win' ? 'text-green-400' : 'text-red-400'} group-hover:scale-110 transition-transform`}>
                      {h.result === 'win' ? `+R$${h.payout}` : `-R$${h.betAmount}`}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
      
      {/* Footer Info */}
      <div className="shrink-0 bg-slate-950 px-6 py-4 text-center border-t-2 border-slate-900">
        <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.5em]">Sistema Conectado à Cloud v2.1</p>
      </div>
    </div>
  );
};
