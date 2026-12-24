# AEGIS AI — Deployment Guide

## Option A: Docker Compose (Recommended for Production)
1. Copy `.env.example` to `.env` and set strong production values for `DB_PASSWORD` and `JWT_SECRET` (at least 32 characters).
2. Run:
   ```bash
   docker compose up --build -d
   ```
3. Services:
   - Frontend (Nginx): `http://localhost:3000`
   - Backend (Spring Boot): `http://localhost:8080`
   - AI Service (FastAPI): `http://localhost:8000`
   - MySQL 8.0: `localhost:3306`

## Option B: Bare-Metal / VM Deployment
- Build frontend (`npm run build`) and serve `frontend/dist/` via Nginx with `/api` proxied to `:8080`.
- Build backend (`mvn clean package -DskipTests`) and run `java -jar target/aegis-backend-1.0.0.jar` as a systemd/Windows service.
- Run Python AI service behind Gunicorn/Uvicorn workers on `:8000`.
- Terminate TLS (HTTPS) at Nginx/Load Balancer and restrict `CORS_ALLOWED_ORIGINS` to your production domain.
