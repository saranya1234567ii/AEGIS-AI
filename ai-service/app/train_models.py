"""
AEGIS AI - Model Training Pipeline
Trains Scikit-learn classification pipelines for 7 hydro-meteorological and
geophysical disaster categories using domain-calibrated physical threshold profiles
(IMD, CWC, NDMA, GSI, and Fire Weather Index guidelines).

Note: Because real-time labeled micro-sensor feeds are not bundled locally,
models are trained on structured physical-threshold grids with documented
boundary perturbations and evaluated with stratified 80/20 train-test splits.
Predictions are explicitly documented as AI-generated risk estimates.
"""

import json
from pathlib import Path
from typing import Callable, Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

RISK_LABELS = ["LOW", "MODERATE", "HIGH", "VERY_HIGH", "CRITICAL"]


def score_to_class(score: float) -> int:
    if score < 0.25:
        return 0  # LOW
    if score < 0.45:
        return 1  # MODERATE
    if score < 0.65:
        return 2  # HIGH
    if score < 0.85:
        return 3  # VERY_HIGH
    return 4      # CRITICAL


def generate_calibrated_samples(
    rng: np.random.Generator,
    n_samples: int,
    bounds: Dict[str, Tuple[float, float]],
    scorer: Callable[[Dict[str, np.ndarray]], np.ndarray],
) -> Tuple[pd.DataFrame, np.ndarray]:
    data = {
        col: rng.uniform(low, high, size=n_samples)
        for col, (low, high) in bounds.items()
    }
    df = pd.DataFrame(data)
    raw_scores = scorer(data)
    # Small boundary jitter to model sensor uncertainty
    noisy_scores = np.clip(raw_scores + rng.normal(0.0, 0.025, size=n_samples), 0.0, 1.0)
    y = np.array([score_to_class(s) for s in noisy_scores])
    return df, y


def flood_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    rain = np.clip(d["rainfall_mm"] / 250.0, 0, 1)
    river = np.clip(d["river_water_level_m"] / 15.0, 0, 1)
    soil = np.clip(d["soil_moisture_pct"] / 100.0, 0, 1)
    hum = np.clip(d["humidity_pct"] / 100.0, 0, 1)
    hist = np.clip(d["historical_flood_count"] / 10.0, 0, 1)
    return 0.35 * rain + 0.35 * river + 0.15 * soil + 0.05 * hum + 0.10 * hist


def cyclone_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    wind = np.clip(d["wind_speed_kmh"] / 220.0, 0, 1)
    pres_drop = np.clip((1013.0 - d["atmospheric_pressure_hpa"]) / 80.0, 0, 1)
    rain = np.clip(d["rainfall_mm"] / 300.0, 0, 1)
    hum = np.clip(d["humidity_pct"] / 100.0, 0, 1)
    hist = np.clip(d["historical_cyclone_count"] / 8.0, 0, 1)
    return 0.40 * wind + 0.35 * pres_drop + 0.12 * rain + 0.05 * hum + 0.08 * hist


def landslide_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    rain_int = np.clip(d["rainfall_intensity_mm_hr"] / 60.0, 0, 1)
    soil = np.clip(d["soil_moisture_pct"] / 100.0, 0, 1)
    slope = np.clip(d["terrain_slope_deg"] / 55.0, 0, 1)
    geo = np.clip(d["geological_instability_index"], 0, 1)
    return 0.32 * rain_int + 0.28 * soil + 0.22 * slope + 0.18 * geo


def heatwave_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    temp_norm = np.clip((d["temperature_c"] - 30.0) / 20.0, 0, 1)
    departure = np.clip((d["temperature_c"] - d["historical_avg_temp_c"]) / 10.0, 0, 1)
    hum = np.clip(d["humidity_pct"] / 100.0, 0, 1)
    low_wind = 1.0 - np.clip(d["wind_speed_kmh"] / 40.0, 0, 1)
    return 0.48 * temp_norm + 0.27 * departure + 0.15 * hum + 0.10 * low_wind


def drought_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    deficit = np.clip(d["rainfall_deficit_pct"] / 80.0, 0, 1)
    dry_soil = 1.0 - np.clip(d["soil_moisture_pct"] / 60.0, 0, 1)
    temp_norm = np.clip((d["temperature_c"] - 25.0) / 22.0, 0, 1)
    hist_low = 1.0 - np.clip(d["historical_rainfall_mm"] / 1500.0, 0, 1)
    return 0.42 * deficit + 0.30 * dry_soil + 0.18 * temp_norm + 0.10 * hist_low


def wildfire_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    temp = np.clip((d["temperature_c"] - 20.0) / 30.0, 0, 1)
    dry_air = 1.0 - np.clip(d["humidity_pct"] / 85.0, 0, 1)
    wind = np.clip(d["wind_speed_kmh"] / 80.0, 0, 1)
    veg = np.clip(d["vegetation_dryness_index"], 0, 1)
    return 0.25 * temp + 0.25 * dry_air + 0.22 * wind + 0.28 * veg


