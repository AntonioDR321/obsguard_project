import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Github, Check, ArrowRight, Lock, Globe, ShieldCheck, ArrowLeft } from 'lucide-react';
import { LogoMark, Logo } from '../components/Logo.jsx';
import { oauthScopes, githubRepos } from '../data/mock.js';
import './auth.css';

export default function ConnectGitHub() {
  // step 'consent' = pantalla de autorizacion OAuth (IF-01)
  // step 'select'  = listado de repositorios (IF-02)
  const [step, setStep] = useState('consent');
  const [selected, setSelected] = useState(githubRepos[0].id);
  const navigate = useNavigate();

  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="auth-brand-inner">
          <Logo size={34} tone="dark" tagline />
          <h2 className="auth-headline" style={{ fontSize: 40 }}>
            Conecta tu<br />cuenta de GitHub.
          </h2>
          <p className="auth-lede">
            ObsGuard solicita los permisos minimos necesarios para analizar tus repositorios Java
            e integrarse a tu flujo de Pull Requests.
          </p>

          <div className="auth-highlights" style={{ marginTop: 40 }}>
            <li>
              <div className="auth-hl-icon"><ShieldCheck size={17} strokeWidth={2} /></div>
              <div>
                <div className="auth-hl-title">Tu codigo fuente nunca se persiste</div>
                <p className="auth-hl-text">
                  El repositorio se descarga de forma temporal, se parsea con JavaParser y la copia
                  se libera inmediatamente al terminar. Solo quedan los metadatos del analisis.
                </p>
              </div>
            </li>
          </div>
        </div>
        <div className="auth-radar" aria-hidden="true" />
      </section>

      <section className="auth-form-side">
        {step === 'consent' ? <Consent onAuthorize={() => setStep('select')} />
                            : <RepoSelect selected={selected} onSelect={setSelected} onBack={() => setStep('consent')} onDone={() => navigate('/dashboard')} />}
      </section>
    </div>
  );
}

/* ---------- Paso 1: consentimiento OAuth 2.0 ---------- */
function Consent({ onAuthorize }) {
  return (
    <div className="gh-card">
      <div className="gh-card-head">
        <div className="gh-avatar-pair">
          <div className="gh-avatar"><LogoMark size={30} /></div>
          <div className="gh-dots">• • •</div>
          <div className="gh-avatar gh-avatar-dark"><Github size={26} /></div>
        </div>
        <h2 className="h2">Autorizar ObsGuard</h2>
        <p className="sub" style={{ marginTop: 6 }}>
          OAuth 2.0 · ObsGuard solo lee metadatos, nunca persiste tu codigo fuente (Ley 172-13 RD).
        </p>
      </div>

      <div className="gh-scopes">
        <div className="eyebrow" style={{ marginBottom: 2 }}>ObsGuard solicitara permiso para</div>
        {oauthScopes.map((s) => (
          <div className="gh-scope" key={s.label}>
            <Check size={16} strokeWidth={3} className="gh-scope-check" />
            <div>
              <div className="gh-scope-label">{s.label}</div>
              <div className="gh-scope-detail">{s.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="gh-actions">
        <button className="btn btn-dark btn-block" onClick={onAuthorize}>
          <Github size={17} />
          Autorizar en GitHub
          <ArrowRight size={16} />
        </button>
        <p className="sub" style={{ textAlign: 'center', fontSize: 11.5 }}>
          Seras redirigido a github.com para autorizar.
        </p>
      </div>
    </div>
  );
}

/* ---------- Paso 2: seleccion de repositorio (GET /user/repos) ---------- */
function RepoSelect({ selected, onSelect, onBack, onDone }) {
  return (
    <div className="gh-card">
      <div className="card-head" style={{ padding: '18px 20px' }}>
        <div>
          <div className="h2">Selecciona un repositorio</div>
          <p className="sub" style={{ marginTop: 3 }}>
            {githubRepos.length} repositorios Java encontrados
          </p>
        </div>
        <span className="badge badge-ok"><Check size={12} strokeWidth={3} />Conectado</span>
      </div>

      <div className="repo-list">
        {githubRepos.map((r) => (
          <button
            key={r.id}
            className={'repo-row' + (selected === r.id ? ' is-selected' : '')}
            onClick={() => onSelect(r.id)}
          >
            <div className="radio-dot"><span /></div>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="repo-name">{r.fullName}</div>
              <div className="repo-meta">
                {r.private ? <><Lock size={11} /> Privado</> : <><Globe size={11} /> Publico</>}
                <span>·</span>
                <span>{r.language}</span>
                <span>·</span>
                <span>Actualizado {r.updated}</span>
              </div>
            </div>
            {r.connected && <span className="badge badge-brand">ya conectado</span>}
          </button>
        ))}
      </div>

      <div className="gh-actions" style={{ paddingTop: 18, borderTop: '1px solid var(--border)' }}>
        <button className="btn btn-primary btn-block" onClick={onDone}>
          Analizar repositorio
          <ArrowRight size={16} />
        </button>
        <button className="btn btn-ghost btn-block" onClick={onBack}>
          <ArrowLeft size={15} />
          Volver
        </button>
      </div>
    </div>
  );
}
