import { Sidebar } from '../components/AppShell.jsx';
import { Logo } from '../components/Logo.jsx';

import Login from './Login.jsx';
import ConnectGitHub from './ConnectGitHub.jsx';
import Dashboard from './Dashboard.jsx';
import Historial from './Historial.jsx';
import Webhooks from './Webhooks.jsx';
import Reportes from './Reportes.jsx';
import Facturacion from './Facturacion.jsx';
import Pagos from './Pagos.jsx';
import Organizacion from './Organizacion.jsx';
import Perfil from './Perfil.jsx';

import './figma-board.css';

/* Tablero de exportacion a Figma.
   Renderiza las 10 pantallas apiladas en frames de ancho fijo (1440px).
   html.to.design captura la pagina completa, de modo que cada frame llega
   a Figma como un artboard independiente y etiquetado.

   No se anida un Router por frame (React Router lo prohibe): las pantallas
   viven bajo el Router de la aplicacion y el item activo del menu lateral
   se fuerza con la prop `activePath` del Sidebar. */

const FRAMES = [
  { path: '/login',           n: '01', name: 'Login / Registro',          reqs: 'RF-001 · RF-002 · RF-003 · CU-01',  Screen: Login,        bare: true },
  { path: '/conectar-github', n: '02', name: 'Conexion de cuenta GitHub', reqs: 'RF-004 · IF-01 · IF-02',            Screen: ConnectGitHub, bare: true },
  { path: '/dashboard',       n: '03', name: 'Dashboard principal',       reqs: 'RF-006 → RF-015 · CU-02',           Screen: Dashboard },
  { path: '/historial',       n: '04', name: 'Historial de analisis',     reqs: 'RF-016 · CU-05',                    Screen: Historial },
  { path: '/webhooks',        n: '05', name: 'Configuracion de webhooks', reqs: 'RF-017 → RF-020 · IF-03 · IF-04',   Screen: Webhooks },
  { path: '/reportes',        n: '06', name: 'Descarga de reportes',      reqs: 'RF-021 · RF-022 · CU-04',           Screen: Reportes },
  { path: '/facturacion',     n: '07', name: 'Facturacion y Planes',      reqs: 'RF-023 → RF-027 · CU-11',           Screen: Facturacion },
  // Pagos es una sub-pantalla de Facturacion: resalta ese item del menu.
  { path: '/pagos',           n: '08', name: 'Historial de Pagos',        reqs: 'RF-026 · IF-06 · CU-12',            Screen: Pagos, navPath: '/facturacion' },
  { path: '/organizacion',    n: '09', name: 'Organizacion',              reqs: 'RF-005 · CU-06',                    Screen: Organizacion },
  { path: '/perfil',          n: '10', name: 'Perfil',                    reqs: 'RF-004 · RS-005',                   Screen: Perfil },
];

export default function FigmaBoard() {
  return (
    <div className="fb">
      <header className="fb-header">
        <Logo size={34} tone="dark" tagline />
        <div className="fb-header-text">
          <h1 className="fb-title">Prototipo de Alta Fidelidad</h1>
          <p className="fb-sub">
            {FRAMES.length} pantallas · 1440 px de ancho · listas para importar a Figma con html.to.design
          </p>
        </div>
        <div className="fb-authors">
          <div>Antonio Del Rosario · 1116255</div>
          <div>Guillermo Pacanins · 1114359</div>
          <div className="fb-authors-meta">Grupo #9 · ING-IDS352-01 · INTEC</div>
        </div>
      </header>

      <div className="fb-frames">
        {FRAMES.map(({ path, n, name, reqs, Screen, bare, navPath }) => (
          <section className="fb-frame-wrap" key={path}>
            <div className="fb-label">
              <span className="fb-label-n">{n}</span>
              <span className="fb-label-name">{name}</span>
              <span className="fb-label-reqs">{reqs}</span>
            </div>

            <div className="fb-frame">
              {bare ? (
                <Screen />
              ) : (
                <div className="app-shell">
                  <Sidebar activePath={navPath ?? path} />
                  <Screen />
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <footer className="fb-footer">
        ObsGuard — See everything. Guard everything.
      </footer>
    </div>
  );
}
