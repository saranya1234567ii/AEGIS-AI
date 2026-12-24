from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_and_models_loaded():
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "UP"
    assert data["model_count"] == 7


def test_models_metadata():
    resp = client.get("/models/metadata")
    assert resp.status_code == 200
    data = resp.json()
    assert "FLOOD" in data["models"]
    assert data["models"]["FLOOD"]["test_accuracy"] >= 0.80


def test_flood_prediction_high_and_validation():
    resp = client.post("/predict/flood", json={
        "rainfall_mm": 220.0,
        "river_water_level_m": 12.5,
        "soil_moisture_pct": 90.0,
        "temperature_c": 27.0,
        "humidity_pct": 94.0,
        "historical_flood_count": 5,
        "is_demo_input": True,
    })
    assert resp.status_code == 200
    body = resp.json()
    assert body["disaster_category"] == "FLOOD"
    assert body["risk_level"] in ["HIGH", "VERY_HIGH", "CRITICAL"]
    assert body["is_simulated"] is True
    assert len(body["contributing_factors"]) >= 2

    # Missing required field -> 422
    bad = client.post("/predict/flood", json={"rainfall_mm": 100.0})
    assert bad.status_code == 422

    # Out of range -> 422
    bad_range = client.post("/predict/flood", json={
        "rainfall_mm": -10.0,
        "river_water_level_m": 2.0,
        "soil_moisture_pct": 50.0,
        "temperature_c": 25.0,
        "humidity_pct": 60.0,
    })
    assert bad_range.status_code == 422


def test_cyclone_landslide_heatwave_drought_wildfire_extreme_rain():
    endpoints = [
        ("/predict/cyclone", {"wind_speed_kmh": 140, "atmospheric_pressure_hpa": 965, "rainfall_mm": 180, "humidity_pct": 92, "historical_cyclone_count": 3}),
        ("/predict/landslide", {"rainfall_intensity_mm_hr": 48, "soil_moisture_pct": 88, "terrain_slope_deg": 42, "geological_instability_index": 0.8}),
        ("/predict/heatwave", {"temperature_c": 45.5, "humidity_pct": 35, "historical_avg_temp_c": 37.0, "wind_speed_kmh": 8}),
        ("/predict/drought", {"rainfall_deficit_pct": 68, "temperature_c": 39, "soil_moisture_pct": 12, "historical_rainfall_mm": 450}),
        ("/predict/wildfire", {"temperature_c": 41, "humidity_pct": 14, "wind_speed_kmh": 45, "vegetation_dryness_index": 0.9}),
        ("/predict/extreme-rainfall", {"rainfall_mm": 215, "humidity_pct": 96, "atmospheric_pressure_hpa": 992, "wind_speed_kmh": 55}),
    ]
    for url, payload in endpoints:
        r = client.post(url, json=payload)
        assert r.status_code == 200, f"Failed {url}: {r.text}"
        d = r.json()
        assert 0.0 <= d["risk_score"] <= 1.0
        assert d["risk_level"] in ["LOW", "MODERATE", "HIGH", "VERY_HIGH", "CRITICAL"]


def test_earthquake_hazard():
    r = client.post("/predict/earthquake-hazard", json={
        "latitude": 13.0827,
        "longitude": 80.2707,
        "radius_km": 300,
        "days_lookback": 90,
    })
    assert r.status_code == 200
    d = r.json()
    assert d["disaster_category"] == "EARTHQUAKE"
    assert "cannot be scientifically predicted" in d["disclaimer"]
