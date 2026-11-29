import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, ExternalLink, Lock, Receipt } from 'lucide-react';
import { Page } from '../components/AppShell.jsx';
import { StatusBadge, UsageBar } from '../components/ui.jsx';
import { plans, subscription, planUsage, organization } from '../data/mock.js';
import './facturacion.css';

export default function Facturacion() {
  const [cycle, setCycle] = useState('MONTHLY');
  const navigate = useNavigate();
  const yearly = cycle === 'YEARLY';

  const priceOf = (p) => {
    if (p.priceMonthly === null) return null;
    return yearly ? Math.round(p.priceYearly / 12) : p.priceMonthly;
  };

  return (
    <Page
      title={`Facturacion — ${organization.name}`}
      subtitle={`Plan ${subscription.planId} · ciclo ${yearly ? 'anual' : 'mensual'} · proxima renovacion ${subscription.currentPeriodEnd}`}
      actions={<StatusBadge status={subscription.status} />}
    >
      {/* ---------- Consumo del plan (RF-027) ---------- */}
      <div className="card card-pad usage-card">
        <div className="usage-card-head">
          <div>
            <div className="h2">Consumo del plan actual</div>
            <p className="sub" style={{ marginTop: 2 }}>
              Periodo {subscription.currentPeriodStart} — {subscription.currentPeriodEnd}
            </p>
          </div>
        </div>
        <div className="usage-grid">
          <UsageBar label="Repositorios conectados" used={planUsage.repositories.used} limit={planUsage.repositories.limit} />
          <UsageBar label="Miembros de la organizacion" used={planUsage.members.used} limit={planUsage.members.limit} />
        </div>
        <p className="sub" style={{ fontSize: 11.5 }}>
          Al alcanzar un limite, el sistema bloquea la accion y muestra un mensaje de upgrade.
        </p>
      </div>

      {/* ---------- Selector de ciclo ---------- */}
      <div className="cycle-row">
        <span className="h3">Ciclo de facturacion</span>
        <div className="cycle-switch">
          <button
            className={'cycle-btn' + (!yearly ? ' is-active' : '')}
            onClick={() => setCycle('MONTHLY')}
          >
            Mensual
          </button>
          <button
            className={'cycle-btn' + (yearly ? ' is-active' : '')}
            onClick={() => setCycle('YEARLY')}
          >
            Anual
            <span className="cycle-save">−15%</span>
          </button>
        </div>
      </div>

      {/* ---------- Planes ---------- */}
      <div className="plan-grid">
        {plans.map((p) => {
          const isCurrent = p.id === subscription.planId;
          const price = priceOf(p);

          return (
            <div key={p.id} className={'plan-card' + (isCurrent ? ' is-current' : '')}>
              {isCurrent && <div className="plan-ribbon">Plan actual</div>}

              <div className="plan-body">
                <div className="plan-name">{p.name}</div>
                <p className="plan-tagline">{p.tagline}</p>

                <div className="plan-price">
                  {price === null ? (
                    <span className="plan-price-custom">A medida</span>
                  ) : (
                    <>
                      <span className="plan-currency">$</span>
                      <span className="plan-amount">{price}</span>
                      <span className="plan-period">/mes</span>
                    </>
                  )}
                </div>
                {yearly && p.priceYearly > 0 && (
                  <p className="plan-billed">Facturado ${p.priceYearly} al ano</p>
                )}
                {price === null && <p className="plan-billed">Contactar al equipo comercial</p>}

                <div className="plan-limits">
                  <span>{p.maxRepositories ?? '∞'} {p.maxRepositories === 1 ? 'repositorio' : 'repositorios'}</span>
                  <span className="plan-limits-dot">·</span>
                  <span>{p.maxMembers ?? '∞'} {p.maxMembers === 1 ? 'miembro' : 'miembros'}</span>
                </div>

                <ul className="plan-features">
                  {p.features.map((f) => (
                    <li key={f}>
                      <Check size={14} strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="plan-action">
                {isCurrent ? (
                  <button className="btn btn-secondary btn-block" disabled>Plan activo</button>
                ) : (
                  <button className={'btn btn-block ' + (p.id === 'ENTERPRISE' ? 'btn-secondary' : 'btn-primary')}>
                    {p.id === 'ENTERPRISE' ? 'Contactar ventas' : 'Cambiar a este plan'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- Metodo de pago ---------- */}
      <div className="pay-grid">
        <div className="card card-pad">
          <div className="row gap-8" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
            <div className="h2">Metodo de pago</div>
            <span className="badge badge-brand"><Lock size={11} strokeWidth={2.6} />Tokenizado</span>
          </div>

          <div className="pay-method">
            <div className="pay-card-icon"><CreditCard size={19} strokeWidth={2} /></div>
            <div className="grow">
              <div className="pay-number mono">{subscription.paymentMethodMasked}</div>
              <div className="sub" style={{ fontSize: 11.5 }}>
                {subscription.paymentMethodBrand} · vence {subscription.paymentMethodExpiry}
              </div>
            </div>
            <button className="btn btn-secondary btn-sm">
              Actualizar
              <ExternalLink size={13} />
            </button>
          </div>

        </div>

        <div className="card card-pad pay-side">
          <div className="h2">Suscripcion</div>

          <dl className="sub-list">
            <div><dt>Estado</dt><dd><StatusBadge status={subscription.status} /></dd></div>
            <div><dt>Plan</dt><dd className="mono">{subscription.planId}</dd></div>
            <div><dt>Ciclo</dt><dd className="mono">{subscription.billingCycle}</dd></div>
            <div><dt>Periodo actual</dt><dd>{subscription.currentPeriodStart} — {subscription.currentPeriodEnd}</dd></div>
          </dl>

          <button className="btn btn-secondary btn-block" onClick={() => navigate('/pagos')}>
            <Receipt size={15} />
            Ver historial de pagos
          </button>

          <hr className="divider" style={{ margin: '4px 0' }} />

          <button className="btn btn-danger btn-block">Cancelar suscripcion</button>
          <p className="sub" style={{ fontSize: 11, textAlign: 'center' }}>
            Conservas el acceso hasta {subscription.currentPeriodEnd}.
          </p>
        </div>
      </div>
    </Page>
  );
}
