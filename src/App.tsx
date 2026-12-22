import { useEffect, useRef, useState } from 'react';
import { MOVIL, useMedia, WIDE } from './ui/kit/useMedia';
import { game } from './store/game';
import { useGame } from './store/useGame';
import { Card } from './ui/kit/Primitives';
import { Header } from './ui/layout/Header';
import { KpiStrip } from './ui/layout/KpiStrip';
import { CalendarStrip } from './ui/panels/CalendarStrip';
import { BottomNav, Sidebar } from './ui/layout/Sidebar';
import { Ticker } from './ui/layout/Ticker';
import { BarrioIntro } from './ui/overlays/BarrioIntro';
import { OfflineReport } from './ui/overlays/OfflineReport';
import { Toasts } from './ui/overlays/Toasts';
import { Charlas } from './ui/tutorial/CharlaManolo';
import { ShareSheet } from './ui/share/ShareSheet';
import { diferido, precargar } from './ui/kit/diferido';
import { setTabNavigator } from './ui/nav';
import { efecto } from './audio/sintes';
import { FondoSonoro } from './ui/kit/FondoSonoro';
import { Bottleneck } from './ui/panels/Bottleneck';
import { CalendarCard } from './ui/panels/CalendarCard';
import { EventoPendiente } from './ui/panels/EventoPanel';
import { Grifo } from './ui/panels/Grifo';
import { VentanaTirada } from './ui/panels/VentanaTirada';
import { RivalCard } from './ui/panels/RivalCard';
import { hasFeature } from './engine/reveal';
import { TABS, visibleTabs, type TabId } from './ui/tabs';
import { BarraTab } from './ui/tabs/BarraTab';
import { SeccionNueva, SectionTip, Tutorial } from './ui/tutorial/Tutorial';

// La Carta es lo que se ve al entrar; lo demás se descarga aparte (primero lo que antes se abre).
const MejorasTab = diferido(() => import('./ui/tabs/MejorasTab').then((m) => m.MejorasTab));
const EquipoTab = diferido(() => import('./ui/tabs/EquipoTab').then((m) => m.EquipoTab));
const BarrioTab = diferido(() => import('./ui/tabs/BarrioTab').then((m) => m.BarrioTab));
const AjustesTab = diferido(() => import('./ui/tabs/AjustesTab').then((m) => m.AjustesTab));
const DatosTab = diferido(() => import('./ui/tabs/DatosTab').then((m) => m.DatosTab));
const LibretaTab = diferido(() => import('./ui/tabs/LibretaTab').then((m) => m.LibretaTab));
const SoleraTab = diferido(() => import('./ui/tabs/SoleraTab').then((m) => m.SoleraTab));
const Ending = diferido(() => import('./ui/overlays/Ending').then((m) => m.Ending));
const Persiana = diferido(() => import('./scene/Persiana').then((m) => m.Persiana));

const TAB_KEY = 'luc.tab';
/** En móvil, si el jugador dejó los KPI desplegados ('1') o en una línea (lo de por defecto). */
const KPI_KEY = 'luc.kpi';

function useKpiAbierto() {
  const [abierto, set] = useState(() => {
    try {
      return localStorage.getItem(KPI_KEY) === '1';
    } catch {
      return false;
    }
  });
  const toggle = () =>
    set((v) => {
      try {
        localStorage.setItem(KPI_KEY, v ? '0' : '1');
      } catch {
        /* sin almacenamiento */
      }
      return !v;
    });
  return [abierto, toggle] as const;
}

function readTab(): TabId {
  try {
    const t = localStorage.getItem(TAB_KEY) as TabId | null;
    if (t && TABS.some((x) => x.id === t)) return t;
  } catch {
    /* sin almacenamiento */
  }
  return 'barra';
}

