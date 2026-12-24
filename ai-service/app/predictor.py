from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx
import joblib
import numpy as np
import pandas as pd

from .schemas import (
    ContributingFactor,
    CycloneRequest,
    DroughtRequest,
    EarthquakeHazardRequest,
    ExtremeRainfallRequest,
    FloodRequest,
    HeatwaveRequest,
    LandslideRequest,
    PredictionResponse,
    RiskLevel,
    WildfireRequest,
)
from .train_models import (
    MODELS_DIR,
    RISK_LABELS,
    cyclone_scorer,
    drought_scorer,
    extreme_rainfall_scorer,
    flood_scorer,
    heatwave_scorer,
    landslide_scorer,
    score_to_class,
    train_all,
    wildfire_scorer,
)


PREVENTIVE_ACTIONS: Dict[str, Dict[str, List[str]]] = {
    "FLOOD": {
        "LOW": ["Monitor local weather bulletins and drainage channels."],
        "MODERATE": ["Clear storm drains around properties.", "Prepare an emergency go-bag with documents and medications."],
        "HIGH": ["Avoid low-lying roads and riverbanks.", "Move valuables and electrical appliances to upper floors.", "Follow local municipal evacuation advisories."],
        "VERY_HIGH": ["Evacuate flood-prone zones immediately if advised by authorities.", "Shut off main electrical power before water enters.", "Move to designated relief shelters."],
        "CRITICAL": ["Immediate evacuation to elevated relief shelters.", "Call 112 / 1070 if stranded.", "Do not attempt to cross flowing floodwaters."],
    },
    "CYCLONE": {
        "LOW": ["Track IMD coastal bulletins and secure loose outdoor items."],
        "MODERATE": ["Stock 72-hour water, food, and power bank supplies.", "Inspect roof sheets and window shutters."],
        "HIGH": ["Avoid coastal shorelines and fishing operations.", "Move to reinforced structures away from trees and power lines."],
        "VERY_HIGH": ["Evacuate low-lying coastal areas to cyclone shelters.", "Stay indoors away from glass windows during landfall."],
        "CRITICAL": ["Mandatory coastal evacuation to hardened cyclone shelters.", "Follow NDMA/SDMA emergency broadcasts continuously."],
    },
    "LANDSLIDE": {
        "LOW": ["Monitor slope drainage and avoid blocking natural water runoff."],
        "MODERATE": ["Inspect retaining walls and watch for small soil cracks on slopes."],
        "HIGH": ["Avoid travel on steep ghat roads during heavy rain.", "Watch for muddy water springs or tilting trees."],
        "VERY_HIGH": ["Evacuate hillside homes below steep saturated slopes.", "Relocate to valley-floor relief camps."],
        "CRITICAL": ["Immediate evacuation from landslide hazard zones.", "Alert district emergency operations (1077 / 112) of any slope movement."],
    },
    "HEATWAVE": {
        "LOW": ["Stay hydrated and wear light breathable clothing."],
        "MODERATE": ["Limit strenuous outdoor work between 12:00 and 15:00.", "Drink water and ORS regularly."],
        "HIGH": ["Avoid direct sun exposure during peak afternoon hours.", "Check on elderly, infants, and outdoor workers."],
        "VERY_HIGH": ["Stay indoors in cooled/shaded spaces.", "Watch for heat exhaustion or heatstroke symptoms and call 108 if needed."],
        "CRITICAL": ["Extreme heat emergency: suspend outdoor labor.", "Seek cooling centers immediately and monitor vulnerable individuals."],
    },
    "DROUGHT": {
        "LOW": ["Practice routine water conservation and drip irrigation."],
        "MODERATE": ["Implement rainwater harvesting checks and prioritize drought-tolerant crops."],
        "HIGH": ["Enforce municipal water rationing and protect groundwater reserves."],
        "VERY_HIGH": ["Activate state drought relief fodder and tanker water distribution."],
        "CRITICAL": ["Emergency water allocation and agricultural livelihood relief required."],
    },
    "WILDFIRE": {
        "LOW": ["Avoid open burning near dry vegetation."],
        "MODERATE": ["Clear dry brush within 10 meters of structures."],
        "HIGH": ["Prohibit campfires and agricultural burning.", "Prepare evacuation routes from forest-edge communities."],
        "VERY_HIGH": ["Pre-evacuate vulnerable forest-fringe settlements.", "Wear N95 masks if smoke degrades air quality."],
        "CRITICAL": ["Immediate evacuation away from active fire fronts.", "Contact Fire & Rescue (101 / 112) immediately."],
    },
    "EXTREME_RAINFALL": {
        "LOW": ["Keep umbrellas and rain gear handy; monitor hourly forecasts."],
        "MODERATE": ["Avoid waterlogged underpasses and check drainage outlets."],
        "HIGH": ["Defer non-essential travel; stay clear of swollen streams and urban culverts."],
        "VERY_HIGH": ["Stay indoors; anticipate localized flash flooding and power interruptions."],
        "CRITICAL": ["Red alert rainfall: evacuate low-lying basements and flash-flood corridors immediately."],
    },
}


