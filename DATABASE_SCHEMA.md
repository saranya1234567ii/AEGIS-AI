# AEGIS AI — Database Schema Documentation

Database Engine: **MySQL 8.0** (`InnoDB`, `utf8mb4_unicode_ci`)  
Migrations: `database/migrations/V1__init_schema.sql` & `V2__seed_data.sql` (also embedded in `backend/src/main/resources/db/migration/` for Flyway).

## Relational Tables (16 Tables)
1. `roles` — RBAC roles (`ADMIN`, `DISASTER_MANAGER`, `RESPONDER`, `NORMAL_USER`).
2. `users` — User accounts, BCrypt `password_hash`, `role_id` FK, lock/enable flags, password reset tokens.
3. `user_profiles` — Regional preferences (`state`, `city`, `latitude`, `longitude`) and notification channel opt-ins (`notification_email`, `notification_sms`, `notification_in_app`).
4. `locations` — Monitored cities/regions with real coordinates, elevation, population, prone categories, and baseline risk.
5. `weather_observations` — Timestamped Open-Meteo observations with `is_stale` and `source` tracking.
6. `disaster_predictions` — AI risk assessments (`risk_level`, `risk_score`, `confidence_score`, `is_simulated`, `model_name`, `data_source`, JSON inputs/factors/actions).
7. `prediction_history` — Time-series summary index of predictions for fast analytics.
8. `disaster_alerts` — Regional alerts with `source_type` (`AI_RISK_ESTIMATE`, `LIVE_OBSERVATION`, `OFFICIAL_WARNING`), acknowledgement, and expiry.
9. `emergency_contacts` — Verified official public helplines (`112`, `100`, `101`, `108`, `1070`, `1078`).
10. `response_teams` — Disaster response units (`NDRF`, `SDRF`) with status (`AVAILABLE`, `DEPLOYED`, `STANDBY`).
11. `emergency_incidents` — Reported field incidents with severity, status lifecycle (`REPORTED` -> `DISPATCHED` -> `CLOSED`), and coordinates.
12. `incident_assignments` — Join table linking `emergency_incidents` to `response_teams`.
13. `notifications` — Multi-channel delivery log (`IN_APP`, `EMAIL`, `SMS`) with honest `delivery_status` (`SENT`, `FAILED`, `NOT_CONFIGURED`).
14. `historical_disasters` — Documented past disaster events with cited public sources (`EM-DAT`, `IMD`, `NDMA`, `GSI`).
15. `system_settings` — Runtime configuration key-value store.
16. `audit_logs` — Security and operational audit trail.
