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
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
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
  onDeposit: (amount: number) => void;
  isFirebaseError: boolean;
}> = ({ user, balance, onDeposit, isFirebaseError }) => {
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
    
    // Deduzir saldo localmente imediato para melhor UX
    onDeposit(-betAmount);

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
      onDeposit(payout);
    } else {
      setLastWin({ amount: betAmount, type: 'loss' });
    }

    // Gravar no Firebase (silencioso)
    if (user) {
      const record: BetHistory = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        betAmount,
        selectedColors: [...selectedColors],
        winnerColor: winPrize.label,
        payout,
        result: isWinner ? 'win' : 'loss'
      };

      try {
        const userRef = doc(db, "users", user.uid);
        updateDoc(userRef, {
          history: arrayUnion(record),
          lastSpinAt: serverTimestamp()
        }).catch(() => {
          setDoc(userRef, { history: [record] }, { merge: true });
        });

        const statsRef = doc(db, "system", "stats");
        setDoc(statsRef, {
          totalBets: increment(betAmount),
          totalPayouts: increment(payout),
          totalSpins: increment(1)
        }, { merge: true });
      } catch (err) {
        console.warn("Firebase record failed, continuing offline...");
      }
    }
  }, [isSpinning, user, prizes, balance, betAmount, selectedColors, activeIndex, onDeposit]);

  return (
    <div className="h-screen flex flex-col bg-[#0f172a] relative overflow-hidden custom-scrollbar">
      {isFirebaseError && (
        <div className="bg-red-500 text-white text-[10px] font-black py-1 text-center animate-pulse z-[100] uppercase tracking-wider">
          Modo Offline: Dados não sincronizados com a nuvem.
        </div>
      )}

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
              {lastWin.type === 'win' ? `+ R$${lastWin.amount?.toFixed(2)}` : lastWin.type === 'loss' ? `- R$${lastWin.amount?.toFixed(2)}` : 'ERRO'}
            </div>
          </div>
        </div>
      )}

      <nav className="w-full px-4 py-2 md:px-8 md:py-4 flex items-center justify-between bg-slate-900/60 backdrop-blur-md border-b border-slate-800/60 z-50">
        <div className="flex flex-col items-start">
          <h1 className="text-lg md:text-3xl cartoon-font text-yellow-400 leading-none select-none">ROLETA NEON</h1>
          <div className="h-0.5 w-full bg-gradient-to-r from-yellow-400 to-transparent mt-1 opacity-50"></div>
        </div>
        <UserMenu balance={balance} onDepositClick={() => setShowDeposit(true)} userName={user?.isAnonymous ? "Visitante" : "Jogador"} />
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

      {showDeposit && <DepositModal onClose={() => setShowDeposit(false)} onDeposit={onDeposit} />}
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState(1000.00); 
  const [history, setHistory] = useState<BetHistory[]>([]);
  const [globalStats, setGlobalStats] = useState<GlobalStats>({ totalBets: 0, totalPayouts: 0, totalSpins: 0 });
  const [loading, setLoading] = useState(true);
  const [isFirebaseError, setIsFirebaseError] = useState(false);

  useEffect(() => {
    // Safety Timeout: Força a renderização após 1.5s independente do status do Firebase
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    const initialize = async () => {
      try {
        const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
          if (u) {
            setUser(u);
            const userRef = doc(db, "users", u.uid);
            
            onSnapshot(userRef, (docSnap) => {
              if (docSnap.exists()) {
                const data = docSnap.data();
                setBalance(data.balance ?? 1000.00);
                setHistory(data.history || []);
              } else {
                setDoc(userRef, { balance: 1000.00, history: [], createdAt: serverTimestamp() });
              }
              setLoading(false);
              clearTimeout(safetyTimer);
            }, (err) => {
              setIsFirebaseError(true);
              setLoading(false);
            });
          } else {
            signInAnonymously(auth).catch(() => {
              setIsFirebaseError(true);
              setLoading(false);
            });
          }
        });

        const statsRef = doc(db, "system", "stats");
        onSnapshot(statsRef, (docSnap) => {
          if (docSnap.exists()) setGlobalStats(docSnap.data() as GlobalStats);
        }, () => {});

        return () => unsubscribeAuth();
      } catch (e) {
        setIsFirebaseError(true);
        setLoading(false);
      }
    };

    initialize();
    return () => clearTimeout(safetyTimer);
  }, []);

  const handleBalanceUpdate = async (amount: number) => {
    setBalance(prev => prev + amount); 
    if (!user || isFirebaseError) return;
    
    try { 
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { balance: increment(amount) }); 
    } catch (e) {
      console.warn("Sync failed");
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#0f172a] flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-[6px] border-yellow-400 border-t-transparent rounded-full animate-spin mb-6"></div>
        <p className="cartoon-font text-yellow-400 text-2xl animate-pulse tracking-widest uppercase">Carregando Jogo...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <GamePage 
            user={user} 
            balance={balance} 
            onDeposit={handleBalanceUpdate} 
            isFirebaseError={isFirebaseError} 
          />
        } />
        <Route path="/admin" element={<AdminPanel history={history} globalStats={globalStats} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;