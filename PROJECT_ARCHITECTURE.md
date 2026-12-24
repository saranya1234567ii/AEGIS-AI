# AEGIS AI — Project Architecture

## High-Level System Architecture

```
+-------------------------------------------------------------------+
|                     React 18 + Vite Frontend                      |
|  Tailwind CSS | Framer Motion | Recharts | Leaflet | Axios + JWT  |
+---------------------------------+---------------------------------+
                                  | REST / JSON (HTTPS/HTTP)
                                  v
+-------------------------------------------------------------------+
|                   Spring Boot 3.3.5 Backend                       |
|  Spring Security (JWT + RBAC + RateLimitFilter) | Spring Data JPA |
|  Flyway Migrations | OpenPDF | JavaMailSender | RestClient        |
+--------+------------------------+------------------------+--------+
         |                        |                        |
         v                        v                        v
+-----------------+    +--------------------+    +------------------+
|    MySQL 8.0    |    | Python FastAPI AI  |    | External APIs    |
| 16 Relational   |    | Scikit-learn RF    |    | Open-Meteo Live  |
| Tables + FKs    |    | 7 ML + 1 USGS API  |    | USGS Seismic API |
+-----------------+    +--------------------+    +------------------+
```

## Service Responsibilities
1. **React Frontend (`:5173`)**: Command dashboard, 14 functional pages, interactive Leaflet map, role-aware navigation, notification drawer, and error boundaries.
2. **Spring Boot Backend (`:8080`)**: Central orchestrator, JWT authentication & RBAC, MySQL persistence, Open-Meteo weather integration with stale-cache fallback, AI microservice client with deterministic fallback, alert dispatch, and PDF/CSV report generation.
3. **Python AI/ML Service (`:8000`)**: Independent FastAPI microservice hosting 7 trained Scikit-learn `RandomForestClassifier` + `StandardScaler` pipelines (`.joblib`) and live USGS earthquake catalog integration.
4. **MySQL 8.0 (`:3306`)**: Normalized relational database managed via Flyway migrations (`V1__init_schema.sql`, `V2__seed_data.sql`).
