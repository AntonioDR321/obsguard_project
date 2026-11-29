import { Github, Unlink, Bell, KeyRound } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { Toggle } from '../components/ui.jsx';
import { useState } from 'react';
import { currentUser, organization } from '../data/mock.js';

/* Filas de audit_log (RS-005) */
const auditLog = [
  { id: 1, action: 'LOGIN',                   detail: 'Inicio de sesion',                       ip: '190.80.14.22', at: '09 Jul 2026, 13:58' },
  { id: 2, action: 'ANALYSIS_EXECUTED',       detail: 'payments-service · analisis #101',       ip: '190.80.14.22', at: '09 Jul 2026, 14:01' },
  { id: 3, action: 'WEBHOOK_CONFIG_CHANGED',  detail: 'Bloqueo de merge activado',              ip: '190.80.14.22', at: '05 Jul 2026, 10:12' },
  { id: 4, action: 'GITHUB_CONNECT',          detail: 'Cuenta adelrosario autorizada',          ip: '190.80.14.22', at: '15 May 2026, 09:04' },
];

export default function Perfil() {
  const [notifyDone, setNotifyDone] = useState(true);
  const [notifyFail, setNotifyFail] = useState(true);
  const [notifyBilling, setNotifyBilling] = useState(true);

  return (
    <Page
      title="Perfil"
      subtitle={`${currentUser.email} · ${currentUser.role} en ${organization.name}`}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 18, alignItems: 'start' }}>
        <div className="stack gap-16">
          {/* ---------- Datos de la cuenta ---------- */}
          <div className="card card-pad stack gap-16">
            <div className="h2">Datos de la cuenta</div>

            <div className="row gap-16">
              <div className="avatar" style={{ width: 56, height: 56, fontSize: 18 }}>{currentUser.initials}</div>
              <div className="grow stack" style={{ gap: 14 }}>
                <div className="field">
                  <label className="eyebrow" htmlFor="pname">Nombre</label>
                  <input id="pname" className="input" defaultValue={currentUser.name} />
                </div>
              </div>
            </div>

            <div className="field">
              <label className="eyebrow" htmlFor="pmail">Correo electronico</label>
              <input id="pmail" className="input" defaultValue={currentUser.email} />
            </div>

            <div className="row gap-8">
              <button className="btn btn-primary btn-sm">Guardar cambios</button>
              <button className="btn btn-secondary btn-sm">
                <KeyRound size={14} />
                Cambiar contrasena
              </button>
            </div>
          </div>

          {/* ---------- Notificaciones ---------- */}
          <div className="card">
            <div className="card-head">
              <div className="row gap-8">
                <Bell size={16} style={{ color: 'var(--text-mute)' }} />
                <div className="h2">Notificaciones</div>
              </div>
            </div>
            <Toggle label="Analisis completado" detail="Canal EMAIL" on={notifyDone} onChange={setNotifyDone} />
            <hr className="divider" />
            <Toggle label="Analisis fallido" detail="Canal EMAIL · estado analysis_failed" on={notifyFail} onChange={setNotifyFail} />
            <hr className="divider" />
            <Toggle label="Pago fallido o suscripcion vencida" detail="Canal EMAIL" on={notifyBilling} onChange={setNotifyBilling} />
          </div>
        </div>

        <div className="stack gap-16">
          {/* ---------- Cuenta de GitHub ---------- */}
          <div className="card card-pad stack gap-14">
            <div className="h2">Cuenta de GitHub</div>

            <div className="pay-method" style={{ marginBottom: 0 }}>
              <div className="pay-card-icon"><Github size={19} /></div>
              <div className="grow">
                <div style={{ fontWeight: 650, fontSize: 13.5 }}>@{currentUser.githubUser}</div>
                <div className="sub" style={{ fontSize: 11.5 }}>Conectada via OAuth 2.0</div>
              </div>
              <span className="badge badge-ok">activa</span>
            </div>


            <button className="btn btn-danger btn-block">
              <Unlink size={15} />
              Desconectar GitHub
            </button>
          </div>

          {/* ---------- Registro de auditoria ---------- */}
          <div className="card">
            <div className="card-head">
              <div className="h2">Actividad reciente</div>
            </div>
            <div style={{ padding: '6px 0' }}>
              {auditLog.map((e) => (
                <div key={e.id} className="stack" style={{ padding: '11px 20px', gap: 3, borderBottom: '1px solid var(--border)' }}>
                  <div className="row gap-8" style={{ justifyContent: 'space-between' }}>
                    <span className="mono" style={{ fontWeight: 600, fontSize: 11.5, color: 'var(--og-brand-blue)' }}>
                      {e.action}
                    </span>
                    <span className="sub" style={{ fontSize: 11 }}>{e.at}</span>
                  </div>
                  <div style={{ fontSize: 12.5 }}>{e.detail}</div>
                  <div className="sub mono" style={{ fontSize: 10.5 }}>IP {e.ip}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
