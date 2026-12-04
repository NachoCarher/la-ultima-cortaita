// Paleta de la escena (taberna de noche). Independiente de PALETTE (la de iconos y personas),
// pero con los mismos tonos de fondo para que la cámara case con la interfaz.
export const SP: Record<string, string> = {
  k: '#1c140f', // contorno cálido
  K: '#2c2019', // sombra profunda
  w: '#8a5a34', // madera
  W: '#5e3b22', // madera oscura
  v: '#b07a48', // madera clara
  V: '#3a2416', // madera muy oscura
  '1': '#ad9268', // cal iluminada
  '2': '#957c56', // cal
  '3': '#7c6545', // cal en sombra
  '4': '#614e35', // cal muy en sombra
  b: '#2f5f8f', // azulejo azul
  B: '#6f9fc8', // azulejo azul claro
  h: '#efe6cf', // blanco roto
  y: '#d9a63a', // amarillo
  g: '#3f7a4a', // verde
  o: '#b8762e', // ocre
  s: '#a3a8a6', // acero
  S: '#646a6a', // acero oscuro
  l: '#dfe3df', // brillo
  G: '#c9a24a', // oro
  Y: '#ecc76c', // oro claro
  j: '#8a6a2c', // oro oscuro
  a: '#d4922a', // cerveza
  A: '#efc15a', // cerveza clara
  f: '#f6f0e0', // espuma
  e: '#3f6e3c', // botella verde
  E: '#29492a', // botella verde oscura
  n: '#7a4522', // botella ámbar
  N: '#4a2914', // ámbar oscuro
  q: '#a9c3ba', // cristal
  Q: '#6f8a82', // cristal oscuro
  r: '#9c3f2c', // jamón
  R: '#632519', // jamón oscuro
  m: '#ead6b4', // mármol / grasa
  M: '#cbb894', // mármol en sombra
  x: '#0f0d0c', // negro
  t: '#22302a', // pizarra
  T: '#33463d', // pizarra clara
  c: '#e9e4d6', // tiza
  p: '#dfa983', // piel
  P: '#b07a57', // piel oscura
  u: '#7a4f78', // morado
  U: '#4d2f4b', // morado oscuro
  z: '#c4432f', // rojo
  Z: '#2e7d4f', // verde intenso
  i: '#fff6dc', // luz
  d: '#c46a3a', // terracota
  D: '#8e4426', // terracota oscura
};

/** Tonos de azulejo por barrio: [principal, claro, acento, fondo]. */
export const AZULEJO: string[][] = [
  ['#2f5f8f', '#6f9fc8', '#d9a63a', '#efe6cf'], // San Bernardo: azul y amarillo de toda la vida
  ['#3f7a4a', '#86b07a', '#c27a2c', '#efe2c4'], // Triana: verde y ocre de la cerámica trianera
  ['#2e6e4e', '#7fb39a', '#c9a24a', '#ece6d2'], // La Macarena: verde esperanza y oro
  ['#4f7d3a', '#9dbb6a', '#b5532f', '#efe4c8'], // Miraflores: huerta y barro
  ['#5a4a86', '#9b8cc8', '#d0a040', '#ece4d4'], // Alameda: morado alternativo
  ['#24508c', '#7aa5d6', '#2f6fb0', '#f1ecdf'], // Santa Cruz: azul cobalto y blanco
  ['#a8352a', '#d9776a', '#f0e6d0', '#f2eadb'], // Nervión: rojo y blanco
  ['#b33a2e', '#3f8a52', '#e2b84a', '#f1e7d0'], // Los Remedios: farolillo
  ['#b8762e', '#e0b261', '#9c3f2c', '#f0e4c6'], // El Arenal: albero y almagra
  ['#1f3f6e', '#c77c8e', '#3a3a3a', '#f0e8de'], // Cartuja: loza de La Cartuja
  ['#2a4f86', '#d9b44a', '#8f2f2a', '#efe6cf'], // El Salvador: azul y oro
];

export function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
