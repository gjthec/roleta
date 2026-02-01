
export interface Prize {
  id: string;
  label: string;
  color: string;
}

export interface RouletteState {
  isSpinning: boolean;
  activeIndex: number;
  winner: Prize | null;
}

export interface BetHistory {
  id: string;
  timestamp: number;
  betAmount: number;
  selectedColors: string[];
  winnerColor: string;
  payout: number;
  result: 'win' | 'loss';
}
