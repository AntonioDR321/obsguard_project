-- =============================================================
--  ObsGuard — DDL PostgreSQL  (v2.2, Septiembre 2026)
--  23 tablas · 5 dominios: Catálogos, Núcleo, Detalle,
--  Facturación, Sistema y Auditoría
-- =============================================================

-- Ejecutar como: psql -U postgres -d obsguard -f obsguard_schema.sql

BEGIN;

-- =============================================================
--  DOMINIO 1: CATÁLOGOS
--  Tablas de referencia (lookup) compartidas por todo el modelo
-- =============================================================

CREATE TABLE codigo_estado (
    id          SERIAL      PRIMARY KEY,
    codigo      VARCHAR(20) UNIQUE NOT NULL,  -- 'ACTIVO','INACTIVO','BAJA','REVISIÓN'
    descripcion VARCHAR(120)
);

CREATE TABLE analysis_statuses (
    id          SERIAL      PRIMARY KEY,
    code        VARCHAR(20) UNIQUE NOT NULL,  -- PENDING | RUNNING | COMPLETED | FAILED
    description VARCHAR(120)
);

CREATE TABLE severity_levels (
    id          SERIAL      PRIMARY KEY,
    code        VARCHAR(20) UNIQUE NOT NULL,  -- CRITICAL | WARNING | INFO
    description VARCHAR(120),
    weight      SMALLINT    NOT NULL           -- 10 | 3 | 1 (factor en RF-015)
);

CREATE TABLE rule_categories (
    id          SERIAL      PRIMARY KEY,
    name        VARCHAR(50) UNIQUE NOT NULL,  -- 'logging' | 'security' | 'tracing'
    description VARCHAR(200)
);


-- =============================================================
--  DOMINIO 2: NÚCLEO — Identidad y organización
-- =============================================================

