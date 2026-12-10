// Los parroquianos en la barra: salen del mismo generador que los clientes (así casan con ellos y
// con su retrato de la Libreta), pero cada uno con su caricatura encima: silueta exagerada, colores
// más vivos, su objeto y una animación suya. Nada de azar: Manolo es siempre el mismo Manolo.
//
// Se dibuja sobre una rejilla de 16 columnas: el perfil de 12 queda en las columnas 2 a 13, y sobra
// sitio por detrás y por delante para barrigas, velos, periódicos y abanicos. Mira a la derecha.
// Puntos de referencia (de pie): ojo en (6, 10), nariz en (7, 12), boca en (8, 10-11), cuello en la
// fila 10, pecho de la 11 a la 16, piernas de la 17 a la 22 y zapatos en la 23. Los marcadores son los
// de people.ts (@ pelo, ~ piel, & camisa, * camisa en sombra, + segundo color, = pantalón…).
import type { Grid } from './bake';
import type { PersonCfg } from './people';

export interface RegularFrame {
  /** 0 en reposo, 1 mientras hace lo suyo */
  frame: 0 | 1;
  /** con el vaso en la boca (la pose de beber ya está pintada): solo rasgos, sin objeto */
  drinking: boolean;
}

export interface RegularLook {
  /** colores y rasgos que cambian sobre el retrato de la Libreta */
  cfg?: Partial<PersonCfg>;
  /** cada cuántos segundos hace lo suyo y cuánto le dura */
  every: number;
  dur: number;
  draw: (g: Grid, f: RegularFrame) => void;
  /** si pinta fuera de los 16×24 (el palo selfie de Vera): filas de más por arriba y columnas por delante */
  lienzo?: { top: number; right: number };
  /** lo que va en el lienzo grande, en sus coordenadas (las del 16×24 desplazadas `top` filas) */
  drawLienzo?: (g: Grid, f: RegularFrame) => void;
}

/** Pega un dibujo pequeño; '_' es transparente. */
function put(g: Grid, top: number, left: number, rows: string[]) {
  rows.forEach((r, i) => g.row(top + i, left, r));
}

/** Quita el brazo que cuelga junto al cuerpo (para pintarlo en otra postura). */
function freeArm(g: Grid) {
  for (const r of [13, 14, 15]) if (g.get(r, 9) === '*') g.set(r, 9, '&');
  g.row(16, 9, '&&');
}

/** Antebrazo a la altura del pecho: la mano queda en la fila 14, columnas 11 y 12. */
function armUp(g: Grid) {
  freeArm(g);
  g.set(13, 9, '*');
  g.set(14, 10, '*');
  g.row(14, 11, '~~');
}

/** Brazo en alto por delante: del hombro a la mano, que queda a la altura de `handRow` (de 4 a 9). */
function armRaise(g: Grid, handRow = 7) {
  freeArm(g);
  const path: [number, number][] = [
    [12, 10],
    [11, 11],
    [10, 12],
    [9, 13],
    [8, 13],
    [7, 13],
    [6, 13],
  ];
  for (const [r, c] of path) if (r > handRow) g.set(r, c, '*');
  g.set(handRow, 13, '~');
  g.set(handRow - 1, 13, '~');
}

/** Barriga: el contorno de delante sale una o dos columnas entre las filas 12 y 16. */
function belly(g: Grid, n: 1 | 2, fill = '&') {
  for (let r = 13; r <= 15; r++) {
    for (let c = 12; c < 12 + n; c++) g.set(r, c, fill);
    g.set(r, 12 + n, 'k');
  }
  if (n === 2) {
    g.set(12, 12, fill);
    g.set(12, 13, 'k');
    g.set(16, 12, fill);
    g.set(16, 13, 'k');
    g.row(17, 11, 'kk');
  }
}

/** Piernas al aire de la rodilla para abajo (pantalón corto), con `socks` del color de los calcetines. */
function bareLegs(g: Grid, socks?: string) {
  for (const r of [20, 21, 22]) {
    for (const c of [6, 9]) g.set(r, c, '~');
    for (const c of [7, 10]) g.set(r, c, '^');
  }
  if (socks) g.row(22, 6, `${socks}${socks}k${socks}${socks}`);
}

/** Gotas de sudor que resbalan por la frente. */
function sweat(g: Grid, f: RegularFrame) {
  if (f.frame) {
    g.set(6, 14, 'u');
    g.set(3, 12, 'u');
  } else g.set(4, 13, 'u');
}

