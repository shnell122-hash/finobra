> ⚠️ **Este documento es histórico (v1.0, mayo 2026).** La versión vigente para decisiones de ejecución es [`ROADMAP-v2.md`](./ROADMAP-v2.md). Este archivo se conserva como referencia de la tesis de negocio y visión de producto de largo plazo.

# FinObra — ROADMAP Técnico y de Negocio 2026–2027

> **Versión:** 1.0 · **Fecha:** Mayo 2026  
> **Status:** Documento vivo — actualizar trimestralmente con cambios RMF/STPS/IMSS

---

## Índice

1. [Resumen Ejecutivo](#1-resumen-ejecutivo)
2. [Validación de Mercado](#2-validación-de-mercado)
3. [Correcciones y Alertas Técnicas](#3-correcciones-y-alertas-técnicas)
4. [Stack Tecnológico Definitivo](#4-stack-tecnológico-definitivo)
5. [Árbol de Agentes (MAS)](#5-árbol-de-agentes-mas)
6. [Fases de Implementación](#6-fases-de-implementación)
7. [Repositorios a Forkear](#7-repositorios-a-forkear)
8. [Hardware BOM](#8-hardware-bom)
9. [Modelo de Ingresos](#9-modelo-de-ingresos)
10. [Riesgos y Mitigaciones](#10-riesgos-y-mitigaciones)

---

## 1. Resumen Ejecutivo

FinObra es una **plataforma vertical end-to-end** para el sector construcción mexicano que cierra el loop completo:

```
Biométrico offline → Compliance REPSE/SIROC/IMSS/SAT → Nómina timbrada → Crédito de nómina
```

**La tesis de monopolio:** Si los Contratistas Generales (GC) exigen que la liberación de pagos a subcontratistas esté auditada por FinObra, todos los subcontratistas del país se integran al ecosistema. El software se vuelve el estándar legal de validación del sector.

**Diferenciador crítico** respecto a toda competencia actual (SISE/TaxSat, Focaltec, My Kontrol, Xternall, ValidX):

| Capacidad | Competencia | FinObra |
|---|---|---|
| Auditoría interna por obra + semáforos | ✗ | ✓ |
| Checklist digital QR + OCR fallback | ✗ | ✓ |
| Biométrico offline-first edge | ✗ | ✓ |
| Ciclo completo REPSE→SIROC→SAT→IMSS | ✗ | ✓ |
| Fintech (anticipo nómina, scoring propio) | ✗ | ✓ |
| Wi-Fi sensing auxiliar (conteo/safety) | ✗ | ✓ (Fase 2) |

---

## 2. Validación de Mercado

### 2.1 Números validados con investigación de mercado (Mayo 2026)

| Métrica | Valor | Fuente |
|---|---|---|
| TAM software gestión construcción global | $11.58B USD (2026) → $17.81B (2031) CAGR 8.99% | Mordor Intelligence |
| Workforce Management global | $11.90B USD (2026) → $15.38B (2033) | Coherent Market Insights |
| Wi-Fi Sensing (IEEE 802.11bf) | $1.27B USD (2024) → $8.45B (2033) CAGR 23.8% | DataIntelo |
| Empresas REPSE activas en México | ~139,000 post-depuración 2025 | STPS |
| Trabajadores construcción con IMSS | ~1.8M activos | IMSS |
| Empresas CMIC afiliadas | 8,000–9,000 | CMIC |
| IT services México | $21.28B USD (2026) → $37.28B (2030) | Industry Reports |
| Fintechs activas en México | 1,100+ | Alcor/Industry |

> **Corrección importante:** El documento original cita Wi-Fi Sensing a $1.25B→$13.78B (CAGR 30.6%). Ese número corresponde al mercado *total* de sensores inalámbricos IoT industrial, no específicamente a Wi-Fi Sensing CSI. El número correcto para Wi-Fi Sensing puro es $1.27B→$8.45B al 23.8% — igualmente atractivo y más conservador.

### 2.2 Catalizador regulatorio 2026 (CRÍTICO)

Desde **septiembre 2025** opera un sistema de verificación cruzada en tiempo real entre SAT, IMSS, INFONAVIT y STPS. En 2026 se implementaron **cancelaciones automáticas de REPSE** cuando las obligaciones no están al corriente. Esto convierte el pain point de compliance de "molestia administrativa" a **amenaza existencial para las constructoras** — el timing perfecto para FinObra.

### 2.3 SOM realista (18 meses)

```
Pilotos CMIC NL + CDMX + JAL:     500–1,000 clientes
ARR objetivo mes 18:               $1.2M–$2.5M USD
Ticket promedio PYME (mensual):    $8,500–$12,000 MXN/obra
Ticket GC (auditoría):             $25,000–$65,000 MXN/mes
```

---

## 3. Correcciones y Alertas Técnicas

> Estas son las diferencias entre la propuesta original y las recomendaciones basadas en investigación actualizada. **Leer antes de implementar.**

### 🔴 ALERTA 1 — DeepSeek para datos fiscales/laborales

El documento original propone **DeepSeek-V4 Pro** como modelo core de razonamiento normativo y fiscal. **Esto es un riesgo de compliance para datos regulados en México.**

DeepSeek es de origen chino. Usar modelos externos para procesar nóminas, datos IMSS, CURP, RFC o información fiscal puede violar la **Ley Federal de Protección de Datos Personales en Posesión de Particulares (LFPDPPP)** y las guías de la CNBV sobre soberanía de datos.

**Recomendación:** Para razonamiento normativo crítico usar **Claude Sonnet 4 / Claude Opus 4** (Anthropic, política de privacidad clara y acuerdos empresariales disponibles) o modelos locales via **Ollama + Llama 3.1** para datos altamente sensibles en nodo edge. Gemini Flash permanece válido solo para OCR/extracción estructurada, no para razonamiento sobre datos personales.

### 🔴 ALERTA 2 — CrewAI en producción

El documento menciona LangGraph + CrewAI/Megalodon. La investigación de 2026 muestra que **equipos que inician con CrewAI migran a LangGraph** cuando necesitan state management de producción:
- CrewAI no tiene checkpointing nativo para flujos largos
- No tiene control granular de comunicación agente-a-agente
- Error handling grueso inadecuado para workflows regulatorios

**Recomendación:** Usar **LangGraph exclusivamente** desde el inicio. Para prototipado rápido, CrewAI solo si el equipo no tiene experiencia con grafos — pero planificar migración desde día 1.

> "Megalodon" mencionado en la propuesta original no corresponde a un framework multi-agente verificable en 2026. Probablemente referencia informal — omitir.

### 🟡 ALERTA 3 — Neo4j en fases tempranas

Neo4j añade operaciones complejas (ACID en grafos, backup, licencia Enterprise para producción). Para fases 0–1, **PostgreSQL con JSONB** maneja perfectamente las relaciones cuadrilla→subcontratista→obra. Neo4j tiene sentido en Fase 2+ cuando el grafo de dependencias entre cientos de GCs/subcontratistas/obras sea real y grande.

**Recomendación:** Sustituir Neo4j por PostgreSQL + pgvector (extensión) hasta Fase 2.

### 🟡 ALERTA 4 — ChromaDB separado

ChromaDB como servicio separado añade overhead de infra en etapas tempranas. **pgvector** (extensión nativa de PostgreSQL) provee embeddings vectoriales directamente en la misma base de datos relacional.

**Recomendación:** ChromaDB → pgvector en Fase 0–1. Migrar a ChromaDB o Qdrant solo si los volúmenes de documentos normativos superan los 500K+.

### 🟡 ALERTA 5 — WatermelonDB vs PowerSync

Para el caso offline-first de campo (obras sin conectividad), WatermelonDB es la elección correcta por:
- Mayor control sobre lógica de sincronización personalizada
- Sin costo de servicio externo (PowerSync cobra por sync operations)
- Soporte robusto para grandes datasets en dispositivos Android de gama media (el perfil del supervisor de obra)

**PowerSync** es mejor si se quiere sync "resuelto" sin código, pero el costo y la dependencia de tercero no justifican el tradeoff en Fase 0–1.

### 🟢 VALIDADO — Wi-Fi Sensing como capa auxiliar

Correcto no usarla como sustituto del biométrico nominal. El análisis es acertado:
- **Sí usar**: conteo de ocupación por zona, detección de personas en áreas de exclusión, safety perimetral
- **No usar para**: identificación nominal, nómina, registro IMSS
- **ROI adicional**: venta de infraestructura Wi-Fi mesh completa como vertical hardware

### 🟢 VALIDADO — Arquitectura Offline-First Edge

El enfoque Raspberry Pi 5 + ZKTeco + SQLite local + sync MQTT es un diferenciador real. La investigación confirma que ningún competidor actual tiene esta capacidad. **No comprometer este pilar bajo ningún pretexto de simplificación.**

---

## 4. Stack Tecnológico Definitivo

### 4.1 Mapa de decisiones

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FINOBRA STACK                               │
├──────────────────────┬──────────────────────────────────────────────┤
│  CAPA                │  TECNOLOGÍA                                  │
├──────────────────────┼──────────────────────────────────────────────┤
│  Frontend Web        │  Next.js 15 + TypeScript + Tailwind CSS      │
│  Frontend Mobile     │  React Native (Expo) + WatermelonDB          │
│  Backend API         │  FastAPI (Python 3.12) + Asyncio             │
│  Agentes             │  LangGraph (ÚNICO orquestador de producción) │
│  DB Principal        │  PostgreSQL 16 + JSONB + pgvector            │
│  DB Grafo (Fase 2+)  │  Neo4j (dependencias GC/sub/obras)           │
│  Caché               │  Redis                                       │
│  OCR / Doc parsing   │  Gemini 1.5 Flash API                        │
│  Razonamiento IA     │  Claude Sonnet 4 (Anthropic)                 │
│  IA sensible local   │  Ollama + Llama 3.1 (edge, datos personales) │
│  Observabilidad      │  LangSmith + Prometheus + Grafana            │
│  Edge node           │  Raspberry Pi 5 (8GB) + PM2 + SQLite + MQTT │
│  Acelerador IA edge  │  Coral M.2 TPU                               │
│  Biométrico          │  ZKTeco SpeedFace V5L                        │
│  Wi-Fi Sensing       │  ESP32-S3 + firmware RuView/esp-csi (F2+)   │
│  Mesh redes          │  esp_wifi_repeater / OpenWrt mesh11sd        │
│  LoRaWAN fallback    │  Dragino LoRaWAN Gateway                     │
│  Alertas             │  WhatsApp Business API (Meta Cloud)          │
│  Pagos               │  Mercado Pago + Stripe (internacional)       │
│  Contenedores        │  Docker + Docker Compose (F0–1), K8s (F2+)  │
│  CI/CD               │  GitHub Actions                              │
│  Storage docs        │  AWS S3 o MinIO on-premise                  │
│  Auth                │  OAuth2 + JWT + FIEL (python-pkcs11)         │
└──────────────────────┴──────────────────────────────────────────────┘
```

### 4.2 Por qué este stack (justificación ejecutiva)

| Decisión | Alternativa descartada | Razón |
|---|---|---|
| LangGraph solo | CrewAI | Checkpointing, determinismo, Human-in-loop — crítico para nómina y SAT |
| Claude Sonnet 4 | DeepSeek | Soberanía de datos, LFPDPPP, acuerdos enterprise disponibles |
| pgvector | ChromaDB separado | Menos infra, misma DB, menor costo en F0–1 |
| PostgreSQL+JSONB | Neo4j early | Suficiente hasta 10K+ nodos de grafo real |
| WatermelonDB | PowerSync | Sin costo de tercero, mayor control sync offline |
| FastAPI async | Express/NestJS | El equipo ML está en Python, evita context switch |

---

## 5. Árbol de Agentes (MAS)

```
┌─────────────────────────────────────────────────────────────────────┐
│          AGENT SUPERVISOR / ROUTER (LangGraph StateGraph)           │
│          Gestiona estado, delega subtareas, HITL checkpoints        │
└─────────┬──────────────┬─────────────┬──────────────┬──────────────┘
          │              │             │              │
   ┌──────▼──────┐ ┌─────▼──────┐ ┌───▼────────┐ ┌──▼────────────┐
   │  AGENT 01   │ │  AGENT 02  │ │  AGENT 03  │ │   AGENT 04    │
   │  INTAKE &   │ │COMPLIANCE  │ │ BIOMETRIC  │ │   PAYROLL     │
   │  QR/OCR     │ │  & LEGAL   │ │   SYNC     │ │   ENGINE      │
   │             │ │            │ │            │ │               │
   │Gemini Flash │ │Claude S4 + │ │Edge crypto │ │LFT cálculo    │
   │INE/CURP/PDF │ │REPSE/SIROC │ │facial vec  │ │horas extras   │
   │→ JSON payload│ │SAT/IMSS/   │ │→ Raspberry │ │→ pre-nómina   │
   │             │ │INFONAVIT   │ │ Pi offline │ │               │
   └─────────────┘ └────────────┘ └────────────┘ └───────────────┘
                                                          │
                                              ┌───────────▼───────────┐
                                              │      AGENT 05         │
                                              │  FINTECH & RISK       │
                                              │                       │
                                              │Horas devengadas +     │
                                              │score retención +      │
                                              │riesgo subcontratista  │
                                              │→ línea anticipo nómina│
                                              └───────────────────────┘
```

### Flujo de información (Mermaid)

```mermaid
flowchart TD
    A[📱 Supervisor sube docs - App Mobile Offline] --> B[🖥️ Edge Node RPi5 + ZKTeco]
    B --> C[Agent 01: Intake & QR/OCR - Gemini Flash]
    C --> D[Agent 02: Compliance - Claude Sonnet 4]
    D --> E{Semáforo de obra}
    E -->|🟢 Completo| F[Alta en nómina activa]
    E -->|🟡 Parcial| G[Alertas WhatsApp + tareas pendientes]
    E -->|🔴 Vencido| H[Bloqueo acceso obra + notif. GC]
    F --> I[Agent 05: Payroll Engine - nómina automática jueves 10AM]
    I --> J[CFDI 4.0 timbrado SAT + dispersión bancaria]
    J --> K[Agent 06: Fintech & Risk - scoring anticipo]
    K --> L[Microcrédito nómina disponible en 24h]
    D --> M[Dashboard GC - reporte auditoría trazable]
    B --> N[Agent 04: Biometric Sync - distribución vectores faciales]
```

### Agentes por fase de implementación

| Agente | Fase 0 | Fase 1 | Fase 2 |
|---|---|---|---|
| Supervisor/Router | Stub manual | LangGraph completo | LangGraph + HITL |
| Intake & QR/OCR | Mock JSON | Gemini Flash real | + OCR fallback manual |
| Compliance & Legal | Checklist estático | SAT/IMSS API | + INFONAVIT/STPS |
| Biometric Sync | Simulado | ZKTeco real | + Wi-Fi sensing overlay |
| Payroll Engine | Cálculo manual | Automatizado + CFDI | + integración ERP |
| Fintech & Risk | No existe | Score básico | Crédito + factoraje |

---

## 6. Fases de Implementación

> Principio: **Primero lo barato y que valide el dolor. Luego escalar.**

---

### FASE 0 — Prototipo de Validación
**Duración:** 2–3 semanas · **Costo estimado:** $0–2,000 USD (infra mínima)

**Objetivo:** Demostrar ROI en 1 obra en 1 semana. Validar que el checklist + QR ahorra dinero real.

#### Qué se construye

- [ ] HTML + Tailwind frontend (sin framework)
- [ ] FastAPI backend (Python 3.12) con 5 endpoints:
  - `POST /obras/{id}/documentos` — sube documento
  - `POST /obras/{id}/qr/validate` — valida QR IMSS/SAT
  - `GET /obras/{id}/checklist` — retorna OB-001→OB-015 con estados
  - `POST /obras/{id}/checklist/{ob_id}` — marca obligación
  - `GET /obras/{id}/semaforo` — JSON con estado: verde/amarillo/rojo
- [ ] SQLite local (no PostgreSQL todavía)
- [ ] Edge sync daemon (`sync_daemon.py`) básico en Pi 5
- [ ] Mock del Agente 01 (extrae campos de PDF/imagen con regex + Gemini Flash)
- [ ] WhatsApp Business API — 1 template de alerta de vencimiento

#### Checklist de obligaciones (OB-001 → OB-015)

```
OB-001  REPSE vigente del subcontratista
OB-002  SIROC de la obra registrado
OB-003  Opinión positiva SAT (30 días)
OB-004  Opinión positiva IMSS (30 días)
OB-005  Opinión positiva INFONAVIT (30 días)
OB-006  Alta IMSS de todos los trabajadores en obra
OB-007  CFDI nómina timbrado del periodo
OB-008  SUA mensual pagado
OB-009  INE vigente de cada trabajador
OB-010  CURP validado
OB-011  Constancia situación fiscal (RFC activo)
OB-012  Contrato individual de trabajo firmado
OB-013  NOM-031-STPS constancia capacitación DC-3
OB-014  Constancia DC-4 (cuando aplica)
OB-015  Póliza de responsabilidad civil vigente
```

#### Criterio de éxito Fase 0
> **Una empresa que use el prototipo elimina al menos 1 multa o detecta 1 "trabajador fantasma" en las primeras 2 semanas.**

---

### FASE 1 — MVP Core
**Duración:** 8–12 semanas · **Costo estimado:** $5,000–15,000 USD

**Objetivo:** Primer producto con pago real. 10–20 obras en piloto.

#### Qué se construye

- [ ] **Backend:** Migrar SQLite → PostgreSQL + pgvector
- [ ] **Frontend web:** Next.js 15 + TypeScript + TailwindCSS + TanStack Table
- [ ] **Agentes LangGraph completos:** Intake (Gemini Flash) + Compliance (Claude Sonnet 4)
- [ ] **Biométrico:** Integración ZKTeco SDK + Agent 03 (sync a Pi 5)
- [ ] **Nómina:** Agent 04 Payroll Engine — cálculo automático LFT + pre-nómina
- [ ] **SAT CFDI 4.0:** Timbrado vía PAC (ej. Edicom, Facturapi)
- [ ] **Auth:** JWT + roles (admin, auditor, trabajador, GC)
- [ ] **Alertas:** WhatsApp Business API (vencimientos 90/60/30 días)
- [ ] **Deploy:** Docker Compose (1 VPS $40/mes — DigitalOcean/Contabo)
- [ ] **Observabilidad:** LangSmith tracing + logs estructurados

#### Arquitectura Fase 1

```
Internet
    │
    ├── Next.js (Vercel o VPS)
    │       └── REST → FastAPI
    │
    ├── FastAPI (VPS)
    │       ├── LangGraph (Agent Supervisor)
    │       │       ├── Agent 01 Intake (Gemini Flash API)
    │       │       ├── Agent 02 Compliance (Claude Sonnet 4 API)
    │       │       ├── Agent 03 Biometric Sync
    │       │       └── Agent 04 Payroll Engine
    │       ├── PostgreSQL + pgvector
    │       └── Redis (caché + queues)
    │
    └── Edge (por obra)
            ├── Raspberry Pi 5 + PM2
            │       ├── SQLite (local)
            │       ├── sync_daemon.py (MQTT)
            │       └── Ollama + Llama 3.1 (datos personales locales)
            └── ZKTeco SpeedFace V5L
```

#### Criterio de éxito Fase 1
> **10 obras activas, 0 multas IMSS en obras con FinObra, NPS > 8.**

---

### FASE 2 — Compliance Avanzado + Fintech
**Duración:** 3–4 meses · **Costo estimado:** $20,000–50,000 USD

**Objetivo:** Monetización fintech activa. 100+ obras. Revenue positivo.

#### Qué se construye

- [ ] **React Native + WatermelonDB:** App mobile para supervisores/trabajadores offline
- [ ] **Agentes avanzados:**
  - ICSOE (Informe de créditos de INFONAVIT — cuatrimestral)
  - SISUB (Sistema de Información de Subcontratistas — bimestral)
  - SIROC completo con validación cruzada automática
- [ ] **Agent 05 Fintech & Risk:** Scoring sobre horas devengadas + historial IMSS → línea de anticipo
- [ ] **Billetera digital:** SPEI + dispersión directa a cuentas de trabajadores
- [ ] **Wi-Fi Sensing auxiliar:** Nodos ESP32-S3 por zona de obra → conteo ocupación + safety
- [ ] **Neo4j:** Grafo de dependencias GC → subcontratistas → obras → cuadrillas
- [ ] **Kubernetes:** Migración de Docker Compose → K8s (EKS o GKE)
- [ ] **Integración ERPs:** Webhooks para Procore, SAP B1, Aspel

#### Modelo fintech habilitado en Fase 2

```
Trabajador solicita anticipo → Agent 05 evalúa:
  - Horas registradas en los últimos 30 días
  - Historial de asistencia (biométrico)
  - Antigüedad en obra
  - Estatus IMSS vigente
  → Score 0-100 → Línea de crédito = score × (salario_semanal × 0.4)
  → Dispersión en < 24 horas vía SPEI
  → Retención automática en próxima nómina
```

#### Criterio de éxito Fase 2
> **$500K MXN en anticipo de nómina colocado. CAC < 3 meses de LTV.**

---

### FASE 3 — Monopolio de Plataforma
**Duración:** 6–12 meses · **Costo estimado:** $100,000+ USD

**Objetivo:** Convertirse en el estándar legal de auditoría del sector. 500–1,000 obras. ARR $1.2M+ USD.

#### Qué se construye

- [ ] **"FinObra Audit" como cláusula contractual:** Empujar vía CMIC que los GCs exijan la auditoría FinObra como condición de liberación de pagos → todos los subs se integran automáticamente
- [ ] **Subsidio activo a subcontratistas:** Tier gratuito hasta 50 trabajadores para captura de mercado
- [ ] **Vertical hardware — redes mesh:** Infraestructura Wi-Fi completa por obra (instalación + mantenimiento) como producto adicional
- [ ] **Data layer API:** Datos agregados anonimizados para aseguradoras, fondos, bancos
- [ ] **Factoraje inverso:** GC confirma factura del subcontratista → FinObra adelanta el pago al sub cobrando spread
- [ ] **Expansión geográfica:** CMIC NL + CDMX + JAL completados → Bajío + Veracruz + LATAM fase inicial
- [ ] **Licencia fintech CNBV:** Proceso de autorización como IFPE (Institución de Fondos de Pago Electrónico) bajo Ley Fintech
- [ ] **Series A deck:** 500+ clientes, $2M+ ARR, NRR > 120%

#### Estrategia de monopolio — mecanismo exacto

```
1. GC exige → subs integrados (efecto de red de adquisición forzada)
2. Subs integrados → datos de asistencia/compliance → scoring fintech
3. Scoring fintech → crédito → trabajadores incluidos financieramente
4. Datos agregados → API para bancos/aseguradoras → revenue adicional
5. Hardware mesh → upsell por obra → margen 40%+ en hardware
                        ↓
                VENDOR LOCK-IN TOTAL
```

---

## 7. Repositorios a Forkear

### Estructura recomendada de repos

```
github.com/[org]/
├── finobra-core          ← Backend FastAPI + LangGraph (monorepo)
├── finobra-web           ← Next.js 15 frontend
├── finobra-mobile        ← React Native + WatermelonDB
├── finobra-edge          ← Raspberry Pi sync daemon + PM2 configs
├── finobra-wifi-sensing  ← Wi-Fi CSI sensing (fork de repos abajo)
└── finobra-infra         ← Docker, K8s manifests, Terraform
```

### Forks prioritarios

| Prioridad | Repositorio | Para qué | Archivos clave |
|---|---|---|---|
| 🔴 P0 | [ruvnet/RuView](https://github.com/ruvnet/RuView) | Wi-Fi sensing construcción/safety | `docs/edge-modules/security.md`, `examples/wifi_sensing_demo/`, modelos pre-entrenados HuggingFace |
| 🔴 P0 | [espressif/esp-csi](https://github.com/espressif/esp-csi) | CSI bajo nivel ESP32 | `examples/esp-radar/wifi_sensing_demo/`, `csi_data_read_parse.py` |
| 🔴 P0 | [seemoo-lab/nexmon_csi](https://github.com/seemoo-lab/nexmon_csi) | CSI en Raspberry Pi 5 | `Makefile.rpi`, `utilities/nexutil/`, issue #395 (Pi 5 tutorial) |
| 🟡 P1 | [martin-ger/esp_wifi_repeater](https://github.com/martin-ger/esp_wifi_repeater) | Mesh dinámico por obra | Firmware completo, configuraciones automesh |
| 🟡 P1 | [frappe/biometric-attendance-sync-tool](https://github.com/frappe/biometric-attendance-sync-tool) | ZKTeco → sync nómina | `biometric_attendance_sync_tool/` completo |
| 🟡 P1 | [wassim249/fastapi-langgraph-agent-production-ready-template](https://github.com/wassim249/fastapi-langgraph-agent-production-ready-template) | Template LangGraph+FastAPI prod | Todo el repo — base del backend |
| 🟢 P2 | [openNDS/mesh11sd](https://github.com/openNDS/mesh11sd) | Mesh 802.11s backbone (OpenWrt) | Config mesh para routers Fase 3 |
| 🟢 P2 | [NTUMARS/Awesome-WiFi-CSI-Sensing](https://github.com/NTUMARS/Awesome-WiFi-CSI-Sensing) | Papers y repos derivados CSI | Solo referencia, no fork |

### Dependencias Python clave

```txt
# requirements.txt — core
fastapi==0.115+
langgraph==0.3+
langchain-anthropic         # Claude Sonnet 4
google-generativeai         # Gemini Flash (OCR)
langsmith                   # observabilidad agentes
asyncpg                     # async PostgreSQL
pgvector                    # embeddings en Postgres
sqlmodel                    # ORM + Pydantic
redis[asyncio]
python-jose[cryptography]   # JWT
python-multipart            # uploads
httpx                       # async HTTP para APIs SAT/IMSS
celery[redis]               # tareas en background
pydantic-settings
```

---

## 8. Hardware BOM (Bill of Materials)

### Kit mínimo por obra (Fase 0–1)

| Componente | Modelo | Precio est. | Función |
|---|---|---|---|
| Edge Gateway | Raspberry Pi 5 (8GB) | $80 USD | Nodo edge principal, sync daemon |
| Acelerador IA | Google Coral M.2 TPU | $25 USD | Inferencia facial offline |
| Terminal biométrica | ZKTeco SpeedFace V5L | $350–450 USD | Facial + huella, anti-spoofing |
| Almacenamiento edge | MicroSD 256GB A2 | $20 USD | OS + SQLite + logs |
| UPS mini | UPS 5V/3A | $30 USD | Continuidad sin luz en obra |
| **Total kit base** | | **~$525–625 USD** | |

### Componentes adicionales Wi-Fi Sensing (Fase 2+)

| Componente | Modelo | Precio est. | Función |
|---|---|---|---|
| Sensor CSI | ESP32-S3-DevKitC | $9 USD/nodo | Conteo ocupación, detección caídas |
| Gateway LoRaWAN | Dragino LG308 | $150 USD | Zonas sin Wi-Fi (obra grande) |
| Router mesh backbone | GL.iNet GL-MT3000 (OpenWrt) | $80 USD | Mesh expandible por sector |

> **ROI hardware:** A $40,000 MXN/semana en fugas detectadas (caso de estudio documentado), el kit de $625 USD se paga en **el primer día de uso**.

---

## 9. Modelo de Ingresos

### Streams por fase

```
FASE 0–1: Validación
├── Setup fee único:             $1,999 MXN/obra
└── SaaS mensual por obra:
    ├── Tier S (≤50 trabajadores): $799 MXN/mes
    ├── Tier M (51–200):           $1,999 MXN/mes
    └── Tier L (201+):             $3,999 MXN/mes

FASE 2: Fintech activo
├── Revenue share anticipo:       1.5–2.5% del monto anticipado
├── Dispersión SPEI:              $15 MXN/transacción
├── Venta kit hardware:           $9,999–15,000 MXN/kit
└── Tier Pro (multi-agente completo): $2,999–4,999 MXN/obra/mes

FASE 3: Monopolio
├── Fee auditoría al GC:          $25,000–65,000 MXN/mes
├── Factoraje inverso spread:     1.2–2% sobre facturas confirmadas
├── Data API:                     $25,000–80,000 USD/año
├── Hardware mesh + instalación:  $25,000–120,000 MXN/proyecto
└── White-label / API B2B:        negociado por volumen
```

### Proyecciones ARR (conservadoras)

| Mes | Clientes | ARR est. | Palanca principal |
|---|---|---|---|
| 6 | 30 obras | $120K MXN/mes | SaaS básico |
| 12 | 120 obras | $1.2M MXN/mes | SaaS + hardware |
| 18 | 350 obras | $5M MXN/mes | + Fintech |
| 24 | 800 obras | $15M MXN/mes | + GC fees |
| 36 | 2,500+ obras | $50M MXN/mes | Full platform |

---

## 10. Riesgos y Mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Cambio regulatorio RMF/STPS/IMSS | Alta (anual) | Alto | Actualización trimestral del agente Compliance. Suscripción a publicaciones DOF. |
| Licencia fintech CNBV rechazada | Media | Alto | Iniciar operación bajo figura de "comisionista" de banco partner. Proceso CNBV en paralelo desde Fase 2. |
| Competidor grande replica el producto | Media | Medio | Ventaja: datos históricos + contratos CMIC + biométrico offline ya instalado. Network effects bilaterales. |
| Falsificación de identidad avanzada | Baja | Alto | Anti-spoofing en ZKTeco V5L + validación cruzada Wi-Fi sensing vs biométrico. |
| Conectividad obra interrumpida > 72h | Media | Medio | SQLite edge + PM2 autorecovery. Nómina se procesa en batch al reconectar. |
| Datos personales en nube extranjera | Media-Baja | Alto | Ollama local para datos sensibles. Claude/Gemini solo reciben payloads anonimizados (hash UUID, no nombres reales). |
| Saturación de contexto en agentes | Media | Medio | Regla: máximo 12 tools por agente. Especialización estricta de cada agente. LangSmith monitoreo activo. |

---

## Siguientes pasos inmediatos

```
SEMANA 1
├── [ ] Registrar finobra.com + finobra.mx + finobra.com.mx + @finobra redes
├── [ ] Crear organización GitHub y estructura de repos
├── [ ] Fork RuView + esp-csi + fastapi-langgraph template
└── [ ] Instalar Pi 5 + ZKTeco en oficina para desarrollo

SEMANA 2–3
├── [ ] FastAPI skeleton: 5 endpoints Fase 0
├── [ ] Checklist OB-001→OB-015 en SQLite
├── [ ] QR reader endpoint (Gemini Flash)
└── [ ] Deploy en VPS + dominio

SEMANA 4
├── [ ] Demo con primera obra (Flor Ramírez)
├── [ ] Medir: ¿cuántas multas/fugas detectadas?
└── [ ] Ajustar pricing basado en ROI real demostrado
```

---

*Documento generado con investigación de mercado actualizada a Mayo 2026.*  
*Actualizar en: Agosto 2026 (Q3), Noviembre 2026 (Q4), post-DOF de reforma fiscal.*
