import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Radar, GitPullRequestArrow, ShieldCheck, BarChart3,
  Zap, Users, Check, Github, ChevronRight,
} from 'lucide-react';
import { Logo, LogoMark } from '../components/Logo.jsx';
import { plans } from '../data/mock.js';
import './home.css';

const FEATURES = [
  {
    icon: Radar,
    title: 'Analisis AST especializado',
    text: 'JavaParser recorre tu codigo y aplica 8 reglas de observabilidad sobre logging, trazabilidad y exposicion de datos.',
  },
  {
    icon: GitPullRequestArrow,
    title: 'Nativo en tus Pull Requests',
    text: 'Comentario automatico y Check Run que bloquea el merge cuando hay hallazgos criticos.',
  },
  {
    icon: BarChart3,
    title: 'Score de salud 0–100',
    text: 'Una metrica clara y accionable que pondera hallazgos por severidad. Visualiza la tendencia en el tiempo.',
  },
  {
    icon: ShieldCheck,
    title: 'Tu codigo nunca se guarda',
    text: 'Solo se persisten metadatos del analisis, en cumplimiento de la Ley 172-13 de Republica Dominicana.',
  },
  {
    icon: Zap,
    title: 'Rapido y sin fricciones',
    text: 'Conecta tu cuenta de GitHub, selecciona un repositorio y obtén tu primer analisis en menos de un minuto.',
  },
  {
    icon: Users,
    title: 'Hecho para equipos',
    text: 'Gestiona miembros con roles granulares: Owner, Admin, Developer y Viewer. Cada uno ve lo que necesita.',
  },
];

const STEPS = [
  { n: '1', title: 'Conecta GitHub', text: 'Autoriza ObsGuard con permisos minimos. Solo leemos metadatos.' },
  { n: '2', title: 'Analiza tu codigo', text: 'Ejecutamos el analisis AST sobre tus archivos Java automaticamente.' },
  { n: '3', title: 'Mejora tu score', text: 'Revisa hallazgos, aplica las sugerencias y sube tu score de observabilidad.' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
      {/* ---- Navbar ---- */}
      <nav className="home-nav">
        <Logo size={28} tone="dark" />
        <div className="home-nav-links">
          <a href="#features">Funcionalidades</a>
          <a href="#how">Como funciona</a>
          <a href="#pricing">Planes</a>
        </div>
        <div className="home-nav-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>
            Iniciar sesion
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
            Crear cuenta
            <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ---- Hero ---- */}
      <section className="home-hero">
        <div className="home-hero-content">
          <div className="home-hero-badge">
            <Radar size={13} />
            Plataforma de observabilidad para Java
          </div>
          <h1 className="home-hero-title">
            Ver todo.<br />Cuidar todo.
          </h1>
          <p className="home-hero-lede">
            Analiza la observabilidad de tus repositorios Java antes de que lleguen a produccion.
            Score de salud, hallazgos por severidad y sugerencias de correccion — integrado en tu flujo de Pull Requests.
          </p>
          <div className="home-hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
              Comenzar gratis
              <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
              <Github size={17} />
              Continuar con GitHub
            </button>
          </div>
          <p className="home-hero-note">
            Plan Free disponible — sin tarjeta de credito.
          </p>
        </div>
        <div className="home-hero-visual">
          <div className="home-hero-ring">
            <LogoMark size={160} tone="dark" />
          </div>
        </div>
        <div className="home-hero-bg" aria-hidden="true" />
      </section>

      {/* ---- Features ---- */}
      <section className="home-section" id="features">
        <div className="home-section-head">
          <h2 className="home-section-title">Todo lo que necesitas para observabilidad Java</h2>
          <p className="home-section-sub">
            ObsGuard analiza tu codigo con JavaParser y te da visibilidad completa sobre anti-patrones de logging, trazabilidad y seguridad de datos.
          </p>
        </div>
        <div className="home-features-grid">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div className="home-feature" key={title}>
              <div className="home-feature-icon">
                <Icon size={20} strokeWidth={2} />
              </div>
              <h3 className="home-feature-title">{title}</h3>
              <p className="home-feature-text">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- How it works ---- */}
      <section className="home-section home-section-dark" id="how">
        <div className="home-section-head">
          <h2 className="home-section-title">Como funciona</h2>
          <p className="home-section-sub">
            Tres pasos para tu primer analisis de observabilidad.
          </p>
        </div>
        <div className="home-steps">
          {STEPS.map((s, i) => (
            <div className="home-step" key={s.n}>
              <div className="home-step-num">{s.n}</div>
              <h3 className="home-step-title">{s.title}</h3>
              <p className="home-step-text">{s.text}</p>
              {i < STEPS.length - 1 && <div className="home-step-arrow"><ChevronRight size={20} /></div>}
            </div>
          ))}
        </div>
      </section>

      {/* ---- Pricing ---- */}
      <section className="home-section" id="pricing">
        <div className="home-section-head">
          <h2 className="home-section-title">Planes simples y transparentes</h2>
          <p className="home-section-sub">
            Comienza gratis. Escala cuando tu equipo lo necesite.
          </p>
        </div>
        <div className="home-plan-grid">
          {plans.map((p) => (
            <div className={'home-plan' + (p.id === 'PRO' ? ' is-featured' : '')} key={p.id}>
              {p.id === 'PRO' && <div className="home-plan-badge">Popular</div>}
              <div className="home-plan-name">{p.name}</div>
              <p className="home-plan-tagline">{p.tagline}</p>
              <div className="home-plan-price">
                {p.priceMonthly === null ? (
                  <span className="home-plan-custom">A medida</span>
                ) : (
                  <>
                    <span className="home-plan-currency">$</span>
                    <span className="home-plan-amount">{p.priceMonthly}</span>
                    <span className="home-plan-period">/mes</span>
                  </>
                )}
              </div>
              <ul className="home-plan-features">
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={14} strokeWidth={3} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className={'btn btn-block ' + (p.id === 'PRO' ? 'btn-primary' : 'btn-secondary')}
                onClick={() => navigate('/login')}
              >
                {p.id === 'ENTERPRISE' ? 'Contactar ventas' : 'Comenzar'}
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className="home-footer">
        <Logo size={22} tone="dark" tagline />
        <p className="home-footer-copy">
          © 2026 ObsGuard · ING-IDS357-01 · INTEC · Grupo #9
        </p>
      </footer>
    </div>
  );
}
