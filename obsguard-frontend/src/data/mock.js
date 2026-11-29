/* ============================================================
   ObsGuard — Capa de datos 100% mockeada
   Sin backend, sin red. Cada objeto refleja la forma real de
   su tabla en PostgreSQL (ver ObsGuard_BaseDeDatos_Final.docx)
   para que el prototipo sea sustituible por la API REST sin
   cambiar los componentes.
   ============================================================ */

/* ---------- users ---------- */
export const currentUser = {
  id: 1,
  email: 'antonio@acmecorp.io',
  name: 'Antonio Del Rosario',
  initials: 'AD',
  githubUser: 'adelrosario',
  githubConnected: true,
  role: 'OWNER', // OWNER ve Facturacion (RF-023). VIEWER | DEV | ADMIN | OWNER
};

/* ---------- organizations ---------- */
export const organization = {
  id: 1,
  name: 'Acme Corp',
  ownerId: 1,
  createdAt: '2026-05-15T09:00:00',
};

/* ---------- repositories ---------- */
export const repositories = [
  { id: 1, githubRepoId: 84213991, name: 'payments-service', fullName: 'acme-corp/payments-service', orgId: 1, branch: 'main' },
  { id: 2, githubRepoId: 84214882, name: 'auth-gateway',     fullName: 'acme-corp/auth-gateway',     orgId: 1, branch: 'main' },
  { id: 3, githubRepoId: 84215104, name: 'notification-api', fullName: 'acme-corp/notification-api', orgId: 1, branch: 'develop' },
];

export const activeRepo = repositories[0];

/* Repos devueltos por GET /user/repos (IF-02) en la pantalla de conexion */
export const githubRepos = [
  { id: 84213991, fullName: 'acme-corp/payments-service', language: 'Java', private: true,  updated: 'hace 2 horas',  stars: 12, connected: true  },
  { id: 84214882, fullName: 'acme-corp/auth-gateway',     language: 'Java', private: true,  updated: 'hace 1 dia',    stars: 8,  connected: true  },
  { id: 84215104, fullName: 'acme-corp/notification-api', language: 'Java', private: true,  updated: 'hace 3 dias',   stars: 4,  connected: true  },
  { id: 84216770, fullName: 'acme-corp/inventory-core',   language: 'Java', private: false, updated: 'hace 5 dias',   stars: 31, connected: false },
  { id: 84217231, fullName: 'acme-corp/legacy-billing',   language: 'Java', private: true,  updated: 'hace 2 semanas',stars: 2,  connected: false },
  { id: 84218009, fullName: 'adelrosario/spring-labs',    language: 'Java', private: false, updated: 'hace 1 mes',    stars: 47, connected: false },
];

/* Permisos que ObsGuard solicita en el consent de OAuth (IF-01) */
export const oauthScopes = [
  { label: 'Leer lista de repositorios',                 detail: 'GET /user/repos',                        required: true },
  { label: 'Descargar codigo fuente',                    detail: 'Temporal — nunca persistido (Ley 172-13)', required: true },
  { label: 'Crear Check Runs en Pull Requests',          detail: 'GitHub Checks API (IF-04)',              required: true },
  { label: 'Recibir eventos de Webhook',                 detail: 'push, pull_request (IF-03)',             required: true },
];

