# SIMORA Platform v0.4 — End-to-end testing workspace

SIMORA is an Earth Observation-first mining risk intelligence workspace built around:

**Earth Observation → Ground Context → Data Processing → Feature Extraction → Risk Engine → Composite Risk Index → Early Warning → Decision / Action**

This release makes the main dashboard workflows interactive and adds API-backed data entry, CSV import/export, site risk-input editing, persistent local records, alert acknowledgement, evidence-package export, settings, readiness status and an audit log.

## Important data status

This is a **working software test platform**, not a certified mine-safety system. Seeded site values and InSAR charts are explicitly illustrative/mock values. No live Sentinel-1, optical or commercial EO provider is connected in this release; ground values are not connected to live telemetry. Values entered as “real” are only labelled as claimed real by the user and are not independently authenticated. The weighted risk engine is a demonstration rule, not a validated predictive ML model. Do not use its scores or target 72-hour window as a substitute for mine inspections, geotechnical judgement, emergency procedures or regulator/operator decisions.

The backend does real work on user-entered records: it validates requests, recalculates the demonstration composite score, stores workspace changes in `backend/data/workspace_state.json`, records an audit log and exports CSV/JSON. Observation rows are deliberately **not silently fused into the risk score**; the source-to-feature mapping and validation rules must be defined before they can safely become model inputs.

## Requirements

- Python 3.10+ (Python 3.11/3.12 recommended)
- Node.js 20+ and npm
- VS Code

## Start the backend (Windows PowerShell)

Open a terminal in the project root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend: `http://127.0.0.1:8000`  
Interactive API docs: `http://127.0.0.1:8000/docs`  
Health: `http://127.0.0.1:8000/api/health`  
Readiness and integration gaps: `http://127.0.0.1:8000/api/readiness`

Keep this terminal open.

## Start the frontend

Open a second terminal in the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

The frontend defaults to `http://127.0.0.1:8000`. If the backend is hosted elsewhere, change `VITE_SIMORA_API_URL` in `frontend/.env` and restart Vite. Vite environment variables prefixed with `VITE_` are exposed to the browser; never place secrets there.

## Functional areas

- **Overview:** Zimbabwe map, site selection, risk index, trend chart and pipeline.
- **Mine Sites:** risk ranking, selectable site rows and decision brief navigation; sort button toggles ordering.
- **EO Intelligence:** InSAR demonstration series and EO layer status, including unavailable sources.
- **Ground Data:** rainfall, soil moisture and tailings context indicators.
- **Processing Pipeline:** all processing stages and current decision context.
- **Risk Engine:** transparent demonstration formula, drivers and thresholds.
- **Early Warnings:** open decision brief and acknowledge an alert locally. Acknowledgement does not notify an external response team.
- **Decision Brief:** evidence-oriented site summary and JSON evidence-package export.
- **Data Operations:** add observation records, import CSV, edit risk-engine input values for controlled testing, recalculate score and export the observation log.
- **System Settings:** configure demo thresholds and provider labels, inspect integration readiness and audit history.

## CSV import format

Required header:

```csv
site_id,layer,observed_at,value,unit,source
GDK-01,InSAR displacement,2026-10-09T10:00:00Z,2.4,mm,example-processing-pipeline
```

Optional columns: `data_mode`, `notes`. Use existing site IDs from the Mine Sites page. Imported data is stored as unverified observations; it is not automatically used in the risk calculation.

## API overview

- `GET /api/health`, `GET /api/readiness`
- `GET/POST /api/sites`, `GET /api/sites/{site_id}`
- `PATCH /api/sites/{site_id}/observations` — update the demonstration risk inputs and recompute the index
- `GET /api/sites/{site_id}/insar`, `/observations`, `/explain`, `/decision-brief`, `/evidence.json`
- `GET /api/alerts`, `POST /api/alerts/{alert_id}/acknowledge`
- `POST /api/risk/score`
- `GET/POST /api/observations`, `POST /api/observations/csv`
- `GET /api/metrics`, `GET/PATCH /api/settings`, `GET /api/audit`
- `GET /api/export/sites.csv`, `GET /api/export/observations.csv`

