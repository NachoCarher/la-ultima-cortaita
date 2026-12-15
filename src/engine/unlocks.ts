// Condiciones de parroquianos y logros. Se comprueban ~1 vez por segundo.
import { CARTA_IDS } from '../content/products';
import { has, type Calendar } from './calendar';
import { pricingEnabled } from './mods';
import { twistLevel } from './twists';
import { revealFeatures } from './reveal';
import type { Flows, GameEvent, GameState } from './types';
import { grantAchievement as A, grantParroquiano as P } from './util';

export function cartaCount(s: GameState) {
  let n = 0;
  for (const id of CARTA_IDS) if (s.products[id].unlocked) n++;
  return n;
}

export function checkUnlocks(s: GameState, flows: Flows, cal: Calendar, events: GameEvent[]) {
  revealFeatures(s, events);
  const st = s.stats;
  const carta = cartaCount(s);

  // ── Parroquianos ──
  if (s.time > 3) P(s, 'manolo', events);
  if ((st.sold.cafe ?? 0) >= 5000) P(s, 'opositora', events);
  if (st.mejorRachaAMano >= 10) P(s, 'cunao', events);
  if (carta >= 10) P(s, 'loDeSiempre', events);
  if (st.lost >= 2000) P(s, 'taxista', events);
  if (st.aceiteChangesTriana >= 10) P(s, 'trianero', events);
  if (twistLevel(s, 'semanaSanta') && has(cal, 'semanaSanta')) P(s, 'maricarmen', events);
  if (twistLevel(s, 'semanaSanta') && (s.upgrades.camareros ?? 0) >= 25) P(s, 'costalero', events);
  if (st.harvests >= 5) P(s, 'abuelo', events);
  if (twistLevel(s, 'resenas') && s.reputation >= 4.5) P(s, 'influencer', events);
  if (st.paellasSold >= 500) P(s, 'kevin', events);
  if (twistLevel(s, 'feria') && has(cal, 'feria') && (s.upgrades.caseta ?? 0) > 0) P(s, 'despedida', events);
  if (has(cal, 'agosto')) P(s, 'reme', events);
  if (pricingEnabled(s) && s.barrio === 8 && Object.values(s.products).some((p) => p.unlocked && p.priceMult >= 2)) P(s, 'torero', events);
  if (s.barrio >= 9 || s.season > 0) P(s, 'becario', events);
  if ((st.sold.tinto ?? 0) >= 2000) P(s, 'sevici', events);
  if (st.purchases >= 500) P(s, 'inspector', events);
  if (s.reputation >= 4.95) P(s, 'parroco', events);

  // ── Logros ──
  if (st.perfectPours >= 1) A(s, 'primeraCana', events);
  if (st.mejorRachaAMano >= 10) A(s, 'racha10', events);
  if (st.mejorRachaAMano >= 25) A(s, 'racha25', events);
  // «El grifo es tuyo» es de quien tira a mano: el grifo automático no cuenta (sí en los de 10 y 25, como siempre)
  if (st.mejorRachaAMano >= 100) A(s, 'racha100', events);
  if (st.pours >= 500) A(s, 'tendinitis', events);
  if (st.vasosRotos >= 25) A(s, 'mantequilla', events);
  if (s.cash >= 1e3) A(s, 'cash1k', events);
  if (s.cash >= 1e6) A(s, 'cash1M', events);
  if (s.cash >= 1e9) A(s, 'cash1B', events);
  if (s.cash >= 1e12) A(s, 'cash1T', events);
  if (flows.profit >= 100) A(s, 'profit100', events);
  if (flows.profit >= 1e6) A(s, 'profit1M', events);
  if (carta >= 10) A(s, 'carta10', events);
  if (CARTA_IDS.every((id) => s.libreta.products[id])) A(s, 'carta20', events);
  if (Object.values(s.products).some((p) => p.recipe >= 100)) A(s, 'receta100', events);
  const libs = s.libreta.barrios.filter(Boolean).length;
  if (libs >= 1) A(s, 'liberado1', events);
  if (libs >= 6) A(s, 'liberado6', events);
  if (s.libreta.barrios[10]) A(s, 'liberadoAll', events);
  if (st.traspasos >= 1) A(s, 'traspaso1', events);
  if (st.traspasos >= 10) A(s, 'traspaso10', events);
  if (st.countered >= 10) A(s, 'contra10', events);
  if (st.aceiteChanges >= 25) A(s, 'aceite', events);
  if (st.harvests >= 15) A(s, 'cosecha', events);
  if (st.paellasSold >= 2000) A(s, 'paella', events);
  if (st.derbisWon >= 3) A(s, 'reyDerbi', events);
  if (flows.serviceRatio >= 0.999 && flows.customers >= 200) A(s, 'sinColas', events);
  if (st.customers >= 700_000) A(s, 'habitantes', events);
  if (Object.values(s.criaderas).reduce((a, b) => a + b, 0) >= 10) A(s, 'criaderas10', events);
  if (twistLevel(s, 'semanaSanta') && has(cal, 'semanaSanta') && cal.franja === 'noche') A(s, 'madruga', events);
  if (s.season >= 1) A(s, 'contraataca', events);
}