/* ---------- rules — catalogo del Rule Engine (RF-007 a RF-014) ---------- */
export const rules = {
  'OBS-001': { id: 'OBS-001', name: 'Catch vacio sin logging',        defaultSeverity: 'CRITICAL', category: 'logging',  active: true, description: 'Bloques catch(Exception e) {} sin ningun statement de logging.' },
  'OBS-002': { id: 'OBS-002', name: 'Dato sensible en log',           defaultSeverity: 'CRITICAL', category: 'security', active: true, description: "Llamadas a logger.* con variables cuyo nombre contiene 'password', 'token', 'secret', 'key' o 'credential'." },
  'OBS-003': { id: 'OBS-003', name: 'Endpoint sin trazabilidad',      defaultSeverity: 'WARNING',  category: 'tracing',  active: true, description: 'Metodos @GetMapping/@PostMapping/@PutMapping/@DeleteMapping sin referencia a traceId o correlationId.' },
  'OBS-004': { id: 'OBS-004', name: 'Log sin contexto',               defaultSeverity: 'WARNING',  category: 'logging',  active: true, description: 'logger.error() o logger.warn() cuyo unico argumento es un string literal sin variables de contexto.' },
  'OBS-005': { id: 'OBS-005', name: 'Componente sin Logger',          defaultSeverity: 'INFO',     category: 'logging',  active: true, description: 'Clases @Service, @Component o @Repository que no declaran un campo Logger.' },
  'OBS-006': { id: 'OBS-006', name: 'Excepcion registrada como info', defaultSeverity: 'INFO',     category: 'logging',  active: true, description: 'Uso de logger.info() para registrar excepciones dentro de un catch de Exception.' },
  'OBS-007': { id: 'OBS-007', name: 'Excepcion tragada',              defaultSeverity: 'WARNING',  category: 'logging',  active: true, description: 'Bloques catch que capturan una Exception sin relanzarla ni propagarla al nivel superior.' },
  'OBS-008': { id: 'OBS-008', name: 'Endpoint sin log de entrada',    defaultSeverity: 'INFO',     category: 'tracing',  active: true, description: 'Endpoints REST sin logger.info/debug al inicio del metodo.' },
};

/* ---------- findings — la severidad se resuelve via JOIN con rules ----------
   El conjunto satisface RF-015 para el analisis #101:
   2 CRITICAL + 3 WARNING + 4 INFO  →  100 − 20 − 9 − 4 = 67                */
export const findings = [
  { id: 1, analysisId: 101, ruleId: 'OBS-002', filePath: 'src/main/java/com/acme/auth/AuthController.java',       lineNumber: 84,  message: "Log incluye variable con nombre 'token'",          suggestion: 'Reemplaza el valor por un placeholder o aplica masking antes de registrarlo: logger.info("auth ok para user={}", userId).' },
  { id: 2, analysisId: 101, ruleId: 'OBS-001', filePath: 'src/main/java/com/acme/payment/PaymentService.java',    lineNumber: 142, message: 'catch(Exception e) {} vacio sin logging',          suggestion: 'Registra la excepcion con contexto: logger.error("fallo al procesar pago id={}", paymentId, e).' },
  { id: 3, analysisId: 101, ruleId: 'OBS-003', filePath: 'src/main/java/com/acme/payment/PaymentController.java', lineNumber: 29,  message: '@PostMapping sin traceId ni correlationId',        suggestion: 'Propaga el correlationId desde el header e inyectalo al MDC al inicio del metodo.' },
  { id: 4, analysisId: 101, ruleId: 'OBS-007', filePath: 'src/main/java/com/acme/payment/RefundHandler.java',     lineNumber: 66,  message: 'catch de Exception sin relanzar ni propagar',     suggestion: 'Relanza como excepcion de dominio o documenta explicitamente por que se suprime.' },
  { id: 5, analysisId: 101, ruleId: 'OBS-004', filePath: 'src/main/java/com/acme/payment/WebhookListener.java',   lineNumber: 51,  message: 'logger.error() con string literal sin contexto',  suggestion: 'Agrega las variables relevantes: logger.error("webhook invalido evento={} origen={}", type, source).' },
  { id: 6, analysisId: 101, ruleId: 'OBS-005', filePath: 'src/main/java/com/acme/pricing/PricingService.java',    lineNumber: null,message: '@Service sin campo Logger declarado',              suggestion: 'Declara private static final Logger logger = LoggerFactory.getLogger(PricingService.class).' },
  { id: 7, analysisId: 101, ruleId: 'OBS-006', filePath: 'src/main/java/com/acme/ledger/LedgerService.java',      lineNumber: 118, message: 'logger.info() usado para registrar una excepcion', suggestion: 'Usa logger.error() y pasa la excepcion como ultimo argumento para conservar el stack trace.' },
  { id: 8, analysisId: 101, ruleId: 'OBS-008', filePath: 'src/main/java/com/acme/invoice/InvoiceController.java', lineNumber: 22,  message: 'Endpoint REST sin log de entrada',                 suggestion: 'Agrega logger.debug("GET /invoices params={}", params) al inicio del metodo.' },
  { id: 9, analysisId: 101, ruleId: 'OBS-005', filePath: 'src/main/java/com/acme/notify/EmailSender.java',        lineNumber: null,message: '@Component sin campo Logger declarado',            suggestion: 'Declara un Logger estatico final por clase siguiendo la convencion del proyecto.' },
];

