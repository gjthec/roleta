import React, { useState, useCallback, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StaticRoulette } from './components/StaticRoulette';
import { UserMenu } from './components/UserMenu';
import { BettingPanel } from './components/BettingPanel';
import { AdminPanel } from './components/AdminPanel';
import { DepositModal } from './components/DepositModal';
import { Prize, BetHistory } from './types';
import { INITIAL_PRIZES, MIN_STEPS, MAX_STEPS, INITIAL_DELAY, MAX_DELAY } from './constants';

// Firebase Imports
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from "firebase/auth";
import { 
  doc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  arrayUnion, 
  increment,
  serverTimestamp 
} from "firebase/firestore";

type FeedbackType = 'win' | 'loss' | 'insufficient' | 'no-selection';

interface GlobalStats {
  totalBets: number;
  totalPayouts: number;
  totalSpins: number;
}

const GamePage: React.FC<{
  user: any;
  balance: number;
  onUpdateBalance: (amount: number) => void;
  onAddHistory: (record: BetHistory) => void;
}> = ({ user, balance, onUpdateBalance, onAddHistory }) => {
  const [prizes] = useState<Prize[]>(INITIAL_PRIZES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showDeposit, setShowDeposit] = useState(false);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [betAmount, setBetAmount] = useState(10);
  const [lastWin, setLastWin] = useState<{ amount?: number; type: FeedbackType } | null>(null);

  const spinRef = useRef<number | null>(null);

  useEffect(() => {
    if (lastWin) {
      const timer = setTimeout(() => setLastWin(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastWin]);

  const toggleColorSelection = (colorLabel: string) => {
    if (isSpinning) return;
    setSelectedColors(prev => {
      if (prev.includes(colorLabel)) return prev.filter(c => c !== colorLabel);
      if (prev.length < 2) return [...prev, colorLabel];
      return prev;
    });
  };

  const startSpin = useCallback(async () => {
    if (isSpinning) return;
    if (selectedColors.length === 0) { setLastWin({ type: 'no-selection' }); return; }
    if (balance < betAmount) { setLastWin({ type: 'insufficient' }); return; }

    setIsSpinning(true);
    setLastWin(null);
    
    // Deduzir saldo localmente imediato
    onUpdateBalance(-betAmount);

    const totalSteps = Math.floor(Math.random() * (MAX_STEPS - MIN_STEPS)) + MIN_STEPS;
    let currentIdx = activeIndex;
    
    for (let i = 0; i < totalSteps; i++) {
      const progress = i / totalSteps;
      const easeProgress = Math.pow(progress, 4); 
      const currentDelay = INITIAL_DELAY + (MAX_DELAY - INITIAL_DELAY) * easeProgress;
      await new Promise(resolve => { spinRef.current = window.setTimeout(resolve, currentDelay); });
      currentIdx = (currentIdx + 1) % prizes.length;
      setActiveIndex(currentIdx);
    }

    setIsSpinning(false);
    const winPrize = prizes[currentIdx];
    const isWinner = selectedColors.includes(winPrize.label);
    let payout = 0;

    if (isWinner) {
      payout = betAmount * (selectedColors.length === 1 ? 3 : 2);
      setLastWin({ amount: payout, type: 'win' });
      onUpdateBalance(payout);
    } else {
      setLastWin({ amount: betAmount, type: 'loss' });
    }

    // Criar registro da aposta
    const record: BetHistory = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      betAmount,
      selectedColors: [...selectedColors],
      winnerColor: winPrize.label,
      payout,
      result: isWinner ? 'win' : 'loss'
    };

    onAddHistory(record);

    // Gravar no Firebase estatísticas globais (opcional/silencioso)
    try {
      const statsRef = doc(db, "system", "stats");
      setDoc(statsRef, {
        totalBets: increment(betAmount),
        totalPayouts: increment(payout),
        totalSpins: increment(1)
      }, { merge: true });
    } catch (err) {
      // Ignora erro de firebase, o jogo continua local
    }
  }, [isSpinning, user, prizes, balance, betAmount, selectedColors, activeIndex, onUpdateBalance, onAddHistory]);

  return (
    <div className="h-screen flex flex-col bg-[#0f172a] relative overflow-hidden custom-scrollbar">
      {lastWin && (
        <div className="fixed inset-0 z-[100] flex items-start md:items-center justify-center pointer-events-none px-6 pt-24 md:pt-0">
          <div className={`w-full max-w-[280px] md:max-w-sm p-6 md:p-10 rounded-[2rem] md:rounded-[3.5rem] text-center border-[6px] md:border-[8px] border-black shadow-[0_15px_40px_rgba(0,0,0,0.6)] animate-win-message ${
            lastWin.type === 'win' ? 'cartoon-glass-win border-green-900 shadow-[0_10px_0_rgba(21,128,61,0.5)]' :
            lastWin.type === 'loss' ? 'cartoon-glass-loss border-red-900 shadow-[0_10px_0_rgba(185,28,28,0.5)]' :
            'bg-indigo-500/80 backdrop-blur-md border-indigo-900 shadow-[0_10px_0_rgba(67,56,202,0.5)]'
          }`}>
            <h2 className="text-3xl md:text-5xl cartoon-font mb-2 text-white drop-shadow-[2px_2px_0_#000]">
              {lastWin.type === 'win' ? 'VITÓRIA!' : lastWin.type === 'loss' ? 'DERROTA!' : 'OPS!'}
            </h2>
            <div className="text-xl md:text-3xl font-black cartoon-font text-white drop-shadow-[2px_2px_0_#000] uppercase">
              {lastWin.type === 'win' ? `+ R$${lastWin.amount?.toFixed(2)}` : lastWin.type === 'loss' ? `- R$${lastWin.amount?.toFixed(2)}` : (lastWin.type === 'insufficient' ? 'SALDO BAIXO' : 'ESCOLHA UMA COR')}
            </div>
          </div>
        </div>
      )}

      <nav className="w-full px-4 py-2 md:px-8 md:py-4 flex items-center justify-between bg-slate-900/60 backdrop-blur-md border-b border-slate-800/60 z-50">
        <div className="flex flex-col items-start">
          <h1 className="text-lg md:text-3xl cartoon-font text-yellow-400 leading-none select-none">ROLETA NEON</h1>
          <div className="h-0.5 w-full bg-gradient-to-r from-yellow-400 to-transparent mt-1 opacity-50"></div>
        </div>
        <UserMenu balance={balance} onDepositClick={() => setShowDeposit(true)} userName="Convidado" />
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-start lg:justify-center gap-2 md:gap-8 lg:gap-12 relative z-10 px-4 pt-4 pb-6 overflow-y-auto lg:overflow-visible custom-scrollbar">
        <div className="flex flex-col items-center justify-center space-y-2 md:space-y-8 w-full lg:w-1/3 order-1 lg:order-2 shrink-0">
          <div className="relative transform scale-[0.75] xs:scale-[0.85] md:scale-100 origin-center">
            <StaticRoulette prizes={prizes} activeIndex={activeIndex} isSpinning={isSpinning} selectedLabels={selectedColors} />
          </div>
          <button
            onClick={startSpin}
            disabled={isSpinning}
            className={`w-full max-w-[240px] md:max-w-xs py-3 md:py-6 rounded-[1.2rem] md:rounded-[2rem] cartoon-font text-xl md:text-4xl text-white transition-all ${
              isSpinning ? 'bg-slate-700 cursor-not-allowed opacity-50 translate-y-1' : 'bg-indigo-600 hover:bg-indigo-500 active:translate-y-1 shadow-[0_6px_0_#312e81] md:shadow-[0_12px_0_#312e81] active:shadow-none translate-y-[-4px]'
            }`}
          >
            {isSpinning ? '...' : 'JOGAR!'}
          </button>
        </div>
        <div className="w-full max-w-sm lg:w-1/3 order-2 lg:order-1 shrink-0 mb-4 lg:mb-0">
          <BettingPanel selectedColors={selectedColors} onToggleColor={toggleColorSelection} betAmount={betAmount} onBetChange={setBetAmount} balance={balance} disabled={isSpinning} />
        </div>
      </main>

      {showDeposit && <DepositModal onClose={() => setShowDeposit(false)} onDeposit={(amt) => onUpdateBalance(amt)} />}
    </div>
  );
};

const AdminRoute: React.FC<{ history: BetHistory[]; globalStats: GlobalStats }> = ({ history, globalStats }) => {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-slate-900 border-4 border-indigo-500 p-8 rounded-[2rem] cartoon-border text-center">
          <h2 className="cartoon-font text-3xl text-indigo-400 mb-6 uppercase">Acesso Restrito</h2>
          <input 
            type="password" 
            placeholder="Senha Admin" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-800 border-2 border-slate-700 p-4 rounded-xl text-white cartoon-font mb-4 text-center focus:border-indigo-500 outline-none"
          />
          <button 
            onClick={() => password === 'admin123' ? setIsAuthenticated(true) : alert('Senha incorreta!')}
            className="w-full py-4 bg-indigo-600 rounded-xl cartoon-font text-white text-xl shadow-[0_4px_0_#312e81] active:translate-y-1 active:shadow-none"
          >
            ENTRAR
          </button>
        </div>
      </div>
    );
  }

  return <AdminPanel history={history} globalStats={globalStats} />;
};

