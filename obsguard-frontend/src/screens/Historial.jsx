import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { StatusBadge } from '../components/ui.jsx';
import { analyses, scoreTrend, activeRepo, scoreBand } from '../data/mock.js';
import './historial.css';

export default function Historial() {
  const first = scoreTrend[0].score;
  const last = scoreTrend[scoreTrend.length - 1].score;
  const delta = last - first;
  const best = Math.max(...scoreTrend.map((d) => d.score));
  const avg = Math.round(scoreTrend.reduce((s, d) => s + d.score, 0) / scoreTrend.length);

  return (
    <Page
      title="Tendencia historica del score"
      subtitle={`${activeRepo.fullName} · ultimos ${analyses.length} analisis · retencion ≥90 dias`}
    >
      {/* ---------- Grafico + resumen ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Evolucion del score</div>
            <p className="sub" style={{ marginTop: 2 }}>Score 0-100 vs. fecha de analisis</p>
          </div>
          <div className="trend-summary">
            <TrendStat label="Actual"   value={last} color={scoreBand(last).color} />
            <TrendStat label="Promedio" value={avg} />
            <TrendStat label="Mejor"    value={best} />
            <div className="trend-delta" data-up={delta >= 0}>
              {delta >= 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              {delta >= 0 ? '+' : ''}{delta} pts
              <span className="trend-delta-sub">desde 02 Jun</span>
            </div>
          </div>
        </div>

        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={286}>
            <AreaChart data={scoreTrend} margin={{ top: 12, right: 16, left: -14, bottom: 4 }}>
              <defs>
                <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#1E88E5" stopOpacity={0.30} />
                  <stop offset="100%" stopColor="#1E88E5" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#DFE7F0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="fecha"
                tick={{ fontSize: 11.5, fill: '#6B7C96' }}
                axisLine={{ stroke: '#DFE7F0' }}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tick={{ fontSize: 11.5, fill: '#6B7C96' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: '#29B6F6', strokeWidth: 1, strokeDasharray: '4 4' }}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #DFE7F0',
                  boxShadow: '0 8px 24px rgba(10,22,40,.10)',
                  fontSize: 12.5,
                  fontFamily: 'Inter, sans-serif',
                }}
                labelStyle={{ fontWeight: 700, color: '#0A1628', marginBottom: 4 }}
                formatter={(v, name) => [v, name === 'score' ? 'Score' : 'Criticos']}
              />
              <ReferenceLine
                y={60}
                stroke="#94A3B8"
                strokeDasharray="5 5"
                label={{ value: 'umbral aceptable', position: 'right', fontSize: 10.5, fill: '#94A3B8' }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#1565C0"
                strokeWidth={2.6}
                fill="url(#scoreFill)"
                dot={{ r: 4.5, fill: '#fff', stroke: '#1565C0', strokeWidth: 2.4 }}
                activeDot={{ r: 6.5, fill: '#29B6F6', stroke: '#fff', strokeWidth: 2.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ---------- Tabla de analisis ---------- */}
      <div className="card">
        <div className="card-head">
          <div className="h2">Analisis realizados</div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Disparado por</th>
              <th className="num">Score</th>
              <th className="num">Criticos</th>
              <th className="num">Warnings</th>
              <th className="num">Info</th>
              <th>Estado</th>
              <th style={{ width: 84 }}></th>
            </tr>
          </thead>
          <tbody>
            {analyses.map((a) => {
              const failed = a.status === 'FAILED';
              return (
                <tr key={a.id}>
                  <td style={{ fontWeight: 550, whiteSpace: 'nowrap' }}>{a.date}</td>
                  <td>
                    <div style={{ fontSize: 13 }}>{a.triggeredBy}</div>
                    {a.triggeredByUser && <div className="sub" style={{ fontSize: 11 }}>{a.triggeredByUser}</div>}
                  </td>
                  <td className="num">
                    {failed ? <span style={{ color: 'var(--n-400)' }}>—</span> : (
                      <span className="score-cell" style={{ color: scoreBand(a.score).color }}>{a.score}</span>
                    )}
                  </td>
                  <td className="num mono">{a.critical ?? '—'}</td>
                  <td className="num mono">{a.warning ?? '—'}</td>
                  <td className="num mono">{a.info ?? '—'}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    <button className="link-action">{failed ? 'ver error' : 'ver'}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </Page>
  );
}

function TrendStat({ label, value, color }) {
  return (
    <div className="trend-stat">
      <div className="trend-stat-value" style={color ? { color } : undefined}>{value}</div>
      <div className="trend-stat-label">{label}</div>
    </div>
  );
}
