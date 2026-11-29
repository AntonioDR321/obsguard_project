import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Github, ShieldCheck, Radar, GitPullRequestArrow } from 'lucide-react';
import { Logo } from '../components/Logo.jsx';
import './auth.css';

const HIGHLIGHTS = [
  { icon: Radar,  title: 'Analisis AST especializado', text: 'JavaParser recorre tu codigo y aplica 8 reglas de observabilidad sobre logging, trazabilidad y exposicion de datos.' },
  { icon: GitPullRequestArrow, title: 'Nativo en tus Pull Requests', text: 'Comentario automatico y Check Run que bloquea el merge cuando hay hallazgos criticos.' },
  { icon: ShieldCheck, title: 'Tu codigo nunca se guarda', text: 'Solo se persisten metadatos del analisis, en cumplimiento de la Ley 172-13 de Republica Dominicana.' },
];

export default function Login() {
  const [tab, setTab] = useState('login');
  const navigate = useNavigate();
  const isLogin = tab === 'login';

  return (
    <div className="auth">
      {/* --- Panel izquierdo: marca --- */}
      <section className="auth-brand">
        <div className="auth-brand-inner">
          <Logo size={34} tone="dark" tagline />

          <h2 className="auth-headline">
            Ver todo.<br />Cuidar todo.
          </h2>
          <p className="auth-lede">
            Analiza la observabilidad de tus repositorios Java antes de que lleguen a produccion.
          </p>

          <ul className="auth-highlights">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <div className="auth-hl-icon"><Icon size={17} strokeWidth={2} /></div>
                <div>
                  <div className="auth-hl-title">{title}</div>
                  <p className="auth-hl-text">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-radar" aria-hidden="true" />
      </section>

      {/* --- Panel derecho: formulario --- */}
      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              role="tab" aria-selected={isLogin}
              className={'auth-tab' + (isLogin ? ' is-active' : '')}
              onClick={() => setTab('login')}
            >
              Iniciar sesion
            </button>
            <button
              role="tab" aria-selected={!isLogin}
              className={'auth-tab' + (!isLogin ? ' is-active' : '')}
              onClick={() => setTab('signup')}
            >
              Crear cuenta
            </button>
          </div>

          <form className="auth-form" onSubmit={(e) => { e.preventDefault(); navigate('/conectar-github'); }}>
            {!isLogin && (
              <div className="field">
                <label className="eyebrow" htmlFor="name">Nombre completo</label>
                <input id="name" className="input" placeholder="Antonio Del Rosario" defaultValue="" />
              </div>
            )}

            <div className="field">
              <label className="eyebrow" htmlFor="email">Correo electronico</label>
              <input id="email" className="input" type="email" placeholder="nombre@empresa.com" defaultValue="antonio@acmecorp.io" />
            </div>

            <div className="field">
              <label className="eyebrow" htmlFor="pass">Contrasena</label>
              <input id="pass" className="input" type="password" defaultValue="obsguard2026" />
              {!isLogin && <p className="field-hint">Minimo 8 caracteres.</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              {isLogin ? 'Iniciar sesion' : 'Crear cuenta'}
              <ArrowRight size={16} />
            </button>

            {isLogin && (
              <button type="button" className="auth-forgot">
                Olvidaste tu contrasena? · Recuperacion por email
              </button>
            )}

            <div className="auth-sep"><span>o</span></div>

            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => navigate('/conectar-github')}
            >
              <Github size={17} />
              Continuar con GitHub
            </button>
          </form>

        </div>
      </section>
    </div>
  );
}
