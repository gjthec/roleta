
import React, { useState } from 'react';

interface DepositModalProps {
  onClose: () => void;
  onDeposit: (amount: number) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({ onClose, onDeposit }) => {
  const [step, setStep] = useState<'selection' | 'pix' | 'card'>('selection');
  const [amount, setAmount] = useState<number>(100);
  const options = [50, 100, 250, 500, 1000, 2000];

  const renderContent = () => {
    if (step === 'selection') {
      return (
        <div className="flex flex-col">
          <h2 className="text-2xl md:text-3xl cartoon-font text-yellow-400 text-center mb-6">VALOR DO DEPÓSITO</h2>
          <div className="grid grid-cols-3 gap-3 mb-8">
            {options.map(amt => (
              <button
                key={amt}
                onClick={() => setAmount(amt)}
                className={`py-3 md:py-4 rounded-2xl cartoon-font text-lg md:text-xl transition-all border-4 border-black shadow-[0_4px_0_#000] active:translate-y-1 active:shadow-none
                  ${amount === amt ? 'bg-yellow-400 text-black' : 'bg-slate-700 text-white hover:bg-slate-600'}
                `}
              >
                R${amt}
              </button>
            ))}
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={() => setStep('pix')}
              className="w-full py-4 bg-[#32BCAD] border-4 border-black rounded-2xl cartoon-font text-xl text-white shadow-[0_5px_0_#000] hover:brightness-110 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
            >
              PAGAR COM PIX
            </button>
            <button 
              onClick={() => setStep('card')}
              className="w-full py-4 bg-indigo-600 border-4 border-black rounded-2xl cartoon-font text-xl text-white shadow-[0_5px_0_#000] hover:brightness-110 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
            >
              CARTÃO DE CRÉDITO
            </button>
          </div>
        </div>
      );
    }

    if (step === 'pix') {
      return (
        <div className="flex flex-col items-center animate-in zoom-in duration-300">
          <h2 className="text-2xl cartoon-font text-yellow-400 mb-4">PAGAMENTO PIX</h2>
          <div className="bg-white p-4 rounded-3xl border-4 border-black mb-4">
             <div className="w-48 h-48 bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300 relative">
                <span className="text-[10px] text-slate-800 font-black uppercase">QR CODE GERADO</span>
             </div>
          </div>
          <p className="text-white font-black text-sm mb-6 text-center">R$ {amount.toFixed(2)}</p>
          <button 
            onClick={() => { onDeposit(amount); onClose(); }}
            className="w-full py-4 bg-green-500 border-4 border-black rounded-2xl cartoon-font text-xl text-white shadow-[0_5px_0_#000] active:translate-y-1 active:shadow-none transition-all"
          >
            CONFIRMAR PAGAMENTO
          </button>
          <button onClick={() => setStep('selection')} className="mt-4 text-slate-400 font-bold uppercase text-xs hover:text-white">Voltar</button>
        </div>
      );
    }

    if (step === 'card') {
      return (
        <div className="animate-in slide-in-from-right duration-300">
          <h2 className="text-2xl cartoon-font text-yellow-400 text-center mb-6">CARTÃO DE CRÉDITO</h2>
          <div className="space-y-4 mb-6">
            <div className="bg-slate-700 p-4 rounded-2xl border-2 border-black">
              <input type="text" placeholder="NÚMERO DO CARTÃO" className="bg-transparent w-full text-white font-black outline-none placeholder:text-slate-500" />
            </div>
          </div>
          <button 
            onClick={() => { onDeposit(amount); onClose(); }}
            className="w-full py-4 bg-green-500 border-4 border-black rounded-2xl cartoon-font text-xl text-white shadow-[0_5px_0_#000] active:translate-y-1 active:shadow-none transition-all"
          >
            PAGAR R$ {amount}
          </button>
          <button onClick={() => setStep('selection')} className="w-full mt-4 text-slate-400 font-bold uppercase text-xs hover:text-white text-center">Voltar</button>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-800 border-4 border-indigo-500 rounded-[2.5rem] p-6 md:p-10 max-w-md w-full shadow-[0_0_60px_rgba(99,102,241,0.4)] relative">
        <button 
          onClick={onClose}
          className="absolute -top-4 -right-4 w-12 h-12 bg-red-500 border-4 border-black rounded-full cartoon-font text-white text-2xl hover:scale-110 active:scale-95 transition-all z-10 flex items-center justify-center"
        >
          ✕
        </button>
        {renderContent()}
      </div>
    </div>
  );
};
