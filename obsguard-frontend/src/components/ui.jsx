import { AlertOctagon, AlertTriangle, Info, CheckCircle2, XCircle, Clock, RotateCcw } from 'lucide-react';
import { scoreBand, severityLabel } from '../data/mock.js';
import './ui.css';

/* ---------- Anillo de score (RF-015) ---------- */
export function ScoreRing({ score, size = 168, stroke = 13 }) {
  const band = scoreBand(score);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--n-200)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={band.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
        />
      </svg>
      <div className="score-ring-center">
        <div className="score-ring-value" style={{ color: band.color }}>{score}</div>
        <div className="score-ring-max">/ 100</div>
      </div>
    </div>
  );
}

/* ---------- Badge de severidad ---------- */
const SEV_ICON = { CRITICAL: AlertOctagon, WARNING: AlertTriangle, INFO: Info };
const SEV_CLASS = { CRITICAL: 'badge-critical', WARNING: 'badge-warning', INFO: 'badge-info' };

export function SeverityBadge({ severity }) {
  const Icon = SEV_ICON[severity];
  return (
    <span className={`badge ${SEV_CLASS[severity]}`}>
      <Icon size={12} strokeWidth={2.4} />
      {severityLabel[severity]}
    </span>
  );
}

/* ---------- Badge de estado (analisis / pagos / suscripcion) ---------- */
const STATUS_MAP = {
  COMPLETED: { cls: 'badge-ok',       icon: CheckCircle2, text: 'completado' },
  FAILED:    { cls: 'badge-critical', icon: XCircle,      text: 'analysis_failed' },
  RUNNING:   { cls: 'badge-brand',    icon: Clock,        text: 'en ejecucion' },
  PENDING:   { cls: 'badge-neutral',  icon: Clock,        text: 'pendiente' },
  SUCCEEDED: { cls: 'badge-ok',       icon: CheckCircle2, text: 'SUCCEEDED' },
  REFUNDED:  { cls: 'badge-neutral',  icon: RotateCcw,    text: 'REFUNDED' },
  ACTIVE:    { cls: 'badge-ok',       icon: CheckCircle2, text: 'ACTIVE' },
  TRIALING:  { cls: 'badge-brand',    icon: Clock,        text: 'TRIALING' },
  PAST_DUE:  { cls: 'badge-warning',  icon: AlertTriangle,text: 'PAST_DUE' },
  CANCELLED: { cls: 'badge-neutral',  icon: XCircle,      text: 'CANCELLED' },
};

export function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] ?? { cls: 'badge-neutral', icon: Info, text: status };
  const Icon = cfg.icon;
  return (
    <span className={`badge ${cfg.cls}`}>
      <Icon size={12} strokeWidth={2.4} />
      {cfg.text}
    </span>
  );
}

/* Version solo texto, como en el wireframe de Historial de Pagos */
export function PaymentStatus({ status }) {
  const color =
    status === 'SUCCEEDED' ? 'var(--ok)' :
    status === 'FAILED'    ? 'var(--danger)' :
    status === 'PENDING'   ? 'var(--pending)' : 'var(--text-mute)';
  return <span style={{ color, fontWeight: 700, fontSize: 12, letterSpacing: '.03em' }}>{status}</span>;
}

/* ---------- Tarjeta de metrica por severidad ---------- */
export function StatCard({ value, label, severity, hint }) {
  return (
    <div className={`stat-card stat-${severity.toLowerCase()}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

/* ---------- Toggle ---------- */
export function Toggle({ on, onChange, label, detail }) {
  return (
    <div className="toggle-row">
      <div className="toggle-text">
        <div className="h3">{label}</div>
        {detail && <div className="toggle-detail">{detail}</div>}
      </div>
      <button
        className="toggle"
        data-on={on}
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
      />
    </div>
  );
}

/* ---------- Barra de consumo del plan (RF-027) ---------- */
export function UsageBar({ label, used, limit }) {
  const unlimited = limit === null;
  const pct = unlimited ? 0 : Math.min(100, (used / limit) * 100);
  const near = pct >= 80;

  return (
    <div className="usage">
      <div className="usage-head">
        <span className="usage-label">{label}</span>
        <span className="usage-count">
          {used} <span className="usage-limit">/ {unlimited ? '∞' : limit}</span>
        </span>
      </div>
      <div className="usage-track">
        <div
          className="usage-fill"
          style={{ width: `${unlimited ? 4 : pct}%`, background: near ? 'var(--sev-warning)' : 'var(--og-brand-blue)' }}
        />
      </div>
    </div>
  );
}

/* ---------- Estado vacio ---------- */
export function EmptyState({ icon: Icon, title, detail }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon size={22} strokeWidth={1.8} /></div>
      <div className="h3">{title}</div>
      <p className="sub" style={{ maxWidth: 320, textAlign: 'center' }}>{detail}</p>
    </div>
  );
}

/* ---------- Nota de cumplimiento / callout ---------- */
export function Callout({ children, tone = 'info' }) {
  return <div className={`callout callout-${tone}`}>{children}</div>;
}
