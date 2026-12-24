# AEGIS AI — Testing & Quality Assurance Report

## 1. Automated Unit & Integration Tests

### Python AI/ML Service (`ai-service/`)
- **Command**: `.venv\Scripts\python.exe -m pytest -v`
- **Result**: **5 passed, 0 failed** (26.08s)
- **Test Cases Verified**:
  1. `test_health_and_models_loaded` — Verified `/health` returns `UP` and all 7 `.joblib` models loaded.
  2. `test_models_metadata` — Verified `/models/metadata` reports accuracy >= 80% across models.
  3. `test_flood_prediction_high_and_validation` — Verified high-risk flood scoring, `is_simulated` flag, missing field `422`, and out-of-range `422` validation.
  4. `test_cyclone_landslide_heatwave_drought_wildfire_extreme_rain` — Verified all 6 remaining ML endpoints return valid `0.0–1.0` scores and risk levels.
  5. `test_earthquake_hazard` — Verified USGS seismic catalog endpoint and scientific disclaimer.

### Spring Boot Backend (`backend/`)
- **Command**: `mvn test -Dmaven.repo.local=D:\aegis-m2`
- **Result**: **Tests run: 2, Failures: 0, Errors: 0, Skipped: 0** (`BUILD SUCCESS`)
- **Test Cases Verified**:
  1. `healthEndpointReturnsUp` — Verified `/api/health` returns `200 OK` and `status: UP`.
  2. `authAndRoleBasedAccessControlWork` — Verified JWT login for `citizen` (`NORMAL_USER`) and `admin` (`ADMIN`), confirming `403 Forbidden` for `citizen` on `/api/admin/users` and `200 OK` for `admin`.

### React Frontend (`frontend/`)
- **Command**: `npm run build`
- **Result**: **Succeeded** (`vite v6.4.6`, 2,463 modules transformed, `dist/` bundle generated with 0 errors).

## 2. Live End-to-End Integration Verification
All 3 services were executed simultaneously (`:8000` FastAPI, `:8080` Spring Boot, `:5173` Vite React) and verified end-to-end:
- **Health Aggregation (`/api/health`)**: Backend `UP`, Database `UP`, Python AI `UP` (`7` models).
- **Live Open-Meteo Weather (`/api/weather/location/1`)**: Returned live Chennai telemetry (`25.4 °C`, `Partly cloudy`, `Source=Open-Meteo Live API`, `Stale=False`).
- **AI Predictions (`/api/predictions`)**:
  - Flood (`AEGIS-Flood-RF-v1`): `VERY_HIGH` (`0.7393`)
  - Earthquake (`USGS Earthquake Hazards Program API (Live Catalog)`): `LOW` (`0.12`)
- **Alerts & Incidents**: Created Alert `ID=1`, Reported Incident `ID=1` (`REPORTED`).
- **Reports Export**: CSV (`459` bytes) and PDF (`1623` bytes) generated from stored records.

## 3. Environment Note
- On the local verification machine, Windows service `MySQL80` was `Stopped` and required Administrator privileges to start, and `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe` was not present. Therefore, live E2E execution used Spring Boot's `local` profile (`H2` in `MODE=MySQL`), while `application.yml` and `database/migrations/V1__init_schema.sql` + `V2__seed_data.sql` are configured for MySQL 8.0.
