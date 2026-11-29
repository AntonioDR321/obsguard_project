import { FileText, Table2, Download } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { reports, currentAnalysis, activeRepo, findings, rules } from '../data/mock.js';
import './reportes.css';

export default function Reportes() {
  return (
    <Page
      title={`Descargar reportes — ${activeRepo.name}`}
      subtitle={`Analisis del ${currentAnalysis.date} · Score ${currentAnalysis.score}/100`}
    >
      <div className="rep-grid">
        {/* ---------- PDF ---------- */}
        <div className="card rep-card">
          <div className="rep-preview">
            <div className="pdf-page">
              <div className="pdf-head">
                <div className="pdf-logo" />
                <div className="pdf-headtext">
                  <div className="pdf-bar w-70" />
                  <div className="pdf-bar w-40 dim" />
                </div>
              </div>
              <div className="pdf-hero">
                <div className="pdf-donut" />
                <div className="pdf-hero-text">
                  <div className="pdf-bar w-80" />
                  <div className="pdf-bar w-55 dim" />
                  <div className="pdf-bar w-65 dim" />
                </div>
              </div>
              <div className="pdf-rows">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className="pdf-row" key={i}>
                    <div className="pdf-chip" />
                    <div className="pdf-bar w-30 dim" />
                    <div className="pdf-bar w-45 dim" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rep-body">
            <div className="row gap-8">
              <div className="rep-icon rep-icon-pdf"><FileText size={17} strokeWidth={2} /></div>
              <div>
                <div className="h3">Reporte PDF</div>
                <p className="sub" style={{ fontSize: 12 }}>Resumen ejecutivo</p>
              </div>
            </div>
            <p className="rep-desc">
              Grafico de score, conteo por severidad y tabla completa de hallazgos con su
              sugerencia de correccion en lenguaje natural.
            </p>
            <ul className="rep-meta">
              <li>Generado con JasperReports / iText 7</li>
              <li>{findings.length} hallazgos · {Object.keys(rules).length} reglas evaluadas</li>
              <li>Se completa en menos de 30 segundos</li>
            </ul>
            <button className="btn btn-primary btn-block">
              <Download size={16} />
              Descargar .pdf
            </button>
          </div>
        </div>

        {/* ---------- CSV ---------- */}
        <div className="card rep-card">
          <div className="rep-preview">
            <div className="csv-page">
              <div className="csv-row csv-head">
                <span>rule_id</span><span>severity</span><span>file_path</span><span>line</span>
              </div>
              {findings.slice(0, 6).map((f) => (
                <div className="csv-row" key={f.id}>
                  <span>{f.ruleId}</span>
                  <span className={'csv-sev sev-' + rules[f.ruleId].defaultSeverity.toLowerCase()}>
                    {rules[f.ruleId].defaultSeverity}
                  </span>
                  <span className="csv-file">{f.filePath.split('/').pop()}</span>
                  <span>{f.lineNumber ?? '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rep-body">
            <div className="row gap-8">
              <div className="rep-icon rep-icon-csv"><Table2 size={17} strokeWidth={2} /></div>
              <div>
                <div className="h3">Reporte CSV</div>
                <p className="sub" style={{ fontSize: 12 }}>Datos crudos</p>
              </div>
            </div>
            <p className="rep-desc">
              Listado completo de hallazgos: regla, severidad, archivo, linea y mensaje.
              Listo para importar a una hoja de calculo o pipeline de datos.
            </p>
            <ul className="rep-meta">
              <li>Codificacion UTF-8, separador coma</li>
              <li>Una fila por hallazgo, sin paginacion</li>
              <li>Severidad incluida por hallazgo</li>
            </ul>
            <button className="btn btn-secondary btn-block">
              <Download size={16} />
              Descargar .csv
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Reportes anteriores ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Reportes anteriores</div>
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th className="num">Score</th>
              <th>Formato</th>
              <th>Generado por</th>
              <th className="num">Tamano</th>
              <th style={{ width: 100 }}></th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 550 }}>{r.date}</td>
                <td className="num mono" style={{ fontWeight: 700 }}>{r.score}</td>
                <td>
                  <span className={'badge ' + (r.format === 'PDF' ? 'badge-critical' : 'badge-ok')}>
                    {r.format}
                  </span>
                </td>
                <td style={{ fontSize: 13 }}>{r.generatedBy}</td>
                <td className="num mono" style={{ color: 'var(--text-mute)' }}>{r.size}</td>
                <td><button className="link-action">descargar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </Page>
  );
}
