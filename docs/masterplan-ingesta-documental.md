# Masterplan — Ingesta documental FinObra (contrato v1.7)

> Orden no negociable: **SEGURIDAD → CALIDAD → COSTO**.
> Objetivo: (A) ingerir los documentos de **Vilar Kptl** (Prestador) con **Gemini Flash** para completar los `[•]` del contrato; (B) **solicitar y recibir** los documentos de **Flor Ramírez / Construcciones Ramírez** por la página, almacenándolos en **Cloudflare R2**; (C) ingerir los de Flor cuando lleguen.

## Estado / bloqueos conocidos

| Bloqueo | Impacto | Dueño |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` (klugger3.0) **sin permiso R2** (error 10000) | No se puede crear el bucket ni firmar subidas | Operador: habilitar R2 + token `Workers R2 Storage: Edit` |
| Sin `GEMINI_API_KEY` en Infisical (solo ANTHROPIC, DEEPSEEK) | No se puede transcribir con Gemini Flash | Operador: crear key en Google AI Studio → Infisical |
| Documentos de Vilar Kptl no adjuntos | Track A no puede iniciar la extracción | Operador: entregar documentos |

## Tabla de tareas

| # | Tarea → Subtareas | Owner | Razón (sec/cal/costo) | Ola ∥ (worktree?) | Deps | Verificación |
|---|---|---|---|---|---|---|
| **A1** | Recibir y organizar docs de Vilar Kptl (acta/ID, RFC/CSF, poderes, comprobante domicilio) | **TÚ** | Identidad legal + datos personales = sensible | Ola 0 | GEMINI key, docs | Archivos en carpeta cifrada/temporal, inventario |
| **A2** | Transcribir con Gemini Flash → JSON estructurado (denominación, RFC, domicilio, representante, poder/fecha) | **Sonnet** (llamada) + **TÚ** (manejo de contenido sensible) | Contenido sensible; spec claro | Ola 1 | A1 | JSON validado contra el documento fuente |
| **A3** | Normalizar/validar campos (formato RFC, CP, domicilio) | **Haiku** (bajo Sonnet) | Mecánico, determinista | Ola 1 | A2 | Regex RFC/CP OK; diff revisado |
| **A4** | Rellenar los `[•]` del Prestador en `contrato.html` | **TÚ** | Documento legal, sign-off | Ola 2 | A3 | Sin `[•]` del Prestador; lectura legal |
| **A5** | Re-deploy del contrato (`/deploy`) | **TÚ** | Prod / irreversible | Ola 2 | A4 | `/contrato` 200 con datos correctos |
| **B0** | Habilitar R2 + emitir token `Workers R2 Storage: Edit` → Infisical | **TÚ/Operador** | Credenciales / prod | Ola 0 | — | `GET /r2/buckets` → success |
| **B1** | Crear bucket `finobra-docs` + política CORS restringida a finobra.shnell.mx | **TÚ** | Credenciales / prod | Ola 1 | B0 | Bucket listado por API |
| **B2** | Diseño de subida segura browser→R2 (presigned PUT vía Pages Function/Worker con binding R2; tokens de un solo uso; validación tipo/tamaño; sin exponer llaves) | **OPUS** | Diseño de seguridad delicado | Ola 1 | — | Doc de diseño + amenazas mitigadas |
| **B3** | Implementar endpoint (Pages Function/Worker) que emite presigned URL / hace proxy a R2 | **Sonnet** | Impl con spec (B2) | Ola 2 (worktree) | B1, B2 | Sube 1 archivo de prueba a R2 |
| **B4** | Página `/documentos` (UI brutalist: lista de docs requeridos, drag&drop, progreso, confirmación) | **Sonnet** (+**Haiku** boilerplate) | Impl con spec; UI del sistema existente | Ola 2 (worktree) | B2 | Render OK; sube y confirma |
| **B5** | Review adversarial de seguridad del endpoint (auth, path traversal, tipos/límites, rate-limit, no listar bucket, no leer otros objetos) | **OPUS ×3** (voto ≥2) | Seguridad crítica | Ola 3 | B3, B4 | Cada intento de abuso rechazado |
| **B6** | Deploy + smoke test de subida real (subir prueba → verificar en R2 → no accesible sin auth) | **TÚ** (deploy) + **Haiku** (smoke) | Prod | Ola 3 | B5 | Objeto en R2; 403 sin auth |
| **B7** | Notificación al recibir documento (Telegram — `TELEGRAM_BOT_TOKEN` ya existe) | **Sonnet** | Integración acotada | Ola 3 | B3 | Mensaje de prueba recibido |
| **C1** | Al recibir docs de Flor en R2, transcribir con Gemini Flash (reusa A2) para compliance / C.P. / CSF | **Sonnet** + **TÚ** (validación) | Datos personales sensibles | Ola 4 | B6, GEMINI key | JSON validado por documento |
| **X1** | Diseño transversal de protección de datos sensibles (INE/CSF/biométricos): SSE en R2, acceso mínimo, retención, avisos de privacidad | **OPUS** (diseño) + **TÚ** (sign-off) | Sensible, cumplimiento LFPDPPP | Ola 1 | — | Checklist LFPDPPP cubierto |

## Olas

- **Ola 0 (secuencial, TÚ/operador):** A1, B0 + obtener GEMINI_API_KEY. Desbloquea todo.
- **Ola 1 (∥):** A2/A3 · B1 · B2 · X1.
- **Ola 2 (∥, worktree):** A4→A5 · B3 · B4.
- **Ola 3:** B5 (adversarial) → B6 (deploy+smoke) · B7.
- **Ola 4:** C1 (cuando lleguen docs de Flor).

## Gate de smoke tests (prueba positiva)

1. `/contrato` responde 200 y **no** contiene `[•]` del Prestador tras A5.
2. Subir un archivo de prueba desde `/documentos` → aparece listado en el bucket `finobra-docs`.
3. El objeto en R2 **no** es accesible públicamente sin autorización (403).
4. El endpoint rechaza: tipo no permitido, tamaño excedido, y peticiones sin token válido.
5. Transcripción Gemini de un documento de prueba → JSON con los campos esperados.

## Pendientes del operador (solo humano)

- [ ] **Habilitar R2** en la cuenta Cloudflare y emitir token con **`Workers R2 Storage: Edit`** → guardarlo en Infisical (path `/`, p. ej. `CLOUDFLARE_R2_TOKEN` + `R2_ACCESS_KEY_ID`/`R2_SECRET_ACCESS_KEY`).
- [ ] **Crear `GEMINI_API_KEY`** (Google AI Studio) → Infisical.
- [ ] **Entregar los documentos** de Vilar Kptl (para A1/A2).
- [ ] **Confirmar** el valor exacto del VPS Hetzner (wg-gw) y la **tarifa/hora** de tiempo adicional para el contrato.
- [ ] **Completar** los `[•]` del Cliente y de jurisdicción (RFC, domicilios, Estado/ciudad, correos, fecha de inicio).
