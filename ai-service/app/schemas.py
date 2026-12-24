from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    HIGH = "HIGH"
    VERY_HIGH = "VERY_HIGH"
    CRITICAL = "CRITICAL"


class ContributingFactor(BaseModel):
    factor: str
    value: Any
    impact: str
    description: str


class PredictionResponse(BaseModel):
    disaster_category: str
    risk_level: RiskLevel
    risk_score: float = Field(..., ge=0.0, le=1.0)
    confidence_score: Optional[float] = Field(None, ge=0.0, le=1.0)
    is_simulated: bool = False
    model_name: str
    model_version: str
    data_source: str
    input_parameters: Dict[str, Any]
    contributing_factors: List[ContributingFactor]
    preventive_actions: List[str]
    disclaimer: str
    predicted_at: datetime


class FloodRequest(BaseModel):
    rainfall_mm: float = Field(..., ge=0.0, le=1500.0, description="24h rainfall in mm")
    river_water_level_m: float = Field(..., ge=0.0, le=50.0, description="River gauge level in meters")
    soil_moisture_pct: float = Field(..., ge=0.0, le=100.0, description="Soil moisture percentage")
    temperature_c: float = Field(..., ge=-20.0, le=60.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    historical_flood_count: int = Field(0, ge=0, le=100)
    is_demo_input: bool = False


class CycloneRequest(BaseModel):
    wind_speed_kmh: float = Field(..., ge=0.0, le=400.0)
    atmospheric_pressure_hpa: float = Field(..., ge=850.0, le=1060.0)
    rainfall_mm: float = Field(..., ge=0.0, le=1500.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    historical_cyclone_count: int = Field(0, ge=0, le=100)
    is_demo_input: bool = False


class LandslideRequest(BaseModel):
    rainfall_intensity_mm_hr: float = Field(..., ge=0.0, le=300.0)
    soil_moisture_pct: float = Field(..., ge=0.0, le=100.0)
    terrain_slope_deg: float = Field(..., ge=0.0, le=90.0)
    geological_instability_index: float = Field(..., ge=0.0, le=1.0, description="0=stable bedrock, 1=highly fractured/loose")
    is_demo_input: bool = False


class HeatwaveRequest(BaseModel):
    temperature_c: float = Field(..., ge=-20.0, le=60.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    historical_avg_temp_c: float = Field(..., ge=-20.0, le=55.0)
    wind_speed_kmh: float = Field(..., ge=0.0, le=200.0)
    is_demo_input: bool = False


class DroughtRequest(BaseModel):
    rainfall_deficit_pct: float = Field(..., ge=-100.0, le=100.0, description="Percentage below normal rainfall")
    temperature_c: float = Field(..., ge=-20.0, le=60.0)
    soil_moisture_pct: float = Field(..., ge=0.0, le=100.0)
    historical_rainfall_mm: float = Field(..., ge=0.0, le=5000.0)
    is_demo_input: bool = False


class WildfireRequest(BaseModel):
    temperature_c: float = Field(..., ge=-20.0, le=60.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    wind_speed_kmh: float = Field(..., ge=0.0, le=250.0)
    vegetation_dryness_index: float = Field(..., ge=0.0, le=1.0, description="0=lush/wet, 1=extremely dry")
    is_demo_input: bool = False


class ExtremeRainfallRequest(BaseModel):
    rainfall_mm: float = Field(..., ge=0.0, le=1500.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    atmospheric_pressure_hpa: float = Field(..., ge=850.0, le=1060.0)
    wind_speed_kmh: float = Field(..., ge=0.0, le=300.0)
    is_demo_input: bool = False


class EarthquakeHazardRequest(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    radius_km: float = Field(300.0, ge=10.0, le=1000.0)
    days_lookback: int = Field(90, ge=7, le=365)
