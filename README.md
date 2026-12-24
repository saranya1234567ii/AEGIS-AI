# AEGIS AI — Intelligent Disaster Prediction & Emergency Response System

AEGIS AI is a full-stack, multi-service disaster monitoring, AI risk assessment, and emergency response coordination platform built with **React + Vite + Tailwind CSS**, **Java 21 Spring Boot 3**, **Python 3.11 FastAPI + Scikit-learn**, and **MySQL 8.0**.

## Core Capabilities
- **8-Category AI Risk Assessment**: Flood, Cyclone, Landslide, Heatwave, Drought, Wildfire, Extreme Rainfall (Scikit-learn `RandomForestClassifier` + physical threshold calibration), and Earthquake Seismic Hazard (live USGS Earthquake Catalog API; explicitly does not claim to predict exact time or location).
- **Live Weather Integration**: Real-time Open-Meteo API telemetry and 5-day forecasts for Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and custom coordinates, with honest stale/offline fallback indicators.
- **Interactive Geospatial Map**: Leaflet map with color-coded risk markers, filters, and click-to-inspect live weather & alert panels.
- **Emergency Alert & Response Center**: Role-based alert broadcasting (`ADMIN`, `DISASTER_MANAGER`, `RESPONDER`, `NORMAL_USER`), official Indian public helplines (`112`, `100`, `101`, `108`, `1070`, `1078`), incident reporting, and response team dispatch.
- **Analytics & Reports**: Historical disaster records with cited sources (EM-DAT, IMD, NDMA, GSI), Recharts visualizations, and real PDF/CSV exports from stored database records.
- **Security**: JWT authentication, BCrypt password hashing, RBAC (`@PreAuthorize`), rate limiting, input validation, and audit logging.

## Project Structure
- `frontend/` — React 18 + Vite + Tailwind CSS + Framer Motion + Recharts + Leaflet
- `backend/` — Java 21 Spring Boot 3.3.5 REST API + Spring Security + JPA + Flyway
- `ai-service/` — Python 3.11 FastAPI + Scikit-learn ML microservice
- `database/` — MySQL 8.0 migration scripts (`V1__init_schema.sql`, `V2__seed_data.sql`)
- `docker-compose.yml` — Containerized deployment stack

## Quick Start
See [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) and [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md).
