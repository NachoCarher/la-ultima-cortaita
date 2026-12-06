// Cielo de cada franja: del alba al cierre. `dark` = texto claro encima.
export const SKY: { sprite: string; bg: string; dark: boolean }[] = [
  { sprite: 'sol_alba', bg: 'linear-gradient(90deg,#3d3a4f 0%,#8a5f55 45%,#c79a63 100%)', dark: true },
  { sprite: 'sol', bg: 'linear-gradient(90deg,#c9ae6e 0%,#dcc68f 50%,#cdb173 100%)', dark: false },
  { sprite: 'sol_tarde', bg: 'linear-gradient(90deg,#c08a4c 0%,#94553a 55%,#5e3644 100%)', dark: true },
  { sprite: 'luna', bg: 'linear-gradient(90deg,#3a3049 0%,#232637 45%,#181b25 100%)', dark: true },
];

/** Chip de un evento del calendario («Feria de Abril»): igual en la cabecera, la franja y el calendario. */
export const EVENT_CHIP = 'whitespace-nowrap rounded-[3px] bg-wood-2/60 px-1 text-[10.5px] text-beer';
