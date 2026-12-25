import { createInitialGameState } from '../data/catalog';
import { GameState } from '../types';

const STORAGE_KEY = 'finny-fish-shop-state-v1';

export function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;

    if (
      typeof parsed.cash !== 'number' ||
      typeof parsed.rating !== 'number' ||
      !parsed.inventory ||
      !parsed.market ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.ledger)
    ) {
      return createInitialGameState();
    }

    const fallback = createInitialGameState();
    return {
      ...fallback,
      ...parsed,
      inventory: {
        ...fallback.inventory,
        ...parsed.inventory,
      },
      market: {
        ...fallback.market,
        ...parsed.market,
      },
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function clearGameState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
