import { useState } from 'react';
import {
  Copy, RefreshCw, GitPullRequestArrow, ShieldCheck, FileDiff, MessageSquare,
  ArrowRight, Check,
} from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { Toggle } from '../components/ui.jsx';
import { webhookConfig, cicdFlow, activeRepo } from '../data/mock.js';
import './webhooks.css';

const STEP_ICON = [GitPullRequestArrow, ShieldCheck, FileDiff, MessageSquare];

export default function Webhooks() {
  const [cfg, setCfg] = useState(webhookConfig);
  const [copied, setCopied] = useState(false);

  const set = (key) => (value) => setCfg((c) => ({ ...c, [key]: value }));

  const copyEndpoint = () => {
    navigator.clipboard?.writeText(cfg.endpoint);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Page
      title={`Configuracion de webhooks — ${activeRepo.name}`}
      subtitle="Bloquea merges automaticamente cuando el Pull Request tiene hallazgos criticos."
      actions={
        <span className={'badge ' + (cfg.active ? 'badge-ok' : 'badge-neutral')}>
          {cfg.active ? 'webhook activo' : 'inactivo'}
        </span>
      }
    >
      {/* ---------- Toggles de comportamiento ---------- */}
      <div className="card">
        <Toggle
          label="Analizar Pull Requests automaticamente"
          detail={
            <>
              Eventos escuchados:
              {cfg.events.map((e) => <code key={e} className="code-chip">{e}</code>)}
            </>
          }
          on={cfg.analyzePullRequests}
          onChange={set('analyzePullRequests')}
        />
        <hr className="divider" />
        <Toggle
          label="Bloquear merge si hay ≥1 hallazgo critico"
          detail={
            <>
              Publica un GitHub Check Run con estado success o failure
            </>
          }
          on={cfg.blockMergeOnCritical}
          onChange={set('blockMergeOnCritical')}
        />
        <hr className="divider" />
        <Toggle
          label="Comentar resumen de hallazgos en el PR"
          detail={
            <>
              Publica un comentario con el score y los hallazgos del diff analizado
            </>
          }
          on={cfg.commentSummary}
          onChange={set('commentSummary')}
        />
      </div>

      {/* ---------- Endpoint y secreto ---------- */}
      <div className="wh-grid">
        <div className="card card-pad">
          <div className="field">
            <label className="eyebrow" htmlFor="endpoint">Endpoint del webhook</label>
            <div className="input-with-action">
              <input id="endpoint" className="input mono" readOnly value={cfg.endpoint} />
              <button className="btn btn-secondary btn-sm" onClick={copyEndpoint}>
                {copied ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar</>}
              </button>
            </div>
            <p className="field-hint">Registrado en GitHub con el ID <code className="code-chip">{cfg.webhookId}</code></p>
          </div>
        </div>

        <div className="card card-pad">
          <div className="field">
            <label className="eyebrow" htmlFor="secret">Secreto (HMAC-SHA256)</label>
            <div className="input-with-action">
              <input id="secret" className="input mono" readOnly type="password" value="obsguard_whsec_9f2a" />
              <button className="btn btn-secondary btn-sm">
                <RefreshCw size={13} />
                Regenerar
              </button>
            </div>
            <p className="field-hint">
              Almacenado cifrado. Cada payload se valida contra esta firma antes de procesarse.
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Simulacion del flujo CI/CD ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Flujo CI/CD</div>
            <p className="sub" style={{ marginTop: 2 }}>
              Que ocurre cuando se abre un Pull Request en {activeRepo.fullName}
            </p>
          </div>
        </div>

        <div className="flow">
          {cicdFlow.map((s, i) => {
            const Icon = STEP_ICON[i];
            return (
              <div className="flow-step-wrap" key={s.title}>
                <div className="flow-step">
                  <div className="flow-icon"><Icon size={17} strokeWidth={2} /></div>
                  <div className="flow-num">{i + 1}</div>
                  <div className="flow-title">{s.title}</div>
                  <div className="flow-detail">{s.detail}</div>
                </div>
                {i < cicdFlow.length - 1 && (
                  <div className="flow-arrow"><ArrowRight size={17} /></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </Page>
  );
}
