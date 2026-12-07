import type { Feature } from '../engine/reveal';

export type TabId = 'barra' | 'mejoras' | 'equipo' | 'barrio' | 'datos' | 'solera' | 'libreta' | 'ajustes';

export const TABS: { id: TabId; label: string; sprite: string; hint: string; feature?: Feature }[] = [
  { id: 'barra', label: 'Carta', sprite: 'cortaita', hint: 'Productos, recetas y ventas' },
  { id: 'mejoras', label: 'Mejoras', sprite: 'grifo', hint: 'Equipamiento y capacidad', feature: 'mejoras' },
  { id: 'equipo', label: 'Equipo', sprite: 'cocinero', hint: 'Personal y automatización', feature: 'equipo' },
  { id: 'barrio', label: 'Barrio', sprite: 'giralda', hint: 'Giro del barrio y Brunchify', feature: 'barrio' },
  { id: 'datos', label: 'Datos', sprite: 'chart', hint: 'Estadísticas y evolución', feature: 'datos' },
  { id: 'solera', label: 'Solera', sprite: 'bota', hint: 'Traspaso y criaderas', feature: 'solera' },
  { id: 'libreta', label: 'Libreta', sprite: 'libreta', hint: 'Progreso, parroquianos y logros', feature: 'libreta' },
  { id: 'ajustes', label: 'Ajustes', sprite: 'gear', hint: 'Partida y opciones' },
];

export function visibleTabs(ui: string[]) {
  return TABS.filter((t) => !t.feature || ui.includes(t.feature));
}

/** En móvil van en la barra inferior las de uso constante (con el grifo en medio); el resto, en el menú «Más». */
export const TABS_ABAJO: TabId[] = ['barra', 'mejoras', 'barrio'];