## Testing

Backend syntax check:

```powershell
cd backend
python -m py_compile main.py
```

API tests (optional development dependencies included in requirements):

```powershell
pytest -q
```

Frontend production build:

```powershell
cd frontend
npm install
npm run build
```

## Before a real mine pilot

1. Connect an actual EO catalogue/provider and persist scene IDs, acquisition times, footprints, processing versions and quality metadata.
2. Integrate a documented InSAR processing workflow and verified deformation time series for agreed site polygons.
3. Connect approved ground telemetry with calibration, units, timestamps, missing-data flags and sensor-health checks.
4. Define feature transformations and source-to-feature lineage; validate with site geotechnical engineers and historical incidents/non-incidents.
5. Replace demonstration weights with a calibrated model and publish validation metrics, uncertainty, false-alarm rates and limitations.
6. Add authentication, roles, tenant isolation, encrypted secrets, database backups, secure deployment, audit controls and alert delivery/acknowledgement workflows.
7. Run a shadow pilot before operational use. Require human review and formal approval for any safety-related action.

## v0.5 Authentication, user access and administrator controls

The workspace now requires authentication for SIMORA service endpoints. Users can self-register and sign in from the frontend. Standard accounts can access site intelligence, EO/ground layers, risk analysis, alerts, decision briefs and data operations. Administrator-only endpoints cover system settings, audit log and account management. Admins can promote/demote accounts and enable/disable users. The backend uses signed bearer tokens, salted PBKDF2-SHA256 password hashes and a 12-hour default token lifetime. Account records are stored in `backend/data/users.json` for this local build.

### Configure the first administrator (recommended)

Before starting the backend for the first time, set environment variables in PowerShell. Choose your own values; do not use example credentials in a deployed system:

```powershell
$env:SIMORA_AUTH_SECRET = (python -c "import secrets; print(secrets.token_urlsafe(48))")
$env:SIMORA_BOOTSTRAP_ADMIN_NAME = "SIMORA Administrator"
$env:SIMORA_BOOTSTRAP_ADMIN_EMAIL = "your-admin-email@company.com"
$env:SIMORA_BOOTSTRAP_ADMIN_PASSWORD = "choose-a-unique-password-of-12+-characters"
$env:SIMORA_ADMIN_INVITE_CODE = "choose-a-private-admin-invite-code"
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Bootstrap admin is created only when `users.json` does not yet exist / has no users. If you have already created accounts, configure the invite code and sign up an administrator with it, or manage roles using an existing administrator. Keep secrets in deployment environment settings, never in frontend `.env` files or source control. `backend/.env.example` lists supported settings but is documentation only; the backend does not automatically load `.env` files.

### Access roles

- **User:** can sign in and use SIMORA site, EO, ground context, pipeline, risk, alert, decision brief and data-operation services.
- **Administrator:** all user capabilities plus system settings, audit log and account administration.
- **Administrator sign-up:** requires `SIMORA_ADMIN_INVITE_CODE`; choosing “Administrator” in the signup form without a configured matching code is rejected.

### Authentication API

- `POST /api/auth/signup` — create user account (admin role requires invite code)
- `POST /api/auth/login` — authenticate and receive bearer token
- `GET /api/auth/me` — current signed-in account
- `POST /api/auth/logout` — audit logout request; client clears the token
- `GET /api/admin/users` — admin-only user list
- `PATCH /api/admin/users/{user_id}/role` — admin-only role update
- `PATCH /api/admin/users/{user_id}/active` — admin-only account enable/disable

Protected API calls require `Authorization: Bearer <token>`. `/api/health`, `/api/readiness`, login, signup and API documentation remain public. This is a local pilot authentication implementation; before public internet deployment, add HTTPS, rate limiting, password reset and email verification, stronger session revocation, database-backed transactional storage, security monitoring, backup/restore and a formal security review. A user's sign-up does not imply their organisation or mining-site access has been contractually authorised.

## Tests

Run `pytest -q` from `backend`. The suite checks authentication-required behaviour, user/admin access boundaries, login failure, risk scoring, observation ingestion, settings validation and evidence/alert workflows.
