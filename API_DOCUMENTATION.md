# AEGIS AI — REST API Documentation

## Spring Boot Backend (`http://localhost:8080/api`)

### Health
- `GET /api/health` — Returns backend, MySQL (`SELECT 1`), and Python AI service health.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register `NORMAL_USER` and receive JWT.
- `POST /api/auth/login` — Authenticate and receive JWT + user profile.
- `POST /api/auth/forgot-password` — Generate 30-minute reset token.
- `POST /api/auth/reset-password` — Confirm password reset with token.

### Locations & Live Weather
- `GET /api/locations?query=&state=` — Search or list monitored locations.
- `GET /api/weather/location/{locationId}` — Fetch live Open-Meteo weather (with stale-cache fallback on error).
- `GET /api/weather/coordinates?lat=&lon=&label=` — Fetch live weather for arbitrary coordinates.

### AI Disaster Predictions
- `POST /api/predictions` *(Authenticated)* — Run AI risk assessment (`locationId`, `category`, `inputs`) and persist result.
- `GET /api/predictions?page=0&size=20&category=` *(Authenticated)* — Paginated prediction history.

### Emergency Alerts
- `GET /api/alerts/active` — List active alerts.
- `GET /api/alerts?page=0&size=20` — Paginated alert history.
- `POST /api/alerts` *(`ADMIN`, `DISASTER_MANAGER`)* — Broadcast alert and queue notifications.
- `POST /api/alerts/{id}/acknowledge` *(Authenticated)* — Acknowledge alert.
- `PATCH /api/alerts/{id}/deactivate` *(`ADMIN`, `DISASTER_MANAGER`)* — Deactivate alert.

### Emergency Response Center
- `GET /api/emergency/contacts?category=` — Official public emergency helplines.
- `GET /api/emergency/teams` — Response teams & availability.
- `GET /api/emergency/incidents?page=0&size=20` *(Authenticated)* — List incidents.
- `POST /api/emergency/incidents` *(Authenticated)* — Report new incident.
- `POST /api/emergency/incidents/{id}/assign` *(`ADMIN`, `DISASTER_MANAGER`)* — Assign response team.
- `PATCH /api/emergency/incidents/{id}/status` *(`ADMIN`, `DISASTER_MANAGER`, `RESPONDER`)* — Update status.

### Analytics & Reports
- `GET /api/analytics/summary` — Live counts and distributions from MySQL.
- `GET /api/analytics/historical?category=` — Historical disaster records.
- `GET /api/analytics/reports/csv` *(Authenticated)* — Download CSV of stored predictions.
- `GET /api/analytics/reports/pdf` *(Authenticated)* — Download PDF report of stored predictions.

### Profile, Notifications & Admin
- `GET /api/me/profile`, `PUT /api/me/profile` *(Authenticated)*
- `GET /api/me/notifications`, `POST /api/me/notifications/{id}/read` *(Authenticated)*
- `GET /api/admin/users`, `PATCH /api/admin/users/{id}/role`, `PATCH /api/admin/users/{id}/status` *(`ADMIN`)*
- `GET /api/admin/settings`, `PATCH /api/admin/settings/{key}` *(`ADMIN`)*
- `GET /api/admin/audit-logs` *(`ADMIN`)*

## Python AI/ML Microservice (`http://localhost:8000`)
- `GET /health`
- `GET /models/metadata`
- `POST /predict/flood`
- `POST /predict/cyclone`
- `POST /predict/landslide`
- `POST /predict/heatwave`
- `POST /predict/drought`
- `POST /predict/wildfire`
- `POST /predict/extreme-rainfall`
- `POST /predict/earthquake-hazard`
