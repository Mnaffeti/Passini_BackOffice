import { useState, useEffect, useRef } from 'react';
import Sidebar from './layout/Sidebar';
import Topbar from './layout/Topbar';
import Toast from './components/ui/Toast';
import TweaksPanel, { TweakSection, TweakColor, TweakRadio, TweakSelect } from './tweaks/TweaksPanel';
import useTweaks from './hooks/useTweaks';
import Dashboard from './features/dashboard/Dashboard';
import EventsPage from './features/events/EventsPage';
import EventDetail from './features/events/EventDetail';
import OrdersPage from './features/orders/OrdersPage';
import UsersPage from './features/users/UsersPage';
import ReportsPage from './features/reports/ReportsPage';
import PromosPage from './features/promos/PromosPage';
import DATA from './data/seed';

const TWEAK_DEFAULTS = {
  accent:  '#ff385c',
  font:    'Inter',
  density: 'comfortable',
  sidebar: 'ink',
};

const ACCENTS = {
  '#ff385c': { active: '#e00b41', soft: '#ffe8ed', tint: '#fff1f3' },
  '#1d4ed8': { active: '#1740b0', soft: '#e4ecfd', tint: '#eef3fe' },
  '#1a7f5a': { active: '#136045', soft: '#e2f3ea', tint: '#eef9f2' },
  '#7a3ff2': { active: '#5f27cc', soft: '#ede4fd', tint: '#f4eefe' },
};

function applyTweaks(t) {
  const root = document.documentElement;
  const a = ACCENTS[t.accent] || ACCENTS['#ff385c'];
  root.style.setProperty('--accent',        t.accent);
  root.style.setProperty('--accent-active', a.active);
  root.style.setProperty('--accent-soft',   a.soft);
  root.style.setProperty('--accent-tint',   a.tint);
  const fonts = {
    Inter:               "'Inter', -apple-system, system-ui, sans-serif",
    'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', sans-serif",
    'Libre Franklin':    "'Libre Franklin', 'Inter', sans-serif",
  };
  root.style.setProperty('--font',         fonts[t.font] || fonts.Inter);
  root.style.setProperty('--density-row',  t.density === 'compact' ? '46px' : '56px');
  root.style.setProperty('--sidebar',      t.sidebar === 'midnight' ? '#15233b' : t.sidebar === 'plum' ? '#241a2e' : '#222222');
  root.style.setProperty('--sidebar-soft', t.sidebar === 'midnight' ? '#1f3151' : t.sidebar === 'plum' ? '#33263f' : '#2e2e2e');
  root.style.setProperty('--sidebar-line', t.sidebar === 'midnight' ? '#2c426b' : t.sidebar === 'plum' ? '#43344f' : '#3a3a3a');
  document.body.style.setProperty('--row-pad', t.density === 'compact' ? '10px' : '14px');
}

const PAGE_TITLES = {
  dashboard:   'Tableau de bord',
  events:      'Événements',
  eventDetail: 'Détail événement',
  orders:      'Commandes',
  users:       'Utilisateurs',
  reports:     'Rapports',
  promos:      'Codes promo',
};

export default function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useState({ name: 'dashboard' });
  const [toast, setToast] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [pendingCreate, setPendingCreate] = useState(false);
  const toastTimer = useRef(null);

  useEffect(() => { applyTweaks(t); }, [t]);

  function showToast(msg, kind = 'success') {
    setToast({ msg, kind });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  function navigate(name, params = {}) {
    if (name === 'events' && params.createNew) setPendingCreate(true);
    if (name === 'orders' && params.search != null) setGlobalSearch(params.search);
    setView({ name, ...params });
    const main = document.querySelector('#scroll-main');
    if (main) main.scrollTop = 0;
  }

  const counts = {
    orders: DATA.orders.filter((o) => o.status === 'PENDING').length,
    events: DATA.events.filter((e) => e.status === 'DRAFT').length,
  };

  useEffect(() => {
    if (!globalSearch) return;
    if (/psn-/i.test(globalSearch) && view.name !== 'orders') setView({ name: 'orders' });
  }, [globalSearch]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-soft)' }}>
      <Sidebar view={view} navigate={navigate} counts={counts} />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          title={PAGE_TITLES[view.name] || 'PASSINI'}
          search={globalSearch}
          onSearch={setGlobalSearch}
          notifCount={3}
        />
        <main id="scroll-main" style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '28px 28px 64px' }}>
            {view.name === 'dashboard'   && <Dashboard   navigate={navigate} toast={showToast} />}
            {view.name === 'events'      && <EventsPage  navigate={navigate} toast={showToast} openCreate={pendingCreate} onConsumeCreate={() => setPendingCreate(false)} />}
            {view.name === 'eventDetail' && <EventDetail event={view.event}  navigate={navigate} toast={showToast} />}
            {view.name === 'orders'      && <OrdersPage  toast={showToast} search={globalSearch} />}
            {view.name === 'users'       && <UsersPage   toast={showToast} />}
            {view.name === 'reports'     && <ReportsPage toast={showToast} />}
            {view.name === 'promos'      && <PromosPage  toast={showToast} />}
          </div>
        </main>
      </div>

      <Toast toast={toast} />

      <TweaksPanel>
        <TweakSection label="Marque" />
        <TweakColor label="Accent" value={t.accent}
          options={['#ff385c', '#1d4ed8', '#1a7f5a', '#7a3ff2']}
          onChange={(v) => setTweak('accent', v)} />
        <TweakSelect label="Police" value={t.font}
          options={['Inter', 'Plus Jakarta Sans', 'Libre Franklin']}
          onChange={(v) => setTweak('font', v)} />
        <TweakSection label="Mise en page" />
        <TweakRadio label="Densité des tableaux" value={t.density}
          options={['comfortable', 'compact']}
          onChange={(v) => setTweak('density', v)} />
        <TweakRadio label="Barre latérale" value={t.sidebar}
          options={['ink', 'midnight', 'plum']}
          onChange={(v) => setTweak('sidebar', v)} />
      </TweaksPanel>
    </div>
  );
}