export const REGULAR_LOOK: Record<string, RegularLook> = {
  // Jubilao de la esquina: gorra de visera, bigotón blanco, narizota, barriga con chaleco y el periódico.
  manolo: {
    cfg: { pants: 'S' },
    every: 9,
    dur: 2.5,
    draw(g, f) {
      g.row(1, 5, 'kkkkkk');
      g.row(2, 4, 'kNNNNNNkk');
      g.row(3, 4, 'kNNNNNNnnk');
      g.row(4, 11, 'kk');
      g.row(7, 12, 'rrk');
      g.set(6, 13, 'k');
      g.row(8, 9, 'lhhhk');
      g.row(9, 9, 'lhhk');
      belly(g, 2, '+');
      if (f.drinking) return;
      armUp(g);
      // el periódico: doblado bajo la mano; a ratos lo abre y se pone a leer
      if (f.frame) put(g, 7, 12, ['kkkk', 'khlk', 'klhk', 'khlk', 'klhk', 'khlk', 'kkkk']);
      else put(g, 10, 13, ['kkk', 'khk', 'klk', 'khk', 'kkk']);
    },
  },
  // Gafotas redondas, lápiz en el pelo y la torre de temas de la oposición.
  opositora: {
    cfg: { shirt: 'v', pants: 'U' },
    every: 5,
    dur: 0.6,
    draw(g, f) {
      g.row(5, 9, 'kkkk');
      g.set(6, 9, 'k');
      g.set(6, 11, f.frame ? 'h' : 'l');
      g.row(7, 9, 'kkk');
      g.row(6, 6, 'kkk');
      g.row(4, 1, 'rii');
      if (f.drinking) return;
      armUp(g);
      put(g, 9, 12, ['kkkk', 'rrRk', 'uuUk', 'eeEk', 'iiGk', '_kkk']);
    },
  },
  // Gafas de sol en la cabeza, cadenón, barriga y el dedo que te explica cómo se tira una cortaita.
  cunao: {
    cfg: { pants: 'b' },
    every: 3,
    dur: 1.2,
    draw(g, f) {
      g.row(3, 7, 'xSx');
      g.row(11, 7, 'gggg');
      g.row(12, 9, 'gG');
      belly(g, 2);
      if (f.drinking) return;
      freeArm(g);
      g.row(11, 11, '**~~');
      g.set(10, f.frame ? 15 : 14, '~');
    },
  },
  // Cejas pobladas, nariz de bodega y su catavino de «lo de siempre». A ratos cierra los ojos de gusto.
  loDeSiempre: {
    cfg: { pants: 'N' },
    every: 6,
    dur: 1,
    draw(g, f) {
      g.row(5, 10, 'xx');
      g.row(7, 12, 'rrk');
      g.set(6, 13, 'k');
      g.set(8, 13, 'k');
      g.set(13, 10, 'h');
      g.set(15, 10, 'h');
      if (f.frame) g.set(6, 10, '^');
      if (f.drinking) return;
      armUp(g);
      put(g, 10, 12, ['ll', 'mm', 'mm', '_k']);
    },
  },
  // Barriga de muchas horas al volante, palillo en la boca y las llaves del taxi dando vueltas.
  taxista: {
    cfg: { pants: 'N' },
    every: 2.5,
    dur: 1.2,
    draw(g, f) {
      g.row(8, 12, 'tt');
      belly(g, 2);
      if (f.drinking) return;
      armUp(g);
      if (f.frame) put(g, 12, 13, ['_s_', 'g_s']);
      else put(g, 14, 13, ['g', 's_', '_s']);
    },
  },
  // Rizos a lo grande, aro de oro, camisa abierta con la medalla y palmas por bulerías.
  trianero: {
    cfg: { pants: 'x' },
    every: 1.2,
    dur: 0.4,
    draw(g, f) {
      g.row(0, 5, 'k_k_k');
      g.row(1, 4, 'k@k@k@k');
      g.row(2, 3, 'k@@@@@@@k');
      g.row(3, 2, 'k@@@@@@@@k');
      g.row(4, 2, 'k%@@@@@@@k');
      for (let r = 5; r <= 8; r++) {
        g.set(r, 3, 'k');
        g.set(r, 4, '%');
      }
      g.set(8, 7, 'g');
      g.set(9, 6, 'g');
      g.set(9, 8, 'g');
      g.set(10, 7, 'g');
      g.row(11, 8, '~~');
      if (f.drinking) return;
      armUp(g);
      if (f.frame) {
        g.row(13, 12, '~~');
        g.set(12, 14, 'i');
        g.set(14, 14, 'i');
      }
    },
  },
  // Peineta alta, mantilla, labios rojos y el programa de mano de Semana Santa.
  maricarmen: {
    cfg: { pants: 'x' },
    every: 7,
    dur: 2,
    draw(g, f) {
      g.row(0, 3, 'kNkNkNk');
      g.row(1, 3, 'kNNNNNNk');
      g.set(8, 11, 'r');
      g.set(12, 10, 'g');
      g.set(13, 10, 'G');
      if (f.drinking) return;
      armUp(g);
      if (f.frame) put(g, 10, 12, ['kkkk', 'kvhk', 'kvhk', 'kkkk']);
      else put(g, 11, 13, ['kkk', 'kvk', 'kgk']);
    },
  },
  // Cuello de toro, espaldas de cargar pasos, faja roja y el sudor de la levantá.
  costalero: {
    cfg: { pants: 'U' },
    every: 6,
    dur: 1.2,
    draw(g, f) {
      g.row(11, 4, 'k&&&&&&&k');
      for (let r = 12; r <= 16; r++) {
        g.set(r, 3, 'k');
        g.set(r, 4, '*');
        g.set(r, 12, '&');
        g.set(r, 13, 'k');
      }
      g.row(16, 3, 'krrrrrrrrrk');
      sweat(g, f);
      if (f.drinking) return;
      if (f.frame) armRaise(g, 6);
    },
  },
  // Sombrero de paja de ala ancha, cejas blancas, peto azul y el tomate del huerto, que enseña con orgullo.
  abuelo: {
    cfg: { pants: 'u' },
    every: 8,
    dur: 2,
    draw(g, f) {
      g.row(4, 1, 'kkiiiiiiiiiikk');
      g.row(5, 10, 'hh');
      if (f.drinking) return;
      if (f.frame) {
        armRaise(g, 9);
        put(g, 4, 12, ['_ek_', 'krrk', 'krRk', '_kk_']);
      } else {
        armUp(g);
        put(g, 10, 12, ['_ek_', 'krrk', 'krRk', '_kk_']);
      }
    },
  },
  // Melena de anuncio, gafas de corazón, labios rojos y el móvil en alto: selfi con flash.
  influencer: {
    cfg: { pants: 'x' },
    every: 4,
    dur: 0.3,
    draw(g, f) {
      g.row(2, 4, 'k@@');
      for (let r = 3; r <= 13; r++) {
        g.set(r, 2, 'k');
        g.set(r, 3, '@');
        g.set(r, 4, '%');
      }
      g.row(14, 3, 'kk');
      g.set(5, 9, 'r');
      g.set(5, 11, 'r');
      g.row(6, 9, 'rrr');
      g.set(7, 10, 'r');
      g.set(8, 11, 'r');
      if (f.drinking) return;
      armRaise(g, 9);
      put(g, 5, 14, ['kk', 'kx', 'kx', 'kk']);
      if (f.frame) {
        g.set(3, 14, 'h');
        g.set(4, 15, 'h');
        g.set(4, 13, 'h');
      }
    },
  },
  // Vera grabando la reseña («Lunch en mi barrio»): la misma melena, pero de amarillo chillón y con
  // palo selfie: el móvil en la punta, el punto rojo de grabar y un aro de luz que destella a menudo.
  // Solo sale en la visita; de parroquiana normal va con el móvil en la mano (arriba).
  influencerSelfie: {
    cfg: { pants: 'x', shirt: 'e' },
    every: 1.4,
    dur: 0.35,
    draw(g, f) {
      g.row(2, 4, 'k@@');
      for (let r = 3; r <= 13; r++) {
        g.set(r, 2, 'k');
        g.set(r, 3, '@');
        g.set(r, 4, '%');
      }
      g.row(14, 3, 'kk');
      g.set(5, 9, 'r');
      g.set(5, 11, 'r');
      g.row(6, 9, 'rrr');
      g.set(7, 10, 'r');
      g.set(8, 11, 'r');
      if (f.drinking) return;
      armRaise(g, 9);
    },
    // el palo selfie no cabe en los 16×24: va en un lienzo con 10 filas más arriba y 10 columnas más por delante
    lienzo: { top: 10, right: 10 },
    drawLienzo(g, f) {
      // la mano queda en (18-19, 13): de ahí sale el palo en diagonal, claro y con su sombra
      for (let i = 0; i <= 10; i++) {
        const r = 17 - i;
        const c = 14 + i;
        g.set(r, c, 'l');
        if (g.get(r + 1, c) === '.') g.set(r + 1, c, 'S');
      }
      // el móvil en la punta, con el piloto de grabar
      put(g, 3, 23, ['kkk', 'kxk', 'kxk', 'krk']);
      // el aro de luz alrededor: destella
      const aro = f.frame ? 'h' : 'i';
      for (let r = 3; r <= 6; r++) g.set(r, 22, aro);
      g.row(2, 23, aro.repeat(3));
      if (f.frame) {
        g.set(1, 21, 'i');
        g.set(8, 21, 'i');
        g.set(0, 25, 'i');
        g.set(4, 18, 'h');
      }
    },
  },
  // Pelirrojo y achicharrao, pantalón corto con calcetines y sandalias, y la pinta en alto: ¡cheers!
  kevin: {
    cfg: { pants: 'U' },
    every: 5,
    dur: 1,
    draw(g, f) {
      g.row(7, 9, 'rr');
      g.set(8, 9, 'r');
      g.set(7, 12, 'r');
      bareLegs(g, 'h');
      g.row(23, 5, 'TT');
      g.row(23, 9, 'TTT');
      if (f.drinking) return;
      if (f.frame) {
        armRaise(g, 9);
        put(g, 3, 12, ['_f_', 'fff_', 'YYyk', 'YYyk', 'kkk_']);
      } else {
        armUp(g);
        put(g, 9, 12, ['fff_', 'YYyk', 'YYyk', 'YYyk', 'kkk_']);
      }
    },
  },
  // Melenita de los 2000, la camiseta verdiblanca con su lamparón y el transistor pegado a la oreja.
  pirri: {
    cfg: { pants: 'h' },
    every: 7,
    dur: 1.5,
    draw(g, f) {
      for (let r = 8; r <= 12; r++) {
        g.set(r, 3, 'k');
        g.set(r, 4, '@');
      }
      g.set(13, 4, 'k');
      g.set(14, 7, 'T');
      if (f.drinking) return;
      freeArm(g);
      put(g, 6, 5, ['_s_', 'kkk', 'kSk', 'ksk', 'kkk']);
      g.set(11, 7, '*');
      g.set(12, 8, '*');
      g.set(11, 6, '~');
      if (f.frame) {
        g.set(8, 11, 'k');
        g.set(4, 4, 'e');
        g.set(4, 8, 'e');
        g.set(3, 6, 'i');
      }
    },
  },
  // Sevillista con bufandón en agosto: la cara colorada y gotas de sudor. A ratos se abanica con la mano.
  bufanda: {
    cfg: { pants: 'x', scarf: ['r', 'h'] },
    every: 3,
    dur: 0.8,
    draw(g, f) {
      g.row(10, 5, 'krhrhrk');
      g.row(11, 4, 'krhrhrhrk');
      for (let r = 12; r <= 16; r++) {
        g.set(r, 12, r % 2 ? 'r' : 'h');
        g.set(r, 13, 'k');
      }
      g.set(17, 12, 'r');
      g.set(8, 10, 'r');
      g.set(7, 11, 'r');
      sweat(g, f);
      if (f.drinking) return;
      if (f.frame) armRaise(g, 7);
    },
  },
  // El novio, de flamenca con velo, barba y volantes. Baila: brazo en alto y ¡olé!
  despedida: {
    cfg: { pants: 'r' },
    every: 2,
    dur: 1,
    draw(g, f) {
      g.row(2, 4, 'hh');
      for (let r = 3; r <= 16; r++) {
        g.set(r, 2, 'k');
        g.set(r, 3, r % 3 ? 'h' : 'l');
      }
      g.row(17, 2, 'kk');
      g.row(20, 4, 'k+&+&+&+k');
      g.row(21, 3, 'k&+&+&+&+k');
      g.row(22, 3, 'kkkkkkkkkk');
      if (f.drinking) return;
      if (f.frame) armRaise(g, 5);
    },
  },
  // Moño de peluquería, collar de perlas y el abanico negro y dorado, que no para.
  reme: {
    cfg: { pants: 'v' },
    every: 0.8,
    dur: 0.4,
    draw(g, f) {
      g.row(0, 3, 'kkk');
      g.row(1, 2, 'k@@@k');
      g.row(2, 2, 'k@%@k');
      g.row(3, 2, 'kkk');
      g.set(11, 6, 'h');
      g.set(11, 8, 'h');
      g.set(11, 10, 'h');
      g.set(8, 11, 'r');
      if (f.drinking) return;
      armUp(g);
      if (f.frame) put(g, 11, 13, ['xg', 'gx', 'k_']);
      else put(g, 9, 12, ['_xg_', 'xgxg', 'gxgx', '_kk_']);
    },
  },
  // Coleta, patillas, pecho fuera, traje de luces y medias rosas. Cuenta la faena con el brazo.
  torero: {
    cfg: { pants: 'g' },
    every: 6,
    dur: 1.5,
    draw(g, f) {
      g.set(7, 3, 'k');
      g.set(8, 3, 'x');
      g.set(9, 3, 'x');
      g.set(10, 3, 'k');
      g.row(7, 7, 'x');
      g.row(11, 5, 'Gg');
      g.set(12, 12, '&');
      g.set(12, 13, 'k');
      g.set(13, 12, '&');
      g.set(13, 13, 'k');
      for (const r of [20, 21, 22]) {
        for (const c of [6, 9]) g.set(r, c, 'r');
        for (const c of [7, 10]) g.set(r, c, 'R');
      }
      if (f.drinking) return;
      if (f.frame) {
        freeArm(g);
        g.row(12, 11, '***~~');
      }
    },
  },
  // Sudadera verde aguacate, tupé y el portátil de Brunchify bajo el brazo. A ratos mira el móvil.
  becario: {
    cfg: { pants: 'b' },
    every: 5,
    dur: 1.5,
    draw(g, f) {
      g.set(10, 5, 'E');
      g.set(11, 4, 'k');
      g.set(11, 5, 'E');
      if (f.drinking) return;
      if (f.frame) {
        armUp(g);
        put(g, 12, 13, ['ka', 'kk']);
      } else put(g, 12, 6, ['kkkkkk', 'ksssak', 'kkkkkk']);
    },
  },
  // Casco, mallas, zapatillas blancas, sudando a chorros y su tinto de verano con limón.
  sevici: {
    cfg: { pants: 'x' },
    every: 2.5,
    dur: 0.8,
    draw(g, f) {
      g.set(8, 10, 'r');
      bareLegs(g);
      g.row(23, 5, 'hh');
      g.row(23, 9, 'hhh');
      sweat(g, f);
      if (f.drinking) return;
      armUp(g);
      put(g, 9, 12, ['_i_', 'kRk', 'kRk', 'khk', 'kkk']);
    },
  },
  // Nariz larga de olerlo todo, carpeta con la inspección y, a ratos, la lupa.
  inspector: {
    cfg: { pants: 'S' },
    every: 8,
    dur: 2,
    draw(g, f) {
      g.row(7, 12, '~~k');
      g.set(6, 13, 'k');
      g.set(8, 13, 'k');
      if (f.drinking) return;
      armUp(g);
      put(g, 9, 12, ['_ss_', 'kwwk', 'khhk', 'klhk', 'khlk']);
      if (f.frame) put(g, 3, 13, ['kkk', 'klk', 'kkk', '_n_']);
    },
  },
  // Sotana hasta los pies, barriga de buen comer, gafas y el hisopo para bendecir el grifo.
  parroco: {
    cfg: { pants: 'x' },
    every: 9,
    dur: 1,
    draw(g, f) {
      belly(g, 2);
      for (let r = 17; r <= 22; r++) g.row(r, 4, 'k&&&&&&&k');
      if (f.drinking) return;
      armUp(g);
      put(g, 10, 13, ['__l', '_s_', 's__']);
      if (f.frame) {
        g.set(8, 15, 'u');
        g.set(7, 13, 'u');
        g.set(9, 12, 'u');
      }
    },
  },
};

/** Fotograma de un parroquiano en este instante: cada uno lleva su ritmo, desfasado por su nombre. */
export function regularFrame(id: string, time: number, offset: number): 0 | 1 {
  const look = REGULAR_LOOK[id];
  if (!look) return 0;
  return (time + offset) % look.every < look.dur ? 1 : 0;
}
