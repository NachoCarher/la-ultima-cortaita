// Experimento: cómo crece el beneficio en una sola partida (sin traspasos).
import { autobuy, AUTO_CATS } from '../src/engine/autobuy';
import { calendar } from '../src/engine/calendar';
import { fmt } from '../src/engine/format';
import { createInitialState } from '../src/engine/state';
import { peek, tick } from '../src/engine/tick';
import type { GameEvent } from '../src/engine/types';

const s = createInitialState(1);
s.barrio = Number(process.argv[2] ?? 0);
s.soleraTotal = Number(process.argv[3] ?? 0);
const cats = new Set(AUTO_CATS);
const marks = [0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256].map((h) => h * 3600);
let t = 0;
let next = 0;
const ev: GameEvent[] = [];
for (const mark of marks) {
  while (t < mark) {
    if (t >= next) {
      autobuy(s, calendar(s.time), cats, ev, 300);
      next = t + 600;
    }
    tick(s, 10);
    t += 10;
  }
  const f = peek(s).flows;
  console.log(`${(mark / 3600).toString().padStart(4)} h  beneficio ${fmt(f.profit).padStart(12)} €/s  limitado por ${f.limiter}  rep ${s.reputation.toFixed(2)}`);
}