/* ---------- analyses ----------
   Los conteos por severidad de cada fila reproducen exactamente su score
   bajo la formula RF-015 (ver computeScore al final del archivo).        */
export const analyses = [
  { id: 101, repoId: 1, status: 'COMPLETED', score: 67, triggeredBy: 'Manual',            triggeredByUser: 'Antonio Del Rosario', date: '09 Jul 2026, 14:02', critical: 2, warning: 3, info: 4, linesAnalyzed: 8214, durationSec: 41 },
  { id: 100, repoId: 1, status: 'COMPLETED', score: 72, triggeredBy: 'PR #128 (webhook)', triggeredByUser: null,                  date: '02 Jul 2026, 09:41', critical: 2, warning: 2, info: 2, linesAnalyzed: 1120, durationSec: 12 },
  { id: 99,  repoId: 1, status: 'COMPLETED', score: 58, triggeredBy: 'Manual',            triggeredByUser: 'Guillermo Pacanins',  date: '25 Jun 2026, 18:15', critical: 3, warning: 3, info: 3, linesAnalyzed: 8102, durationSec: 44 },
  { id: 98,  repoId: 1, status: 'FAILED',    score: null,triggeredBy: 'PR #119 (webhook)', triggeredByUser: null,                 date: '18 Jun 2026, 11:30', critical: null, warning: null, info: null, linesAnalyzed: null, durationSec: null, error: 'analysis_failed — timeout al clonar el repositorio (RP-02 excedido)' },
  { id: 97,  repoId: 1, status: 'COMPLETED', score: 45, triggeredBy: 'Manual',            triggeredByUser: 'Antonio Del Rosario', date: '10 Jun 2026, 08:05', critical: 4, warning: 4, info: 3, linesAnalyzed: 7890, durationSec: 39 },
  { id: 96,  repoId: 1, status: 'COMPLETED', score: 38, triggeredBy: 'Manual',            triggeredByUser: 'Antonio Del Rosario', date: '02 Jun 2026, 16:20', critical: 5, warning: 3, info: 3, linesAnalyzed: 7640, durationSec: 37 },
];

export const currentAnalysis = analyses[0];

/* Serie para el grafico de tendencia (CU-05) — cronologica ascendente */
export const scoreTrend = [
  { fecha: '02 Jun', score: 38, criticos: 5 },
  { fecha: '10 Jun', score: 45, criticos: 4 },
  { fecha: '25 Jun', score: 58, criticos: 3 },
  { fecha: '02 Jul', score: 72, criticos: 2 },
  { fecha: '09 Jul', score: 67, criticos: 2 },
];

/* ---------- webhook_configs + webhook_events ---------- */
export const webhookConfig = {
  id: 1,
  repoId: 1,
  webhookId: 442118907,
  endpoint: 'https://api.obsguard.dev/webhook/github',
  secretMasked: '••••••••••••••••••••••••',
  active: true,
  analyzePullRequests: true,  // RF-017
  blockMergeOnCritical: true, // RF-020
  commentSummary: true,       // RF-019
  events: ['pull_request.opened', 'pull_request.synchronize'],
};

/* Pasos de la simulacion del flujo CI/CD mostrada al pie de la pantalla */
export const cicdFlow = [
  { title: 'PR abierto en GitHub',   detail: 'evento pull_request.opened', req: 'IF-03' },
  { title: 'Webhook recibido',       detail: 'valida firma HMAC-SHA256',   req: 'RF-017' },
  { title: 'Analiza solo el diff',   detail: 'unicamente archivos .java',  req: 'RF-018' },
  { title: 'Comentario + Check Run', detail: 'success / failure',          req: 'RF-019 · RF-020' },
];

/* ---------- reports ---------- */
export const reports = [
  { id: 1, analysisId: 100, format: 'PDF', date: '02 Jul 2026', score: 72, generatedBy: 'Antonio Del Rosario', size: '248 KB' },
  { id: 2, analysisId: 99,  format: 'CSV', date: '25 Jun 2026', score: 58, generatedBy: 'Guillermo Pacanins',  size: '14 KB'  },
  { id: 3, analysisId: 97,  format: 'PDF', date: '10 Jun 2026', score: 45, generatedBy: 'Antonio Del Rosario', size: '231 KB' },
];

