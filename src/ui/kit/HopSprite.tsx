import { useEffect, useRef } from 'react';
import { PixelSprite } from '../../sprites/PixelSprite';
import { pulse } from './fx';

/** Sprite que da un saltito cada vez que "se vende" uno (ritmo según ventas/min). */
export function HopSprite({ name, perMin, size = 32, muted }: { name: string; perMin: number; size?: number; muted?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const rate = useRef(perMin);
  rate.current = perMin;
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      const r = rate.current;
      const period = r > 0 ? Math.max(900, Math.min(6000, 60000 / r)) : 3000;
      t = setTimeout(() => {
        if (rate.current > 0 && document.visibilityState === 'visible') pulse(ref.current, 'animate-hop');
        loop();
      }, period * (0.85 + Math.random() * 0.3));
    };
    loop();
    return () => clearTimeout(t);
  }, []);
  return (
    <span ref={ref} className="inline-flex">
      <PixelSprite name={name} size={size} muted={muted} />
    </span>
  );
}
