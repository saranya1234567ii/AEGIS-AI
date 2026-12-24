-- AEGIS AI: Seed Data (Roles, Real Geographic Locations, Official Public Helplines, Historical Records, System Settings)

INSERT IGNORE INTO roles (name, description) VALUES
('ADMIN', 'Full system administrator with user, alert, incident, and configuration control'),
('DISASTER_MANAGER', 'Disaster operations manager able to issue alerts and coordinate response teams'),
('RESPONDER', 'Field emergency responder able to update assigned incidents and shelters'),
('NORMAL_USER', 'Standard user able to monitor weather, run AI risk assessments, and view alerts');

INSERT IGNORE INTO locations (name, state, country, latitude, longitude, elevation_m, population, disaster_prone_categories, baseline_risk_level, is_monitored) VALUES
('Chennai', 'Tamil Nadu', 'India', 13.0827, 80.2707, 6.0, 11500000, 'FLOOD,CYCLONE,EXTREME_RAINFALL,HEATWAVE', 'HIGH', TRUE),
('Nagapattinam', 'Tamil Nadu', 'India', 10.7672, 79.8449, 9.0, 320000, 'CYCLONE,FLOOD,EXTREME_RAINFALL', 'HIGH', TRUE),
('Cuddalore', 'Tamil Nadu', 'India', 11.7480, 79.7714, 6.0, 173000, 'CYCLONE,FLOOD', 'MODERATE', TRUE),
('Nilgiris (Ooty)', 'Tamil Nadu', 'India', 11.4102, 76.6950, 2240.0, 735000, 'LANDSLIDE,EXTREME_RAINFALL', 'HIGH', TRUE),
('Madurai', 'Tamil Nadu', 'India', 9.9252, 78.1198, 134.0, 1700000, 'HEATWAVE,DROUGHT', 'MODERATE', TRUE),
('Kochi', 'Kerala', 'India', 9.9312, 76.2673, 0.0, 2100000, 'FLOOD,EXTREME_RAINFALL,CYCLONE', 'HIGH', TRUE),
('Wayanad', 'Kerala', 'India', 11.6854, 76.1320, 700.0, 817000, 'LANDSLIDE,FLOOD,EXTREME_RAINFALL', 'HIGH', TRUE),
('Idukki', 'Kerala', 'India', 9.9189, 77.1025, 1200.0, 1108000, 'LANDSLIDE,FLOOD,EXTREME_RAINFALL', 'HIGH', TRUE),
('Thiruvananthapuram', 'Kerala', 'India', 8.5241, 76.9366, 10.0, 1687000, 'CYCLONE,EXTREME_RAINFALL', 'MODERATE', TRUE),
('Bengaluru', 'Karnataka', 'India', 12.9716, 77.5946, 920.0, 13100000, 'FLOOD,HEATWAVE,DROUGHT', 'MODERATE', TRUE),
('Mangaluru', 'Karnataka', 'India', 12.9141, 74.8560, 22.0, 724000, 'EXTREME_RAINFALL,FLOOD,LANDSLIDE', 'HIGH', TRUE),
('Kodagu', 'Karnataka', 'India', 12.3375, 75.8069, 1150.0, 554000, 'LANDSLIDE,EXTREME_RAINFALL', 'HIGH', TRUE),
('Visakhapatnam', 'Andhra Pradesh', 'India', 17.6868, 83.2185, 45.0, 2278000, 'CYCLONE,FLOOD,HEATWAVE', 'HIGH', TRUE),
('Vijayawada', 'Andhra Pradesh', 'India', 16.5062, 80.6480, 23.0, 1490000, 'FLOOD,HEATWAVE', 'MODERATE', TRUE),
('Tirupati', 'Andhra Pradesh', 'India', 13.6288, 79.4192, 161.0, 460000, 'HEATWAVE,DROUGHT,EXTREME_RAINFALL', 'MODERATE', TRUE);

-- Official Public Indian Emergency Helplines (Verified National / State Numbers)
INSERT IGNORE INTO emergency_contacts (location_id, organization_name, category, phone_number, address, is_verified_official, notes) VALUES
(NULL, 'Emergency Response Support System (ERSS - National)', 'DISASTER_MANAGEMENT', '112', 'Pan-India Unified Emergency Helpline', TRUE, 'Official Government of India unified emergency number'),
(NULL, 'National Disaster Management Authority (NDMA) Control Room', 'DISASTER_MANAGEMENT', '1078', 'NDMA Bhawan, New Delhi', TRUE, 'Official NDMA disaster helpline'),
(NULL, 'Police Emergency Helpline (India)', 'POLICE', '100', 'State Police Control Rooms', TRUE, 'Official national police helpline'),
(NULL, 'Fire & Rescue Services (India)', 'FIRE_RESCUE', '101', 'State Fire & Rescue Services', TRUE, 'Official national fire emergency number'),
(NULL, 'Emergency Medical & Ambulance Service', 'HOSPITAL', '108', 'State Emergency Medical Services', TRUE, 'Official 24x7 emergency ambulance service'),
(1, 'Tamil Nadu State Disaster Management Authority (TNSDMA)', 'DISASTER_MANAGEMENT', '1070', 'Ezhilagam, Chepauk, Chennai, Tamil Nadu', TRUE, 'Official TN State Emergency Operations Centre'),
(6, 'Kerala State Disaster Management Authority (KSDMA)', 'DISASTER_MANAGEMENT', '1070', 'Observatory Hills, Thiruvananthapuram, Kerala', TRUE, 'Official Kerala State Emergency Operations Centre'),
(10, 'Karnataka State Natural Disaster Monitoring Centre (KSNDMC)', 'DISASTER_MANAGEMENT', '1070', 'Yelahanka, Bengaluru, Karnataka', TRUE, 'Official Karnataka State Disaster Helpline'),
(13, 'Andhra Pradesh State Disaster Management Authority (APSDMA)', 'DISASTER_MANAGEMENT', '1070', 'Tadepalli, Guntur District, Andhra Pradesh', TRUE, 'Official AP State Emergency Operations Centre');

