import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw, TrendingUp, FileDown, Lightbulb, ChevronRight, Clock, FileCode2,
} from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { ScoreRing, SeverityBadge, StatCard } from '../components/ui.jsx';
import {
  currentAnalysis, findings, rules, activeRepo, severityOf, scoreBand, computeScore,
} from '../data/mock.js';
import './dashboard.css';

const FILTERS = ['TODOS', 'CRITICAL', 'WARNING', 'INFO'];
const FILTER_LABEL = { TODOS: 'Todos', CRITICAL: 'Criticos', WARNING: 'Warnings', INFO: 'Info' };

export default function Dashboard() {
  const [filter, setFilter] = useState('TODOS');
  const [expanded, setExpanded] = useState(2); // hallazgo abierto por defecto
  const navigate = useNavigate();

  const a = currentAnalysis;
  const visible = filter === 'TODOS' ? findings : findings.filter((f) => severityOf(f) === filter);

  const count = (sev) => findings.filter((f) => severityOf(f) === sev).length;

  // El score no se lee del mock: se calcula con la formula RF-015 sobre los
  // hallazgos reales, igual que lo hara el backend.
  const tally = { critical: count('CRITICAL'), warning: count('WARNING'), info: count('INFO') };
  const score = computeScore(tally);
  const band = scoreBand(score);

  return (
    <Page
      title={`Analisis: ${activeRepo.name}`}
      subtitle={`Completado hace 4 min · ${a.linesAnalyzed.toLocaleString('es-DO')} lineas analizadas · ${a.durationSec}s`}
      actions={
        <button className="btn btn-primary btn-sm">
          <RefreshCw size={14} />
          Re-analizar
        </button>
      }
    >
      {/* ---------- Fila de score + metricas ---------- */}
      <div className="score-row">
        <div className="card card-pad score-panel">
          <div className="row gap-8" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
            <span className="eyebrow">Score de observabilidad</span>
          </div>

          <div className="score-panel-body">
            <ScoreRing score={score} />
            <div className="score-panel-side">
              <span className="badge" style={{ background: 'var(--og-ice)', color: band.color, height: 24 }}>
                {band.label}
              </span>
              <p className="score-formula">
                <code>
                  100 − ({tally.critical} × 10) − ({tally.warning} × 3) − ({tally.info} × 1) = {score}
                </code>
              </p>
              <div className="score-meta">
                <div><Clock size={12} /> {a.date}</div>
                <div><FileCode2 size={12} /> rama <strong>{activeRepo.branch}</strong></div>
                <div className="score-meta-trigger">Disparado por: {a.triggeredBy}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="stat-col">
          <StatCard value={tally.critical} label="Criticos" severity="CRITICAL" hint="Bloquean el merge del PR" />
          <StatCard value={tally.warning}  label="Warnings" severity="WARNING"  hint="Restan 3 puntos cada uno" />
          <StatCard value={tally.info}     label="Info"     severity="INFO"     hint="Restan 1 punto cada uno" />
        </div>
      </div>

      {/* ---------- Tabla de hallazgos ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Hallazgos</div>
            <p className="sub" style={{ marginTop: 2 }}>
              8 reglas de observabilidad evaluadas
            </p>
          </div>

          <div className="filter-group">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={'filter-btn' + (filter === f ? ' is-active' : '')}
                onClick={() => setFilter(f)}
              >
                {FILTER_LABEL[f]}
                <span className="filter-count">
                  {f === 'TODOS' ? findings.length : count(f)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 92 }}>Regla</th>
              <th style={{ width: 122 }}>Severidad</th>
              <th>Archivo</th>
              <th style={{ width: 66 }}>Linea</th>
              <th>Mensaje</th>
              <th style={{ width: 128 }}></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((f) => {
              const rule = rules[f.ruleId];
              const isOpen = expanded === f.id;
              return (
                <Fragment key={f.id}>
                  <tr className={isOpen ? 'row-open' : ''}>
                    <td>
                      <span className="mono" style={{ fontWeight: 600 }}>{f.ruleId}</span>
                    </td>
                    <td><SeverityBadge severity={rule.defaultSeverity} /></td>
                    <td>
                      <span className="file-path" title={f.filePath}>
                        {f.filePath.split('/').pop()}
                      </span>
                      <div className="file-dir">{f.filePath.split('/').slice(0, -1).join('/')}</div>
                    </td>
                    <td className="mono" style={{ color: 'var(--text-mute)' }}>
                      {f.lineNumber ?? '—'}
                    </td>
                    <td style={{ fontSize: 13 }}>{f.message}</td>
                    <td>
                      <button
                        className="link-action"
                        onClick={() => setExpanded(isOpen ? null : f.id)}
                      >
                        {isOpen ? 'ocultar' : 'ver correccion'}
                      </button>
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="row-detail">
                      <td colSpan={6}>
                        <div className="fix">
                          <div className="fix-icon"><Lightbulb size={16} strokeWidth={2} /></div>
                          <div>
                            <div className="fix-rule">
                              {rule.id} — {rule.name}
                              <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{rule.category}</span>
                            </div>
                            <p className="fix-desc">{rule.description}</p>
                            <div className="fix-suggestion">
                              <span className="eyebrow">Sugerencia de correccion</span>
                              <p>{f.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>

        <div className="card-foot">
          <p className="sub">
            Mostrando {visible.length} de {findings.length} hallazgos
          </p>
          <div className="row gap-8">
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/reportes')}>
              <FileDown size={14} />
              Exportar reporte
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/historial')}>
              <TrendingUp size={14} />
              Ver tendencia historica
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

    </Page>
  );
}
