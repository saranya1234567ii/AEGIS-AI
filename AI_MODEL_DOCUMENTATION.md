# AEGIS AI — AI/ML Model Documentation

## Overview
The Python FastAPI microservice (`ai-service/`) provides risk assessment models for 8 disaster categories.

## 1. Scikit-learn Classification Pipelines (7 Categories)
Each model uses `Pipeline([('scaler', StandardScaler()), ('clf', RandomForestClassifier(n_estimators=120, max_depth=12, random_state=42))])`, trained on 2,000 samples and evaluated on 500 stratified test samples (`80/20` split) calibrated against documented meteorological and geophysical thresholds:

| Category | Features | Calibration Reference | Test Accuracy |
| :--- | :--- | :--- | :--- |
| `FLOOD` | rainfall_mm, river_water_level_m, soil_moisture_pct, temperature_c, humidity_pct, historical_flood_count | IMD Rainfall & CWC River Flood Stage Thresholds | 81.4% |
| `CYCLONE` | wind_speed_kmh, atmospheric_pressure_hpa, rainfall_mm, humidity_pct, historical_cyclone_count | IMD Cyclonic Disturbance Wind & Pressure Scale | 85.4% |
| `LANDSLIDE` | rainfall_intensity_mm_hr, soil_moisture_pct, terrain_slope_deg, geological_instability_index | GSI / NDMA Landslide Susceptibility Thresholds | 88.4% |
| `HEATWAVE` | temperature_c, humidity_pct, historical_avg_temp_c, wind_speed_kmh | IMD Heatwave Temperature & Departure Criteria | 87.6% |
| `DROUGHT` | rainfall_deficit_pct, temperature_c, soil_moisture_pct, historical_rainfall_mm | IMD Standardized Precipitation Deficit Index | 88.8% |
| `WILDFIRE` | temperature_c, humidity_pct, wind_speed_kmh, vegetation_dryness_index | Fire Weather Index (FWI) Calibration | 86.6% |
| `EXTREME_RAINFALL` | rainfall_mm, humidity_pct, atmospheric_pressure_hpa, wind_speed_kmh | IMD 24-Hour Heavy/Extremely Heavy Rainfall Criteria | 84.4% |

## 2. Seismic Hazard Assessment (`EARTHQUAKE`)
- Queries the live **USGS Earthquake Hazards Program API** (`https://earthquake.usgs.gov/fdsnws/event/1/query`) for recent M>=2.5 seismic events within the requested radius and lookback window.
- **Scientific Honesty**: Exact time, location, and magnitude of future earthquakes cannot be predicted; the endpoint explicitly returns a seismic hazard indicator and disclaimer.

## 3. Baseline Fallback & Validation
- All inputs are strictly validated via Pydantic bounds (`422 Unprocessable Entity` on missing or out-of-range values).
- If `.joblib` artifacts are missing or the Python service is unreachable from Spring Boot, a deterministic physical-threshold baseline is used and clearly labeled.
