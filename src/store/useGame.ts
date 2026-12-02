import { useEffect, useSyncExternalStore } from 'react';
import type { GameEvent } from '../engine/types';
import { game } from './game';

/** Re-renderiza con cada notificación del store (~5 Hz) y devuelve el store. */
export function useGame() {
  useSyncExternalStore(game.subscribe, game.getVersion, game.getVersion);
  return game;
}

export function useGameEvent(handler: (e: GameEvent) => void, deps: unknown[] = []) {
  useEffect(() => game.onEvent(handler), deps); // eslint-disable-line react-hooks/exhaustive-deps
}
