# AEGIS AI — Environment Variables Reference

Copy `.env.example` to `.env`. Never commit `.env` or secrets to Git.

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DB_HOST` | MySQL server hostname | `localhost` |
| `DB_PORT` | MySQL server port | `3306` |
| `DB_NAME` | MySQL database name | `aegis_ai` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | *(required)* |
| `SERVER_PORT` | Spring Boot HTTP port | `8080` |
| `JWT_SECRET` | HMAC-SHA256 signing key (min 32 chars) | *(required in prod)* |
| `JWT_EXPIRATION_MS` | JWT token lifetime in ms | `86400000` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173,http://localhost:3000` |
| `AI_SERVICE_URL` | Python FastAPI base URL | `http://localhost:8000` |
| `AI_REQUEST_TIMEOUT_MS` | Timeout for AI calls in ms | `10000` |
| `OPEN_METEO_BASE_URL` | Open-Meteo API base URL (free, no key) | `https://api.open-meteo.com/v1` |
| `USGS_EARTHQUAKE_API_URL` | USGS Seismic API URL (free, no key) | `https://earthquake.usgs.gov/fdsnws/event/1/query` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | Optional SMTP email credentials | *(empty = NOT_CONFIGURED)* |
| `SMS_PROVIDER`, `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_FROM_NUMBER` | Optional SMS gateway credentials | *(empty = NOT_CONFIGURED)* |
| `VITE_API_BASE_URL` | Frontend API base URL | `http://localhost:8080/api` |
