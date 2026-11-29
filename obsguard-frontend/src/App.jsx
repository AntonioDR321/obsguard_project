import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './components/AppShell.jsx';

import Home from './screens/Home.jsx';
import Login from './screens/Login.jsx';
import ConnectGitHub from './screens/ConnectGitHub.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Historial from './screens/Historial.jsx';
import Webhooks from './screens/Webhooks.jsx';
import Reportes from './screens/Reportes.jsx';
import Facturacion from './screens/Facturacion.jsx';
import Pagos from './screens/Pagos.jsx';
import Organizacion from './screens/Organizacion.jsx';
import Perfil from './screens/Perfil.jsx';
import FigmaBoard from './screens/FigmaBoard.jsx';

/* Rutas que se renderizan a pantalla completa, sin el shell de la aplicacion */
const FULLSCREEN = ['/', '/login', '/conectar-github', '/figma'];

export default function App() {
  const { pathname } = useLocation();
  const fullscreen = FULLSCREEN.includes(pathname);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/conectar-github" element={<ConnectGitHub />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/historial" element={<Historial />} />
      <Route path="/webhooks" element={<Webhooks />} />
      <Route path="/reportes" element={<Reportes />} />
      <Route path="/facturacion" element={<Facturacion />} />
      <Route path="/pagos" element={<Pagos />} />
      <Route path="/organizacion" element={<Organizacion />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/figma" element={<FigmaBoard />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );

  if (fullscreen) return routes;

  return (
    <div className="app-shell">
      <Sidebar />
      {routes}
    </div>
  );
}