def extreme_rainfall_scorer(d: Dict[str, np.ndarray]) -> np.ndarray:
    rain = np.clip(d["rainfall_mm"] / 245.0, 0, 1)  # IMD Extremely Heavy >= 204.5mm
    hum = np.clip(d["humidity_pct"] / 100.0, 0, 1)
    pres_drop = np.clip((1015.0 - d["atmospheric_pressure_hpa"]) / 50.0, 0, 1)
    wind = np.clip(d["wind_speed_kmh"] / 120.0, 0, 1)
    return 0.55 * rain + 0.20 * hum + 0.15 * pres_drop + 0.10 * wind


MODEL_SPECS = {
    "FLOOD": {
        "bounds": {
            "rainfall_mm": (0.0, 350.0),
            "river_water_level_m": (0.5, 20.0),
            "soil_moisture_pct": (10.0, 100.0),
            "temperature_c": (10.0, 45.0),
            "humidity_pct": (20.0, 100.0),
            "historical_flood_count": (0.0, 12.0),
        },
        "scorer": flood_scorer,
        "reference": "IMD Rainfall & CWC River Flood Stage Thresholds",
    },
    "CYCLONE": {
        "bounds": {
            "wind_speed_kmh": (5.0, 260.0),
            "atmospheric_pressure_hpa": (910.0, 1020.0),
            "rainfall_mm": (0.0, 400.0),
            "humidity_pct": (30.0, 100.0),
            "historical_cyclone_count": (0.0, 10.0),
        },
        "scorer": cyclone_scorer,
        "reference": "IMD Cyclonic Disturbance Wind & Central Pressure Scale",
    },
    "LANDSLIDE": {
        "bounds": {
            "rainfall_intensity_mm_hr": (0.0, 80.0),
            "soil_moisture_pct": (10.0, 100.0),
            "terrain_slope_deg": (2.0, 65.0),
            "geological_instability_index": (0.0, 1.0),
        },
        "scorer": landslide_scorer,
        "reference": "GSI / NDMA Landslide Susceptibility & Rainfall Intensity Thresholds",
    },
    "HEATWAVE": {
        "bounds": {
            "temperature_c": (22.0, 52.0),
            "humidity_pct": (5.0, 95.0),
            "historical_avg_temp_c": (22.0, 42.0),
            "wind_speed_kmh": (0.0, 50.0),
        },
        "scorer": heatwave_scorer,
        "reference": "IMD Heatwave Temperature & Departure Criteria",
    },
    "DROUGHT": {
        "bounds": {
            "rainfall_deficit_pct": (-20.0, 95.0),
            "temperature_c": (18.0, 48.0),
            "soil_moisture_pct": (2.0, 85.0),
            "historical_rainfall_mm": (100.0, 2500.0),
        },
        "scorer": drought_scorer,
        "reference": "IMD Standardized Precipitation Deficit & Soil Moisture Index",
    },
    "WILDFIRE": {
        "bounds": {
            "temperature_c": (12.0, 48.0),
            "humidity_pct": (5.0, 95.0),
            "wind_speed_kmh": (0.0, 100.0),
            "vegetation_dryness_index": (0.0, 1.0),
        },
        "scorer": wildfire_scorer,
        "reference": "Fire Weather Index (FWI) Temperature-Humidity-Wind-Fuel Calibration",
    },
    "EXTREME_RAINFALL": {
        "bounds": {
            "rainfall_mm": (0.0, 320.0),
            "humidity_pct": (30.0, 100.0),
            "atmospheric_pressure_hpa": (950.0, 1020.0),
            "wind_speed_kmh": (0.0, 140.0),
        },
        "scorer": extreme_rainfall_scorer,
        "reference": "IMD 24-Hour Heavy / Very Heavy / Extremely Heavy Rainfall Criteria",
    },
}


def train_all() -> Dict[str, dict]:
    rng = np.random.default_rng(42)
    metadata: Dict[str, dict] = {}

    for category, spec in MODEL_SPECS.items():
        X, y = generate_calibrated_samples(rng, 2500, spec["bounds"], spec["scorer"])
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.20, random_state=42, stratify=y
        )
        pipeline = Pipeline([
            ("scaler", StandardScaler()),
            ("clf", RandomForestClassifier(
                n_estimators=120,
                max_depth=12,
                random_state=42,
                n_jobs=-1,
            )),
        ])
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        acc = float(accuracy_score(y_test, y_pred))
        f1 = float(f1_score(y_test, y_pred, average="macro"))

        model_path = MODELS_DIR / f"{category.lower()}_model.joblib"
        joblib.dump(
            {
                "pipeline": pipeline,
                "features": list(spec["bounds"].keys()),
                "labels": RISK_LABELS,
                "version": "1.0.0",
                "reference": spec["reference"],
            },
            model_path,
        )
        metadata[category] = {
            "model_file": model_path.name,
            "algorithm": "RandomForestClassifier + StandardScaler",
            "version": "1.0.0",
            "features": list(spec["bounds"].keys()),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "test_accuracy": round(acc, 4),
            "test_macro_f1": round(f1, 4),
            "calibration_reference": spec["reference"],
        }

    meta_path = MODELS_DIR / "model_metadata.json"
    meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    results = train_all()
    print(json.dumps(results, indent=2))
