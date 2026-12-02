import { migrate } from './state';
import type { GameState } from './types';

export const SAVE_KEY = 'luc.save';
const PREFIX = 'LUC1:';

export function serialize(s: GameState): string {
  return JSON.stringify(s);
}

export function deserialize(json: string): GameState {
  return migrate(JSON.parse(json));
}

export function saveLocal(s: GameState) {
  try {
    s.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, serialize(s));
    return true;
  } catch {
    return false;
  }
}

export function loadLocal(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserialize(raw) : null;
  } catch {
    return null;
  }
}

export function clearLocal() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* nada */
  }
}

function toBase64(str: string) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromBase64(b64: string) {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function exportSave(s: GameState): string {
  return PREFIX + toBase64(serialize(s));
}

export function importSave(code: string): GameState {
  const trimmed = code.trim();
  if (!trimmed.startsWith(PREFIX)) throw new Error('Ese código no es de La Última Cortaita.');
  const state = deserialize(fromBase64(trimmed.slice(PREFIX.length)));
  if (typeof state.cash !== 'number' || !state.products) throw new Error('Código dañado.');
  return state;
}