const App: React.FC = () => {
  const [balance, setBalance] = useState(() => {
    const saved = localStorage.getItem('player_balance');
    return saved ? parseFloat(saved) : 1000.00;
  });
  const [history, setHistory] = useState<BetHistory[]>(() => {
    const saved = localStorage.getItem('player_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [globalStats, setGlobalStats] = useState<GlobalStats>({ totalBets: 0, totalPayouts: 0, totalSpins: 0 });
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    localStorage.setItem('player_balance', balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('player_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    // Sincroniza estatísticas globais se o Firebase estiver disponível
    const statsRef = doc(db, "system", "stats");
    const unsubscribe = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) setGlobalStats(docSnap.data() as GlobalStats);
    }, (err) => console.warn("Firebase stats sync unavailable"));

    onAuthStateChanged(auth, (u) => setUser(u));

    return () => unsubscribe();
  }, []);

  const handleUpdateBalance = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const handleAddHistory = (record: BetHistory) => {
    setHistory(prev => [record, ...prev].slice(0, 50)); // Mantém últimas 50
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <GamePage 
            user={user} 
            balance={balance} 
            onUpdateBalance={handleUpdateBalance}
            onAddHistory={handleAddHistory}
          />
        } />
        <Route path="/admin" element={<AdminRoute history={history} globalStats={globalStats} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;