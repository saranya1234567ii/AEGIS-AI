from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .predictor import DisasterPredictorService
from .schemas import (
    CycloneRequest,
    DroughtRequest,
    EarthquakeHazardRequest,
    ExtremeRainfallRequest,
    FloodRequest,
    HeatwaveRequest,
    LandslideRequest,
    PredictionResponse,
    WildfireRequest,
)

app = FastAPI(
    title="AEGIS AI - Disaster Prediction & Risk Assessment Engine",
    version="1.0.0",
    description="Scikit-learn & physical-threshold AI risk assessment microservice for 8 disaster categories.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = DisasterPredictorService()


@app.get("/health")
def health():
    return {
        "status": "UP",
        "service": "aegis-ai-ml-service",
        "loaded_models": sorted(list(predictor.models.keys())),
        "model_count": len(predictor.models),
    }


@app.get("/models/metadata")
def models_metadata():
    return {
        "models": predictor.metadata,
        "earthquake_source": "USGS Earthquake Hazards Program API (FDSN Event Web Service)",
    }


@app.post("/predict/flood", response_model=PredictionResponse)
def predict_flood(req: FloodRequest):
    return predictor.predict_flood(req)


@app.post("/predict/cyclone", response_model=PredictionResponse)
def predict_cyclone(req: CycloneRequest):
    return predictor.predict_cyclone(req)


@app.post("/predict/landslide", response_model=PredictionResponse)
def predict_landslide(req: LandslideRequest):
    return predictor.predict_landslide(req)


@app.post("/predict/heatwave", response_model=PredictionResponse)
def predict_heatwave(req: HeatwaveRequest):
    return predictor.predict_heatwave(req)


@app.post("/predict/drought", response_model=PredictionResponse)
def predict_drought(req: DroughtRequest):
    return predictor.predict_drought(req)


@app.post("/predict/wildfire", response_model=PredictionResponse)
def predict_wildfire(req: WildfireRequest):
    return predictor.predict_wildfire(req)


@app.post("/predict/extreme-rainfall", response_model=PredictionResponse)
def predict_extreme_rainfall(req: ExtremeRainfallRequest):
    return predictor.predict_extreme_rainfall(req)


@app.post("/predict/earthquake-hazard", response_model=PredictionResponse)
async def predict_earthquake_hazard(req: EarthquakeHazardRequest):
    return await predictor.assess_earthquake_hazard(req)