/* ---------- plans + plan_features ---------- */
export const plans = [
  {
    id: 'FREE', name: 'Free', priceMonthly: 0, priceYearly: 0,
    maxRepositories: 3, maxMembers: 1,
    tagline: 'Para probar ObsGuard en un proyecto personal.',
    features: ['Analisis AST bajo demanda', '8 reglas de observabilidad', 'Score 0-100', 'Historial de 30 dias'],
  },
  {
    id: 'PRO', name: 'Pro', priceMonthly: 29, priceYearly: 296,
    maxRepositories: 15, maxMembers: 10,
    tagline: 'Para equipos que despliegan a produccion cada semana.',
    features: ['Todo lo de Free', 'Analisis automatico en Pull Requests', 'Bloqueo de merge por hallazgos criticos', 'Reportes PDF y CSV', 'Historial de 90 dias'],
  },
  {
    id: 'ENTERPRISE', name: 'Enterprise', priceMonthly: null, priceYearly: null,
    maxRepositories: null, maxMembers: null,
    tagline: 'Para organizaciones con requisitos de cumplimiento.',
    features: ['Todo lo de Pro', 'Repositorios ilimitados', 'Miembros ilimitados', 'Reglas personalizadas', 'Soporte prioritario con SLA'],
  },
];

/* ---------- subscriptions ---------- */
export const subscription = {
  id: 1,
  orgId: 1,
  planId: 'PRO',
  status: 'ACTIVE', // TRIALING | ACTIVE | PAST_DUE | CANCELLED
  billingCycle: 'MONTHLY',
  currentPeriodStart: '15 Ago 2026',
  currentPeriodEnd: '15 Sep 2026',
  paymentMethodMasked: '•••• •••• •••• 4242',
  paymentMethodBrand: 'Visa',
  paymentMethodExpiry: '09 / 2028',
};

/* Consumo actual contra los limites del plan (RF-027) */
export const planUsage = {
  repositories: { used: 3, limit: 15 },
  members:      { used: 4, limit: 10 },
};

/* ---------- payments ---------- */
export const payments = [
  { id: 5, subscriptionId: 1, amount: 29.0, currency: 'USD', status: 'SUCCEEDED', paymentMethod: '•••• 4242', externalTransactionId: 'txn_8f2a1c9e0b', paidAt: '15 Ago 2026' },
  { id: 4, subscriptionId: 1, amount: 29.0, currency: 'USD', status: 'SUCCEEDED', paymentMethod: '•••• 4242', externalTransactionId: 'txn_7d1b0a8f2c', paidAt: '15 Jul 2026' },
  { id: 3, subscriptionId: 1, amount: 29.0, currency: 'USD', status: 'FAILED',    paymentMethod: '•••• 4242', externalTransactionId: 'txn_6c0a9e7d1b', paidAt: '15 Jun 2026' },
  { id: 2, subscriptionId: 1, amount: 29.0, currency: 'USD', status: 'SUCCEEDED', paymentMethod: '•••• 4242', externalTransactionId: 'txn_6c0a9e7d1c', paidAt: '15 Jun 2026' },
  { id: 1, subscriptionId: 1, amount: 0.0,  currency: 'USD', status: 'SUCCEEDED', paymentMethod: '— (plan FREE)', externalTransactionId: '—', paidAt: '15 May 2026' },
];

/* ---------- Helpers de presentacion ---------- */

/** Severidad de un hallazgo, resuelta desde el catalogo `rules` (no desde findings). */
export const severityOf = (finding) => rules[finding.ruleId].defaultSeverity;

export const severityLabel = {
  CRITICAL: 'CRITICO',
  WARNING: 'WARNING',
  INFO: 'INFO',
};

/** Clasificacion cualitativa del score, usada por el anillo del dashboard. */
export function scoreBand(score) {
  if (score >= 80) return { label: 'Saludable',  color: 'var(--ok)' };
  if (score >= 60) return { label: 'Aceptable',  color: 'var(--og-mid-blue)' };
  if (score >= 40) return { label: 'En riesgo',  color: 'var(--sev-warning)' };
  return { label: 'Critico', color: 'var(--sev-critical)' };
}

/** RF-015 — Score = 100 − (criticos×10) − (warnings×3) − (infos×1), minimo 0. */
export function computeScore({ critical, warning, info }) {
  return Math.max(0, 100 - critical * 10 - warning * 3 - info * 1);
}
