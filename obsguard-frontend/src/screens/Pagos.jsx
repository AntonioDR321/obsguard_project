import { Download, Lock, RefreshCw } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { PaymentStatus } from '../components/ui.jsx';
import { payments, organization, subscription } from '../data/mock.js';
import './pagos.css';

export default function Pagos() {
  const succeeded = payments.filter((p) => p.status === 'SUCCEEDED');
  const totalPaid = succeeded.reduce((s, p) => s + p.amount, 0);
  const failed = payments.filter((p) => p.status === 'FAILED').length;

  return (
    <Page
      title={`Historial de pagos — ${organization.name}`}
      subtitle="Todos los cobros procesados por la pasarela de pago externa"
      actions={
        <button className="btn btn-secondary btn-sm">
          <Download size={14} />
          Exportar
        </button>
      }
    >
      {/* ---------- Resumen ---------- */}
      <div className="pay-summary">
        <SummaryCard label="Total facturado" value={`$${totalPaid.toFixed(2)}`} hint={`${succeeded.length} cobros exitosos`} />
        <SummaryCard label="Plan vigente" value={subscription.planId} hint={`Ciclo ${subscription.billingCycle}`} />
        <SummaryCard label="Proximo cobro" value="$29.00" hint={subscription.currentPeriodEnd} accent />
        <SummaryCard label="Pagos fallidos" value={failed} hint="Reintentados automaticamente" danger={failed > 0} />
      </div>

      {/* ---------- Tabla de pagos ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="h2">Transacciones</div>
            <p className="sub" style={{ marginTop: 2 }}>
              {payments.length} transacciones registradas
            </p>
          </div>
          <span className="badge badge-neutral"><Lock size={11} style={{ marginRight: 5 }} />solo lectura</span>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th className="num">Monto</th>
              <th>Estado</th>
              <th>Metodo</th>
              <th>ID transaccion</th>
              <th style={{ width: 92 }}></th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 550, whiteSpace: 'nowrap' }}>{p.paidAt}</td>
                <td className="num mono" style={{ fontWeight: 700 }}>
                  ${p.amount.toFixed(2)}
                  <span className="pay-currency">{p.currency}</span>
                </td>
                <td><PaymentStatus status={p.status} /></td>
                <td className="mono" style={{ color: 'var(--text-soft)' }}>{p.paymentMethod}</td>
                <td className="mono" style={{ color: 'var(--text-mute)', fontSize: 11.5 }}>
                  {p.externalTransactionId}
                </td>
                <td>
                  {p.status === 'FAILED'
                    ? <span className="badge badge-neutral"><RefreshCw size={11} />reintentado</span>
                    : p.amount > 0 && <button className="link-action">recibo</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </Page>
  );
}

function SummaryCard({ label, value, hint, accent, danger }) {
  return (
    <div className={'pay-sum' + (accent ? ' is-accent' : '') + (danger ? ' is-danger' : '')}>
      <div className="pay-sum-label">{label}</div>
      <div className="pay-sum-value">{value}</div>
      <div className="pay-sum-hint">{hint}</div>
    </div>
  );
}
