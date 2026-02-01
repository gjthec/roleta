
import { Prize } from './types';

// Updated shifted sequence: Amarelo, Laranja, Vermelho, Roxo, Verde (repeated)
export const INITIAL_PRIZES: Prize[] = [
  { id: '1', label: 'Amarelo', color: '#F8D23A' },
  { id: '2', label: 'Laranja', color: '#FF8A4A' },
  { id: '3', label: 'Vermelho', color: '#FF4A4A' },
  { id: '4', label: 'Roxo', color: '#A44AFF' },
  { id: '5', label: 'Verde', color: '#6BFF4A' },
  { id: '6', label: 'Amarelo', color: '#F8D23A' },
  { id: '7', label: 'Laranja', color: '#FF8A4A' },
  { id: '8', label: 'Vermelho', color: '#FF4A4A' },
  { id: '9', label: 'Roxo', color: '#A44AFF' },
  { id: '10', label: 'Verde', color: '#6BFF4A' },
];

export const MIN_STEPS = 40;
export const MAX_STEPS = 70;
export const INITIAL_DELAY = 20; // ms (Faster start)
export const MAX_DELAY = 550;   // ms (Final crawl speed)