export default function App() {
  const g = useGame();
  const s = g.state;
  const [tabRaw, setTabState] = useState<TabId>(readTab);
  const wide = useMedia(WIDE);
  const movil = useMedia(MOVIL);
  const [kpiAbierto, toggleKpi] = useKpiAbierto();
  const tab: TabId = visibleTabs(s.ui).some((t) => t.id === tabRaw) ? tabRaw : 'barra';

  useEffect(() => {
    game.start();
    return precargar();
  }, []);

  const setTab = (t: TabId) => {
    setTabState(t);
    const f = TABS.find((x) => x.id === t)?.feature;
    if (f) game.markSeen(f);
    try {
      localStorage.setItem(TAB_KEY, t);
    } catch {
      /* nada */
    }
  };

  // la pestaña abierta cuenta como vista (también la que se recupera al recargar)
  const tabFeature = TABS.find((x) => x.id === tab)?.feature;
  const tabAbierta = !!tabFeature && s.ui.includes(tabFeature);
  useEffect(() => {
    if (tabFeature && tabAbierta) game.markSeen(tabFeature);
  }, [tabFeature, tabAbierta]);

  // los paneles (cuello de botella) pueden mandar a otra pestaña
  // la pestaña que pulsa el jugador suena (la que abre el tutorial, no)
  const pulsarTab = (t: TabId) => {
    efecto('clic');
    setTab(t);
  };
  const setTabRef = useRef(setTab);
  setTabRef.current = setTab;
  useEffect(() => {
    setTabNavigator((t) => setTabRef.current(t));
    return () => setTabNavigator(null);
  }, []);

  const content = {
    barra: <BarraTab showBottleneck={!wide} />,
    mejoras: <MejorasTab />,
    equipo: <EquipoTab />,
    barrio: <BarrioTab showRival={!wide} />,
    datos: <DatosTab />,
    solera: <SoleraTab />,
    libreta: <LibretaTab />,
    ajustes: <AjustesTab />,
  }[tab];

  return (
    <div className="relative z-10 mx-auto flex h-full max-w-[1680px] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] 2xl:border-x 2xl:border-line">
      <Sidebar tab={tab} onTab={pulsarTab} />
      <FondoSonoro />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <KpiStrip plegable={movil} abierto={kpiAbierto} onToggle={toggleKpi} />
        {/* en móvil el calendario va dentro de los KPI desplegados (o resumido en su línea) */}
        {!wide && !movil && hasFeature(s, 'calendario') && <CalendarStrip />}
        <div data-avisos-ancla className="flex min-h-0 flex-1 gap-3 px-3 pb-2 pt-3 md:px-4">
          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto pr-1" key={tab}>
            <div className="animate-fade-in">
              <BarrioIntro />
              {!wide && <Tutorial />}
              <SeccionNueva />
              <VentanaTirada />
              {hasFeature(s, 'calendario') && <EventoPendiente />}
              <SectionTip tab={tab} />
              {content}
            </div>
          </main>
          {wide && (
            <aside className="flex w-[300px] shrink-0 flex-col gap-3 overflow-y-auto pb-1">
              <Tutorial />
              <Card title="El grifo">
                <Grifo modo="lateral" />
              </Card>
              {hasFeature(s, 'cuello') && (
                <Card title="Cuello de botella" className="animate-rise">
                  <Bottleneck />
                </Card>
              )}
              {hasFeature(s, 'barrio') && (
                <Card title="Brunchify" className="animate-rise">
                  <RivalCard />
                </Card>
              )}
              {hasFeature(s, 'calendario') && (
                <div data-kpi="calendario">
                  <Card title="Calendario" className="animate-rise">
                    <CalendarCard soloElegida />
                  </Card>
                </div>
              )}
            </aside>
          )}
        </div>
        {/* en móvil no hay franja: el grifo va en el centro de la barra de pestañas */}
        {!movil && (
          <footer className="flex shrink-0 items-center gap-4 border-t border-line bg-bg-2/70 px-4 py-1.5 pb-[max(6px,env(safe-area-inset-bottom))]">
            {!wide && <Grifo modo="franja" />}
            <div className="flex min-w-0 flex-1">
              <Ticker />
            </div>
          </footer>
        )}
        {/* solo en móvil: lleva su propio grifo, y no puede haber dos (la barra espaciadora tiraría dos veces) */}
        {movil && <BottomNav tab={tab} onTab={pulsarTab} />}
      </div>
      <Charlas />
      <Toasts />
      <ShareSheet />
      <OfflineReport />
      {s.ending.pending && !s.ending.seen && <Ending onGoSolera={() => setTab('solera')} />}
      {s.persiana !== null && <Persiana />}
    </div>
  );
}
