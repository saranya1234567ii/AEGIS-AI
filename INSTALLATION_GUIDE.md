# AEGIS AI — Installation & Local Development Guide

## Software Requirements
- **Java 21 LTS** (`JAVA_HOME` pointing to JDK 21)
- **Apache Maven 3.9+**
- **Python 3.11+**
- **Node.js 20+ / 22+** & **npm**
- **MySQL 8.0**

## 1. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your local MySQL password and a 32+ char JWT_SECRET
```

## 2. Start MySQL 8.0
Ensure MySQL 8.0 is running on `localhost:3306`. Flyway automatically creates/migrates `aegis_ai` tables and seed data on Spring Boot startup (`createDatabaseIfNotExist=true`).

## 3. Start Python AI/ML Service (`:8000`)
```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
python -m app.train_models
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## 4. Start Spring Boot Backend (`:8080`)
```bash
cd backend
mvn spring-boot:run
```

## 5. Start React Frontend (`:5173`)
```bash
cd frontend
npm install
npm run dev
```

## Default Seeded Accounts (Local Development Only)
- `admin` / `Aegis@2026!` (`ADMIN`)
- `manager` / `Manager@2026!` (`DISASTER_MANAGER`)
- `responder` / `Responder@2026!` (`RESPONDER`)
- `citizen` / `Citizen@2026!` (`NORMAL_USER`)
