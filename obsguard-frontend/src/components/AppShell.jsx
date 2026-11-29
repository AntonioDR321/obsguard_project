import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, History, Webhook, FileDown, CreditCard,
  Building2, User, ChevronDown, GitBranch,
} from 'lucide-react';
import { Logo } from './Logo.jsx';
import { currentUser, organization, activeRepo } from '../data/mock.js';
import './AppShell.css';

const NAV = [
  { to: '/dashboard',  label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/historial',  label: 'Historial',    icon: History },
  { to: '/webhooks',   label: 'Webhooks',     icon: Webhook },
  { to: '/reportes',   label: 'Reportes',     icon: FileDown },
  { to: '/facturacion',label: 'Facturacion',  icon: CreditCard, ownerOnly: true },
  { to: '/organizacion',label: 'Organizacion',icon: Building2 },
  { to: '/perfil',     label: 'Perfil',       icon: User },
];

/* `activePath` fuerza el item activo sin depender de la URL. Lo usa el
   tablero de exportacion a Figma, donde varias pantallas coexisten en la
   misma pagina y no puede haber un Router por frame. */
export function Sidebar({ activePath }) {
  const items = NAV.filter((i) => !i.ownerOnly || currentUser.role === 'OWNER');

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Logo size={26} tone="dark" />
      </div>

      <nav className="sidebar-nav">
        {items.map(({ to, label, icon: Icon, ownerOnly }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              'nav-item' + ((activePath ? to === activePath : isActive) ? ' is-active' : '')
            }
          >
            <Icon size={17} strokeWidth={2} />
            <span>{label}</span>
            {ownerOnly && <span className="nav-tag">Owner</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="sidebar-user">
          <div className="avatar">{currentUser.initials}</div>
          <div className="sidebar-user-text">
            <div className="sidebar-user-name">{currentUser.name}</div>
            <div className="sidebar-user-role">{currentUser.role} · {organization.name}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function Topbar({ title, subtitle, actions }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="h1">{title}</h1>
        {subtitle && <p className="sub topbar-sub">{subtitle}</p>}
      </div>

      <div className="topbar-right">
        {actions}
        <div className="context-pickers">
          <button className="picker">
            <Building2 size={14} />
            {organization.name}
            <ChevronDown size={14} />
          </button>
          <button className="picker">
            <GitBranch size={14} />
            {activeRepo.name}
            <ChevronDown size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Page({ title, subtitle, actions, children }) {
  return (
    <div className="page">
      <Topbar title={title} subtitle={subtitle} actions={actions} />
      <div className="page-body">{children}</div>
    </div>
  );
}