CREATE TABLE users (
    id                   SERIAL       PRIMARY KEY,
    email                VARCHAR(255) UNIQUE NOT NULL,
    password_hash        VARCHAR(255) NOT NULL,
    github_token_encrypted TEXT,                       -- AES-256, NULLABLE
    status_id            INTEGER      NOT NULL REFERENCES codigo_estado(id),
    created_at           TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE organizations (
    id          SERIAL       PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    description TEXT,
    owner_id    INTEGER      NOT NULL REFERENCES users(id),
    status_id   INTEGER      NOT NULL REFERENCES codigo_estado(id),
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE org_members (
    id      SERIAL      PRIMARY KEY,
    org_id  INTEGER     NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id INTEGER     NOT NULL REFERENCES users(id)        ON DELETE CASCADE,
    role    VARCHAR(10) NOT NULL CHECK (role IN ('VIEWER','DEV','ADMIN')),
    UNIQUE (org_id, user_id)
);


-- =============================================================
--  DOMINIO 2: NÚCLEO — Repositorios y webhooks
-- =============================================================

CREATE TABLE repositories (
    id             SERIAL       PRIMARY KEY,
    github_repo_id INTEGER      UNIQUE NOT NULL,
    name           VARCHAR(120) NOT NULL,
    full_name      VARCHAR(255) NOT NULL,
    org_id         INTEGER      NOT NULL REFERENCES organizations(id),
    branch         VARCHAR(120) NOT NULL DEFAULT 'main',
    status_id      INTEGER      NOT NULL REFERENCES codigo_estado(id)
);

CREATE TABLE webhook_configs (
    id          SERIAL       PRIMARY KEY,
    repo_id     INTEGER      NOT NULL UNIQUE REFERENCES repositories(id),
    webhook_id  INTEGER,                   -- ID del webhook en GitHub
    secret_hash VARCHAR(255) NOT NULL,     -- HMAC-SHA256
    active      BOOLEAN      NOT NULL DEFAULT TRUE
);


-- =============================================================
--  DOMINIO 2: NÚCLEO — Rule Engine
-- =============================================================

CREATE TABLE rules (
    id          VARCHAR(10)  PRIMARY KEY,  -- 'OBS-001' … 'OBS-008'
    name        VARCHAR(120) NOT NULL,
    description TEXT         NOT NULL,
    severity_id INTEGER      NOT NULL REFERENCES severity_levels(id),
    category_id INTEGER      NOT NULL REFERENCES rule_categories(id),
    active      BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE suggestions (
    id      SERIAL      PRIMARY KEY,
    rule_id VARCHAR(10) NOT NULL REFERENCES rules(id),
    message TEXT        NOT NULL
);


-- =============================================================
--  DOMINIO 2: NÚCLEO — Análisis y hallazgos
-- =============================================================

CREATE TABLE analyses (
    id           SERIAL    PRIMARY KEY,
    repo_id      INTEGER   NOT NULL REFERENCES repositories(id),
    status_id    INTEGER   NOT NULL REFERENCES analysis_statuses(id),
    score        SMALLINT  CHECK (score BETWEEN 0 AND 100),  -- NULL si FAILED
    triggered_by INTEGER   REFERENCES users(id),             -- NULL si webhook
    started_at   TIMESTAMP NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE TABLE findings (
    id            SERIAL      PRIMARY KEY,
    analysis_id   INTEGER     NOT NULL REFERENCES analyses(id)   ON DELETE CASCADE,
    rule_id       VARCHAR(10) NOT NULL REFERENCES rules(id),
    file_path     VARCHAR(500),
    line_number   SMALLINT,
    message       TEXT        NOT NULL,
    suggestion_id INTEGER     REFERENCES suggestions(id)
);


-- =============================================================
--  DOMINIO 3: FACTURACIÓN
-- =============================================================

CREATE TABLE plans (
    id               VARCHAR(20) PRIMARY KEY,  -- 'FREE' | 'PRO' | 'ENTERPRISE'
    name             VARCHAR(50) NOT NULL,
    price            DECIMAL(10,2),             -- NULL = contactar ventas
    billing_frequency VARCHAR(10) CHECK (billing_frequency IN ('MONTHLY','YEARLY')),
    max_repositories SMALLINT,                  -- NULL = ilimitado
    max_members      SMALLINT,                  -- NULL = ilimitado
    active           BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE subscriptions (
    id                   SERIAL       PRIMARY KEY,
    org_id               INTEGER      NOT NULL UNIQUE REFERENCES organizations(id),
    plan_id              VARCHAR(20)  NOT NULL REFERENCES plans(id),
    status               VARCHAR(15)  NOT NULL CHECK (status IN ('TRIALING','ACTIVE','PAST_DUE','CANCELLED')),
    billing_cycle        VARCHAR(10)  NOT NULL CHECK (billing_cycle IN ('MONTHLY','YEARLY')),
    current_period_start TIMESTAMP    NOT NULL,
    current_period_end   TIMESTAMP    NOT NULL,
    created_at           TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE payments (
    id                      SERIAL       PRIMARY KEY,
    subscription_id         INTEGER      NOT NULL REFERENCES subscriptions(id),
    amount                  DECIMAL(10,2) NOT NULL,
    currency                CHAR(3)      NOT NULL DEFAULT 'USD',
    status                  VARCHAR(15)  NOT NULL CHECK (status IN ('SUCCEEDED','FAILED','PENDING','REFUNDED')),
    payment_method          VARCHAR(100),    -- tokenizado, nunca datos de tarjeta en crudo
    external_transaction_id VARCHAR(100),
    paid_at                 TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE payment_responses (
    id                   SERIAL       PRIMARY KEY,
    payment_id           INTEGER      NOT NULL REFERENCES payments(id),
    gateway_response_code VARCHAR(20),
    gateway_message      TEXT,
    raw_response         TEXT,            -- JSON crudo de la pasarela, para auditoría
    received_at          TIMESTAMP    NOT NULL DEFAULT NOW()
);


-- =============================================================
--  DOMINIO 4: DETALLE (1FN — elimina listas multivaluadas)
-- =============================================================

CREATE TABLE webhook_events (
    id                SERIAL       PRIMARY KEY,
    webhook_config_id INTEGER      NOT NULL REFERENCES webhook_configs(id) ON DELETE CASCADE,
    event_type        VARCHAR(50)  NOT NULL,  -- 'push' | 'pull_request' | 'pull_request.synchronize'
    UNIQUE (webhook_config_id, event_type)
);

CREATE TABLE plan_features (
    id           SERIAL       PRIMARY KEY,
    plan_id      VARCHAR(20)  NOT NULL REFERENCES plans(id),
    feature_name VARCHAR(100) NOT NULL,
    description  TEXT
);


-- =============================================================
--  DOMINIO 5: SISTEMA Y AUDITORÍA
-- =============================================================

CREATE TABLE audit_log (
    id          SERIAL       PRIMARY KEY,
    user_id     INTEGER      REFERENCES users(id),    -- NULLABLE (eventos de sistema)
    action      VARCHAR(50)  NOT NULL,
        -- LOGIN | GITHUB_CONNECT | ANALYSIS_EXECUTED | WEBHOOK_CONFIG_CHANGED
    entity_type VARCHAR(50),
    entity_id   INTEGER,
    metadata    TEXT,                                   -- JSON con contexto extra
    ip_address  VARCHAR(45),
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE invitations (
    id         SERIAL       PRIMARY KEY,
    org_id     INTEGER      NOT NULL REFERENCES organizations(id),
    email      VARCHAR(255) NOT NULL,
    role       VARCHAR(10)  NOT NULL CHECK (role IN ('VIEWER','DEV','ADMIN')),
    invited_by INTEGER      NOT NULL REFERENCES users(id),
    token      VARCHAR(255) UNIQUE NOT NULL,
    status     VARCHAR(10)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','ACCEPTED','EXPIRED','REVOKED')),
    expires_at TIMESTAMP    NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
    id                  SERIAL      PRIMARY KEY,
    user_id             INTEGER     NOT NULL REFERENCES users(id),
    type                VARCHAR(30) NOT NULL,
        -- ANALYSIS_COMPLETED | ANALYSIS_FAILED | INVITATION_RECEIVED
    channel             VARCHAR(10) NOT NULL CHECK (channel IN ('EMAIL','IN_APP')),
    related_entity_type VARCHAR(50),
    related_entity_id   INTEGER,
    status              VARCHAR(10) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','SENT','FAILED')),
    sent_at             TIMESTAMP,
    created_at          TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE TABLE reports (
    id           SERIAL       PRIMARY KEY,
    analysis_id  INTEGER      NOT NULL REFERENCES analyses(id),
    format       VARCHAR(5)   NOT NULL CHECK (format IN ('PDF','CSV')),
    file_path    VARCHAR(500),
    generated_by INTEGER      NOT NULL REFERENCES users(id),
    generated_at TIMESTAMP    NOT NULL DEFAULT NOW()
);


-- =============================================================
--  TABLA AUXILIAR: Refresh Tokens (RS-021 — HttpOnly cookie)
-- =============================================================

CREATE TABLE refresh_tokens (
    id          BIGSERIAL   PRIMARY KEY,
    token_hash  VARCHAR(255) UNIQUE NOT NULL,
    user_id     INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at  TIMESTAMP    NOT NULL,
    revoked     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);


-- =============================================================
--  ÍNDICES
-- =============================================================

-- Claves más consultadas en queries frecuentes
CREATE INDEX idx_analyses_repo      ON analyses(repo_id);
CREATE INDEX idx_analyses_status    ON analyses(status_id);
CREATE INDEX idx_findings_analysis  ON findings(analysis_id);
CREATE INDEX idx_findings_rule      ON findings(rule_id);
CREATE INDEX idx_audit_log_user     ON audit_log(user_id);
CREATE INDEX idx_audit_log_created  ON audit_log(created_at DESC);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_invitations_token  ON invitations(token);
CREATE INDEX idx_invitations_email  ON invitations(email);
CREATE INDEX idx_payments_sub       ON payments(subscription_id);


-- =============================================================
--  DATOS SEMILLA — Catálogos fijos
-- =============================================================

INSERT INTO codigo_estado (codigo, descripcion) VALUES
    ('ACTIVO',   'Entidad activa y operativa'),
    ('INACTIVO', 'Entidad desactivada temporalmente'),
    ('BAJA',     'Entidad dada de baja definitivamente'),
    ('REVISIÓN', 'Entidad en proceso de revisión');

INSERT INTO analysis_statuses (code, description) VALUES
    ('PENDING',   'En cola, aún no ha iniciado'),
    ('RUNNING',   'El motor está procesando el repositorio'),
    ('COMPLETED', 'Análisis finalizado con score calculado'),
    ('FAILED',    'Error irrecuperable — merge bloqueado por precaución (RF-020)');

INSERT INTO severity_levels (code, description, weight) VALUES
    ('CRITICAL', 'Hallazgo crítico — rompe la observabilidad',      10),
    ('WARNING',  'Hallazgo de advertencia — degradación potencial',   3),
    ('INFO',     'Hallazgo informativo — mejora recomendada',         1);

INSERT INTO rule_categories (name, description) VALUES
    ('logging',  'Reglas relacionadas con el uso correcto de loggers'),
    ('security', 'Reglas que detectan exposición de datos sensibles'),
    ('tracing',  'Reglas relacionadas con trazabilidad y correlación de requests');

INSERT INTO plans (id, name, price, billing_frequency, max_repositories, max_members, active) VALUES
    ('FREE',       'Free',       0.00,  'MONTHLY', 3,    1,    TRUE),
    ('PRO',        'Pro',        29.00, 'MONTHLY', 15,   10,   TRUE),
    ('ENTERPRISE', 'Enterprise', NULL,  'MONTHLY', NULL, NULL, TRUE);

INSERT INTO plan_features (plan_id, feature_name, description) VALUES
    ('FREE', 'Análisis AST bajo demanda',          'Ejecuta análisis manualmente sobre cualquier rama'),
    ('FREE', '8 reglas de observabilidad',          'OBS-001 a OBS-008 del Rule Engine'),
    ('FREE', 'Score 0-100',                         'Cálculo de score según RF-015'),
    ('FREE', 'Historial de 30 días',                'Consulta análisis de los últimos 30 días'),
    ('PRO',  'Análisis automático en Pull Requests','Ejecuta el análisis al abrir o sincronizar un PR'),
    ('PRO',  'Bloqueo de merge en críticos',        'Check Run como failure si hay hallazgos CRITICAL'),
    ('PRO',  'Reportes PDF y CSV',                  'Descarga reportes de cualquier análisis'),
    ('PRO',  'Historial de 90 días',                'Consulta análisis de los últimos 90 días'),
    ('ENTERPRISE', 'Repositorios ilimitados',       'Sin límite de repositorios conectados'),
    ('ENTERPRISE', 'Miembros ilimitados',           'Sin límite de miembros por organización'),
    ('ENTERPRISE', 'Reglas personalizadas',         'Define reglas OBS propias en el Rule Engine'),
    ('ENTERPRISE', 'Soporte prioritario con SLA',   'Tiempo de respuesta garantizado 4 h hábiles');

-- Reglas del Rule Engine (OBS-001 a OBS-008)
-- severity_id: 1=CRITICAL  2=WARNING  3=INFO
-- category_id: 1=logging   2=security  3=tracing
INSERT INTO rules (id, name, description, severity_id, category_id) VALUES
    ('OBS-001', 'Catch vacío sin logging',
        'Bloques catch(Exception e) {} sin ningún statement de logging.',
        1, 1),
    ('OBS-002', 'Dato sensible en log',
        'Llamadas a logger.* con variables cuyo nombre contiene password, token, secret, key o credential.',
        1, 2),
    ('OBS-003', 'Endpoint sin trazabilidad',
        'Métodos @GetMapping/@PostMapping/@PutMapping/@DeleteMapping sin referencia a traceId o correlationId.',
        2, 3),
    ('OBS-004', 'Log sin contexto',
        'logger.error() o logger.warn() cuyo único argumento es un string literal sin variables de contexto.',
        2, 1),
    ('OBS-005', 'Componente sin Logger',
        'Clases @Service, @Component o @Repository que no declaran un campo Logger.',
        3, 1),
    ('OBS-006', 'Excepción registrada como info',
        'Uso de logger.info() para registrar excepciones dentro de un catch de Exception.',
        3, 1),
    ('OBS-007', 'Excepción tragada',
        'Bloques catch que capturan una Exception sin relanzarla ni propagarla al nivel superior.',
        2, 1),
    ('OBS-008', 'Endpoint sin log de entrada',
        'Endpoints REST sin logger.info/debug al inicio del método.',
        3, 3);

-- Sugerencias predefinidas por regla
INSERT INTO suggestions (rule_id, message) VALUES
    ('OBS-001', 'Registra la excepción con contexto: logger.error("fallo al procesar pago id={}", paymentId, e).'),
    ('OBS-002', 'Reemplaza el valor por un placeholder o aplica masking: logger.info("auth ok para user={}", userId).'),
    ('OBS-003', 'Propaga el correlationId desde el header e inyéctalo al MDC al inicio del método.'),
    ('OBS-004', 'Agrega las variables relevantes: logger.error("webhook inválido evento={} origen={}", type, source).'),
    ('OBS-005', 'Declara private static final Logger logger = LoggerFactory.getLogger(ClaseActual.class).'),
    ('OBS-006', 'Usa logger.error() y pasa la excepción como último argumento para conservar el stack trace.'),
    ('OBS-007', 'Relanza como excepción de dominio o documenta explícitamente por qué se suprime.'),
    ('OBS-008', 'Agrega logger.debug("GET /recurso params={}", params) al inicio del método.');

COMMIT;