-- Documented Historical Disaster Records (with cited public sources)
INSERT IGNORE INTO historical_disasters (location_id, disaster_category, event_name, severity, event_date, casualties, economic_loss_usd, data_source, notes) VALUES
(1, 'FLOOD', '2015 South India / Chennai Floods', 'CRITICAL', '2015-12-01', 470, 3000000000, 'EM-DAT / NDMA India Reports', 'Extreme northeast monsoon rainfall caused severe flooding across Chennai and Cuddalore.'),
(1, 'CYCLONE', 'Cyclone Michaung (2023)', 'HIGH', '2023-12-04', 17, 150000000, 'IMD / Tamil Nadu Govt Reports', 'Severe cyclonic storm brought torrential rainfall to Chennai and coastal Andhra Pradesh.'),
(6, 'FLOOD', '2018 Kerala Floods', 'CRITICAL', '2018-08-16', 483, 4300000000, 'CWC / Kerala SDMA / EM-DAT', 'Unusually high monsoon rainfall led to severe flooding and landslides across Kerala.'),
(7, 'LANDSLIDE', '2024 Wayanad Landslides', 'CRITICAL', '2024-07-30', 231, 120000000, 'NDMA / GSI / Kerala SDMA', 'Extreme rainfall triggered catastrophic landslides in Mundakkai and Chooralmala, Wayanad.'),
(13, 'CYCLONE', 'Cyclone Hudhud (2014)', 'CRITICAL', '2014-10-12', 124, 3400000000, 'IMD / APSDMA / EM-DAT', 'Extremely severe cyclonic storm made landfall near Visakhapatnam.'),
(12, 'LANDSLIDE', '2018 Kodagu Floods and Landslides', 'HIGH', '2018-08-15', 20, 400000000, 'KSNDMC / GSI', 'Heavy monsoon rainfall triggered multiple landslides and flash floods in Kodagu.'),
(5, 'HEATWAVE', '2015 Indian Heatwave (Southern Plains)', 'HIGH', '2015-05-24', 2500, 50000000, 'IMD / NDMA', 'Severe pre-monsoon heatwave affecting Andhra Pradesh, Telangana, and Tamil Nadu.'),
(2, 'CYCLONE', 'Cyclone Gaja (2018)', 'HIGH', '2018-11-16', 52, 775000000, 'IMD / TNSDMA', 'Severe cyclonic storm crossed Tamil Nadu coast near Vedaranyam and Nagapattinam.');

INSERT IGNORE INTO response_teams (name, specialization, location_id, member_count, status, contact_number) VALUES
('NDRF 4th Battalion - Arakkonam Detachment', 'FLOOD_AND_CYCLONE_RESCUE', 1, 45, 'AVAILABLE', '112'),
('Kerala SDRF Rapid Landslide Unit', 'LANDSLIDE_AND_URBAN_SAR', 7, 30, 'AVAILABLE', '1070'),
('Coastal Cyclone Response Alpha', 'CYCLONE_EVACUATION', 13, 35, 'STANDBY', '1070'),
('Karnataka Swift Water & Urban Rescue', 'FLOOD_RESCUE', 10, 28, 'AVAILABLE', '1070');

INSERT IGNORE INTO system_settings (setting_key, setting_value, category, description) VALUES
('WEATHER_POLL_INTERVAL_MINUTES', '15', 'WEATHER', 'Interval in minutes for refreshing live Open-Meteo weather observations'),
('ALERT_AUTO_EXPIRY_HOURS', '24', 'ALERTS', 'Default expiry window in hours for newly created disaster alerts'),
('AI_RISK_HIGH_THRESHOLD', '0.65', 'AI_ENGINE', 'Normalized risk score threshold for HIGH risk classification'),
('AI_RISK_CRITICAL_THRESHOLD', '0.85', 'AI_ENGINE', 'Normalized risk score threshold for CRITICAL risk classification'),
('DEMO_FALLBACK_MODE', 'true', 'SYSTEM', 'Allow clearly labeled baseline fallback estimates when ML or external API is unreachable');