class DisasterPredictorService:
    def __init__(self) -> None:
        self.models: Dict[str, dict] = {}
        self.metadata: Dict[str, dict] = {}
        self._load_or_train_models()

    def _load_or_train_models(self) -> None:
        expected = ["FLOOD", "CYCLONE", "LANDSLIDE", "HEATWAVE", "DROUGHT", "WILDFIRE", "EXTREME_RAINFALL"]
        missing = [cat for cat in expected if not (MODELS_DIR / f"{cat.lower()}_model.joblib").exists()]
        if missing:
            self.metadata = train_all()
        else:
            meta_file = MODELS_DIR / "model_metadata.json"
            if meta_file.exists():
                self.metadata = json.loads(meta_file.read_text(encoding="utf-8"))

        for cat in expected:
            path = MODELS_DIR / f"{cat.lower()}_model.joblib"
            if path.exists():
                self.models[cat] = joblib.load(path)

    def _predict_ml_or_baseline(
        self,
        category: str,
        inputs: Dict[str, float],
        baseline_scorer,
        factors: List[ContributingFactor],
        is_demo_input: bool,
    ) -> PredictionResponse:
        bundle = self.models.get(category)
        baseline_score = float(np.clip(baseline_scorer({k: np.array([v]) for k, v in inputs.items()})[0], 0.0, 1.0))

        if bundle is not None:
            features = bundle["features"]
            df = pd.DataFrame([[inputs[f] for f in features]], columns=features)
            pipeline = bundle["pipeline"]
            probs = pipeline.predict_proba(df)[0]
            pred_idx = int(np.argmax(probs))
            # Expected risk score from class probability distribution
            class_centers = np.array([0.125, 0.35, 0.55, 0.75, 0.925])
            ml_score = float(np.clip(np.dot(probs, class_centers), 0.0, 1.0))
            risk_score = round(0.65 * ml_score + 0.35 * baseline_score, 4)
            risk_level = RiskLevel(RISK_LABELS[score_to_class(risk_score)])
            confidence = round(float(np.max(probs)), 4)
            model_name = f"AEGIS-{category.title()}-RF-v1"
            model_version = bundle.get("version", "1.0.0")
            ref = bundle.get("reference", "Domain-calibrated Scikit-learn RandomForest")
        else:
            risk_score = round(baseline_score, 4)
            risk_level = RiskLevel(RISK_LABELS[score_to_class(risk_score)])
            confidence = None
            model_name = f"AEGIS-{category.title()}-Baseline-Index"
            model_version = "1.0.0-baseline"
            ref = "Deterministic physical threshold baseline (ML artifact unavailable)"

        source_note = (
            f"AI Risk Estimate ({ref}) — Demo/User-supplied input"
            if is_demo_input
            else f"AI Risk Estimate ({ref}) — Live/Measured input"
        )

        return PredictionResponse(
            disaster_category=category,
            risk_level=risk_level,
            risk_score=risk_score,
            confidence_score=confidence,
            is_simulated=is_demo_input,
            model_name=model_name,
            model_version=model_version,
            data_source=source_note,
            input_parameters=inputs,
            contributing_factors=factors,
            preventive_actions=PREVENTIVE_ACTIONS[category][risk_level.value],
            disclaimer="AI-generated risk estimate for decision support. Always follow official IMD/NDMA/SDMA warnings.",
            predicted_at=datetime.now(timezone.utc),
        )

    def predict_flood(self, req: FloodRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="24h Rainfall",
                value=f"{req.rainfall_mm} mm",
                impact="HIGH" if req.rainfall_mm >= 115 else ("MODERATE" if req.rainfall_mm >= 64.5 else "LOW"),
                description="IMD heavy rainfall threshold is 64.5 mm; very heavy is 115.6 mm.",
            ),
            ContributingFactor(
                factor="River Water Level",
                value=f"{req.river_water_level_m} m",
                impact="HIGH" if req.river_water_level_m >= 8.0 else ("MODERATE" if req.river_water_level_m >= 4.5 else "LOW"),
                description="Elevated river stage increases overflow and embankment breach risk.",
            ),
            ContributingFactor(
                factor="Soil Moisture",
                value=f"{req.soil_moisture_pct}%",
                impact="HIGH" if req.soil_moisture_pct >= 75 else "MODERATE",
                description="Saturated soil reduces infiltration and accelerates surface runoff.",
            ),
        ]
        return self._predict_ml_or_baseline("FLOOD", inputs, flood_scorer, factors, req.is_demo_input)

    def predict_cyclone(self, req: CycloneRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="Sustained Wind Speed",
                value=f"{req.wind_speed_kmh} km/h",
                impact="HIGH" if req.wind_speed_kmh >= 89 else ("MODERATE" if req.wind_speed_kmh >= 62 else "LOW"),
                description="IMD classifies >= 62 km/h as Cyclonic Storm and >= 89 km/h as Severe Cyclonic Storm.",
            ),
            ContributingFactor(
                factor="Atmospheric Pressure",
                value=f"{req.atmospheric_pressure_hpa} hPa",
                impact="HIGH" if req.atmospheric_pressure_hpa <= 985 else ("MODERATE" if req.atmospheric_pressure_hpa <= 1000 else "LOW"),
                description="Lower central pressure indicates deeper cyclonic intensification.",
            ),
        ]
        return self._predict_ml_or_baseline("CYCLONE", inputs, cyclone_scorer, factors, req.is_demo_input)

    def predict_landslide(self, req: LandslideRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="Rainfall Intensity",
                value=f"{req.rainfall_intensity_mm_hr} mm/hr",
                impact="HIGH" if req.rainfall_intensity_mm_hr >= 25 else "MODERATE",
                description="Intense short-duration rainfall increases pore-water pressure on slopes.",
            ),
            ContributingFactor(
                factor="Terrain Slope",
                value=f"{req.terrain_slope_deg}°",
                impact="HIGH" if req.terrain_slope_deg >= 30 else "MODERATE",
                description="Slopes above 25–30° have elevated shear stress under saturation.",
            ),
            ContributingFactor(
                factor="Geological Instability",
                value=req.geological_instability_index,
                impact="HIGH" if req.geological_instability_index >= 0.6 else "LOW",
                description="Weathered or fractured regolith increases failure susceptibility.",
            ),
        ]
        return self._predict_ml_or_baseline("LANDSLIDE", inputs, landslide_scorer, factors, req.is_demo_input)

    def predict_heatwave(self, req: HeatwaveRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        departure = round(req.temperature_c - req.historical_avg_temp_c, 2)
        factors = [
            ContributingFactor(
                factor="Ambient Temperature",
                value=f"{req.temperature_c} °C",
                impact="HIGH" if req.temperature_c >= 40 else ("MODERATE" if req.temperature_c >= 36 else "LOW"),
                description="IMD plains heatwave criterion starts at 40 °C (30 °C for hills, 37 °C coastal).",
            ),
            ContributingFactor(
                factor="Temperature Departure",
                value=f"{departure:+.1f} °C",
                impact="HIGH" if departure >= 4.5 else "LOW",
                description="Departure >= +4.5 °C above normal indicates heatwave conditions.",
            ),
        ]
        return self._predict_ml_or_baseline("HEATWAVE", inputs, heatwave_scorer, factors, req.is_demo_input)

    def predict_drought(self, req: DroughtRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="Rainfall Deficit",
                value=f"{req.rainfall_deficit_pct}%",
                impact="HIGH" if req.rainfall_deficit_pct >= 50 else ("MODERATE" if req.rainfall_deficit_pct >= 26 else "LOW"),
                description="IMD classifies 26–50% deficit as moderate drought and >50% as severe drought.",
            ),
            ContributingFactor(
                factor="Soil Moisture",
                value=f"{req.soil_moisture_pct}%",
                impact="HIGH" if req.soil_moisture_pct <= 20 else "MODERATE",
                description="Depleted root-zone moisture stresses crops and surface reservoirs.",
            ),
        ]
        return self._predict_ml_or_baseline("DROUGHT", inputs, drought_scorer, factors, req.is_demo_input)

    def predict_wildfire(self, req: WildfireRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="Vegetation Dryness Index",
                value=req.vegetation_dryness_index,
                impact="HIGH" if req.vegetation_dryness_index >= 0.7 else "MODERATE",
                description="Dry fine fuels ignite easily and accelerate flame spread.",
            ),
            ContributingFactor(
                factor="Relative Humidity",
                value=f"{req.humidity_pct}%",
                impact="HIGH" if req.humidity_pct <= 25 else "LOW",
                description="Low humidity (<30%) combined with wind elevates fire weather danger.",
            ),
        ]
        return self._predict_ml_or_baseline("WILDFIRE", inputs, wildfire_scorer, factors, req.is_demo_input)

    def predict_extreme_rainfall(self, req: ExtremeRainfallRequest) -> PredictionResponse:
        inputs = req.model_dump(exclude={"is_demo_input"})
        factors = [
            ContributingFactor(
                factor="24h Rainfall Volume",
                value=f"{req.rainfall_mm} mm",
                impact="HIGH" if req.rainfall_mm >= 115.6 else ("MODERATE" if req.rainfall_mm >= 64.5 else "LOW"),
                description="IMD classification: Heavy (64.5–115.5 mm), Very Heavy (115.6–204.4 mm), Extremely Heavy (>=204.5 mm).",
            ),
            ContributingFactor(
                factor="Atmospheric Humidity",
                value=f"{req.humidity_pct}%",
                impact="HIGH" if req.humidity_pct >= 85 else "MODERATE",
                description="Deep moisture convergence sustains convective downpours.",
            ),
        ]
        return self._predict_ml_or_baseline("EXTREME_RAINFALL", inputs, extreme_rainfall_scorer, factors, req.is_demo_input)

    async def assess_earthquake_hazard(self, req: EarthquakeHazardRequest) -> PredictionResponse:
        """
        Queries authoritative USGS Earthquake Hazards API for recent seismic events
        within radius_km. Never claims to predict exact earthquake time or location.
        """
        from datetime import timedelta

        end_dt = datetime.now(timezone.utc)
        start_dt = end_dt - timedelta(days=req.days_lookback)
        usgs_url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
        params = {
            "format": "geojson",
            "latitude": req.latitude,
            "longitude": req.longitude,
            "maxradiuskm": req.radius_km,
            "starttime": start_dt.strftime("%Y-%m-%d"),
            "endtime": end_dt.strftime("%Y-%m-%d"),
            "minmagnitude": 2.5,
        }

        event_count = 0
        max_mag = 0.0
        api_ok = False
        error_note = ""

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.get(usgs_url, params=params)
                resp.raise_for_status()
                payload = resp.json()
                features = payload.get("features", [])
                event_count = len(features)
                mags = [
                    float(f["properties"]["mag"])
                    for f in features
                    if f.get("properties") and f["properties"].get("mag") is not None
                ]
                max_mag = max(mags) if mags else 0.0
                api_ok = True
        except Exception as exc:
            error_note = f"USGS API unavailable ({type(exc).__name__}); using conservative regional baseline."

        if api_ok:
            score = float(np.clip((max_mag / 8.0) * 0.65 + min(event_count / 25.0, 1.0) * 0.35, 0.05, 0.95))
            if event_count == 0:
                score = 0.12
        else:
            score = 0.25

        risk_level = RiskLevel(RISK_LABELS[score_to_class(score)])
        factors = [
            ContributingFactor(
                factor="Recent Regional Seismic Events (M>=2.5)",
                value=event_count if api_ok else "Unavailable",
                impact="HIGH" if event_count >= 10 else ("MODERATE" if event_count >= 3 else "LOW"),
                description=f"Observed within {req.radius_km} km over the last {req.days_lookback} days.",
            ),
            ContributingFactor(
                factor="Maximum Observed Magnitude",
                value=round(max_mag, 2) if api_ok else "Unavailable",
                impact="HIGH" if max_mag >= 5.5 else ("MODERATE" if max_mag >= 4.0 else "LOW"),
                description="Historical/recent seismic energy release indicator from USGS catalog.",
            ),
        ]

        return PredictionResponse(
            disaster_category="EARTHQUAKE",
            risk_level=risk_level,
            risk_score=round(score, 4),
            confidence_score=None,
            is_simulated=not api_ok,
            model_name="AEGIS-USGS-Seismic-Hazard-Monitor",
            model_version="1.0.0",
            data_source="USGS Earthquake Hazards Program API (Live Catalog)" if api_ok else error_note,
            input_parameters=req.model_dump(),
            contributing_factors=factors,
            preventive_actions=[
                "Secure heavy furniture, water heaters, and overhead fixtures.",
                "Identify safe Drop-Cover-Hold-On spots in every room.",
                "Maintain an emergency kit with flashlight, whistle, and first-aid supplies.",
            ],
            disclaimer="Seismic hazard assessment reflects authoritative USGS catalog activity only. Exact time, location, and magnitude of future earthquakes cannot be scientifically predicted.",
            predicted_at=datetime.now(timezone.utc),
        )
