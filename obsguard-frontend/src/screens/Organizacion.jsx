import { UserPlus, Mail, MoreHorizontal, GitBranch, Lock, Globe } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { organization, repositories, planUsage } from '../data/mock.js';

/* Filas de org_members (rol VIEWER | DEV | ADMIN) + el owner */
const members = [
  { id: 1, name: 'Antonio Del Rosario', email: 'antonio@acmecorp.io',   role: 'OWNER', initials: 'AD', joined: '15 May 2026' },
  { id: 2, name: 'Guillermo Pacanins',  email: 'guillermo@acmecorp.io', role: 'ADMIN', initials: 'GP', joined: '16 May 2026' },
  { id: 3, name: 'Laura Mendez',        email: 'laura@acmecorp.io',     role: 'DEV',   initials: 'LM', joined: '02 Jun 2026' },
  { id: 4, name: 'Carlos Batista',      email: 'carlos@acmecorp.io',    role: 'VIEWER',initials: 'CB', joined: '20 Jun 2026' },
];

/* Filas de invitations (CU-06) */
const invitations = [
  { id: 1, email: 'nuevo.dev@acmecorp.io', role: 'DEV',    status: 'PENDING', expires: '10 Ago 2026' },
  { id: 2, email: 'qa.lead@acmecorp.io',   role: 'VIEWER', status: 'EXPIRED', expires: '28 Jul 2026' },
];

const ROLE_CLASS = { OWNER: 'badge-brand', ADMIN: 'badge-info', DEV: 'badge-ok', VIEWER: 'badge-neutral' };

export default function Organizacion() {
  return (
    <Page
      title={organization.name}
      subtitle={`Creada el ${organization.createdAt.split('T')[0]} · ${members.length} miembros · ${repositories.length} repositorios`}
      actions={
        <button className="btn btn-primary btn-sm">
          <UserPlus size={14} />
          Invitar miembro
        </button>
      }
    >
      {/* ---------- Miembros ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Miembros</div>
            <p className="sub" style={{ marginTop: 2 }}>
              {planUsage.members.used} de {planUsage.members.limit} del plan PRO
            </p>
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Miembro</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Se unio</th>
              <th style={{ width: 52 }}></th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="row gap-12">
                    <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>{m.initials}</div>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</span>
                  </div>
                </td>
                <td className="mono" style={{ color: 'var(--text-soft)' }}>{m.email}</td>
                <td><span className={'badge ' + ROLE_CLASS[m.role]}>{m.role}</span></td>
                <td className="sub">{m.joined}</td>
                <td>
                  <button className="btn btn-ghost btn-sm" aria-label="Opciones">
                    <MoreHorizontal size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- Invitaciones + repositorios ---------- */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
        <div className="card">
          <div className="card-head">
            <div className="h2">Invitaciones</div>
            <span className="badge badge-neutral">token de un solo uso</span>
          </div>
          <table className="table">
            <thead>
              <tr><th>Correo</th><th>Rol</th><th>Estado</th><th>Expira</th></tr>
            </thead>
            <tbody>
              {invitations.map((i) => (
                <tr key={i.id}>
                  <td className="row gap-8" style={{ fontSize: 12.5 }}>
                    <Mail size={13} style={{ color: 'var(--text-mute)' }} />
                    {i.email}
                  </td>
                  <td><span className={'badge ' + ROLE_CLASS[i.role]}>{i.role}</span></td>
                  <td>
                    <span className={'badge ' + (i.status === 'PENDING' ? 'badge-warning' : 'badge-neutral')}>
                      {i.status}
                    </span>
                  </td>
                  <td className="sub">{i.expires}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="h2">Repositorios conectados</div>
            <span className="badge badge-neutral">{planUsage.repositories.used} / {planUsage.repositories.limit}</span>
          </div>
          <table className="table">
            <thead>
              <tr><th>Repositorio</th><th>Rama</th><th>Visibilidad</th></tr>
            </thead>
            <tbody>
              {repositories.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{r.fullName}</td>
                  <td>
                    <span className="row gap-6 mono" style={{ color: 'var(--text-soft)' }}>
                      <GitBranch size={12} />
                      {r.branch}
                    </span>
                  </td>
                  <td>
                    <span className="row gap-6 sub">
                      <Lock size={12} /> Privado
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </Page>
  );
}
