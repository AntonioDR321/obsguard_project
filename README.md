# ObsGuard

**See everything. Guard everything.**

Plataforma SaaS de Observabilidad Asistida para Equipos Java.

ObsGuard analiza la observabilidad de repositorios Java mediante AST (Abstract Syntax Tree) con JavaParser, detectando anti-patrones de logging, trazabilidad y seguridad de datos. Integrado nativamente en el flujo de Pull Requests de GitHub.

## Estructura del Proyecto

```
obsguard/
├── obsguard-backend/      # Spring Boot 3.x · Java 17
│   ├── src/
│   └── pom.xml
├── obsguard-frontend/     # React 18 · Vite · Recharts
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── database/              # Schema SQL (PostgreSQL 15)
    └── obsguard_schema.sql
```

## Stack Tecnologico

| Componente | Tecnologia |
|---|---|
| Backend | Spring Boot 3.x, Java 17, Spring Security, JPA/Hibernate |
| Frontend | React 18, Vite 5, Recharts, React Router, Lucide Icons |
| Base de Datos | PostgreSQL 15 |
| Motor de Analisis | JavaParser 3.x (AST) |
| Integracion VCS | GitHub OAuth 2.0, Webhooks, Checks API |
| Reportes | JasperReports / iText 7 (PDF), OpenCSV (CSV) |
| Contenedores | Docker + Docker Compose |

## Requisitos Previos

- **Backend:** Java 17+, Maven 3.8+
- **Frontend:** Node.js 18+, npm 9+
- **Base de Datos:** PostgreSQL 15+

## Ejecucion Local

### Backend
```bash
cd obsguard-backend
mvn spring-boot:run
```

### Frontend
```bash
cd obsguard-frontend
npm install
npm run dev
```

## Equipo

| Nombre | Matricula |
|---|---|
| Antonio Del Rosario | 1116255 |
| Guillermo Pacanins | 1114359 |

**Curso:** ING-IDS357-01 · INTEC  
**Profesor:** Ing. Edwin Felipe Lopez Jimenez  
**Trimestre:** Septiembre - Noviembre 2026
