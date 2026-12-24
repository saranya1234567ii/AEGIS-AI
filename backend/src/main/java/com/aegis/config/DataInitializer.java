package com.aegis.config;

import com.aegis.entity.*;
import com.aegis.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final LocationRepository locationRepository;
    private final EmergencyContactRepository contactRepository;
    private final ResponseTeamRepository teamRepository;
    private final HistoricalDisasterRepository historicalRepository;
    private final SystemSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository,
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            LocationRepository locationRepository,
            EmergencyContactRepository contactRepository,
            ResponseTeamRepository teamRepository,
            HistoricalDisasterRepository historicalRepository,
            SystemSettingRepository settingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.locationRepository = locationRepository;
        this.contactRepository = contactRepository;
        this.teamRepository = teamRepository;
        this.historicalRepository = historicalRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        ensureRole("ADMIN", "Full system administrator");
        ensureRole("DISASTER_MANAGER", "Disaster operations manager");
        ensureRole("RESPONDER", "Field emergency responder");
        ensureRole("NORMAL_USER", "Standard citizen user");

        seedUser("admin", "admin@aegis-ai.local", "Aegis System Admin", "ADMIN", "Tamil Nadu", "Chennai", "Aegis@2026!");
        seedUser("manager", "manager@aegis-ai.local", "Disaster Ops Manager", "DISASTER_MANAGER", "Kerala", "Kochi", "Manager@2026!");
        seedUser("responder", "responder@aegis-ai.local", "NDRF Field Responder", "RESPONDER", "Tamil Nadu", "Nagapattinam", "Responder@2026!");
        seedUser("citizen", "citizen@aegis-ai.local", "Public Citizen User", "NORMAL_USER", "Karnataka", "Bengaluru", "Citizen@2026!");

        if (locationRepository.count() == 0) {
            Location chennai = saveLoc("Chennai", "Tamil Nadu", 13.0827, 80.2707, 6.0, 11500000L, "FLOOD,CYCLONE,EXTREME_RAINFALL,HEATWAVE", "HIGH");
            Location nagapattinam = saveLoc("Nagapattinam", "Tamil Nadu", 10.7672, 79.8449, 9.0, 320000L, "CYCLONE,FLOOD,EXTREME_RAINFALL", "HIGH");
            saveLoc("Nilgiris (Ooty)", "Tamil Nadu", 11.4102, 76.6950, 2240.0, 735000L, "LANDSLIDE,EXTREME_RAINFALL", "HIGH");
            Location madurai = saveLoc("Madurai", "Tamil Nadu", 9.9252, 78.1198, 134.0, 1700000L, "HEATWAVE,DROUGHT", "MODERATE");
            Location kochi = saveLoc("Kochi", "Kerala", 9.9312, 76.2673, 0.0, 2100000L, "FLOOD,EXTREME_RAINFALL,CYCLONE", "HIGH");
            Location wayanad = saveLoc("Wayanad", "Kerala", 11.6854, 76.1320, 700.0, 817000L, "LANDSLIDE,FLOOD,EXTREME_RAINFALL", "HIGH");
            Location bengaluru = saveLoc("Bengaluru", "Karnataka", 12.9716, 77.5946, 920.0, 13100000L, "FLOOD,HEATWAVE,DROUGHT", "MODERATE");
            Location kodagu = saveLoc("Kodagu", "Karnataka", 12.3375, 75.8069, 1150.0, 554000L, "LANDSLIDE,EXTREME_RAINFALL", "HIGH");
            Location vizag = saveLoc("Visakhapatnam", "Andhra Pradesh", 17.6868, 83.2185, 45.0, 2278000L, "CYCLONE,FLOOD,HEATWAVE", "HIGH");
            saveLoc("Vijayawada", "Andhra Pradesh", 16.5062, 80.6480, 23.0, 1490000L, "FLOOD,HEATWAVE", "MODERATE");

            saveContact(null, "Emergency Response Support System (ERSS - National)", "DISASTER_MANAGEMENT", "112", "Pan-India Unified Emergency Helpline");
            saveContact(null, "National Disaster Management Authority (NDMA)", "DISASTER_MANAGEMENT", "1078", "NDMA Bhawan, New Delhi");
            saveContact(null, "Police Emergency Helpline (India)", "POLICE", "100", "State Police Control Rooms");
            saveContact(null, "Fire & Rescue Services (India)", "FIRE_RESCUE", "101", "State Fire & Rescue Services");
            saveContact(null, "Emergency Medical & Ambulance Service", "HOSPITAL", "108", "State Emergency Medical Services");
            saveContact(chennai, "Tamil Nadu SDMA (TNSDMA)", "DISASTER_MANAGEMENT", "1070", "Ezhilagam, Chepauk, Chennai");
            saveContact(kochi, "Kerala SDMA (KSDMA)", "DISASTER_MANAGEMENT", "1070", "Thiruvananthapuram, Kerala");
            saveContact(bengaluru, "Karnataka SDMC (KSNDMC)", "DISASTER_MANAGEMENT", "1070", "Yelahanka, Bengaluru");
            saveContact(vizag, "Andhra Pradesh SDMA (APSDMA)", "DISASTER_MANAGEMENT", "1070", "Tadepalli, Andhra Pradesh");

            saveTeam("NDRF 4th Battalion - Arakkonam Detachment", "FLOOD_AND_CYCLONE_RESCUE", chennai, 45, "AVAILABLE", "112");
            saveTeam("Kerala SDRF Rapid Landslide Unit", "LANDSLIDE_AND_URBAN_SAR", wayanad, 30, "AVAILABLE", "1070");
            saveTeam("Coastal Cyclone Response Alpha", "CYCLONE_EVACUATION", vizag, 35, "STANDBY", "1070");
            saveTeam("Karnataka Swift Water & Urban Rescue", "FLOOD_RESCUE", bengaluru, 28, "AVAILABLE", "1070");

            saveHist(chennai, "FLOOD", "2015 South India / Chennai Floods", "CRITICAL", LocalDate.of(2015, 12, 1), 470, "EM-DAT / NDMA India Reports");
            saveHist(chennai, "CYCLONE", "Cyclone Michaung (2023)", "HIGH", LocalDate.of(2023, 12, 4), 17, "IMD / Tamil Nadu Govt Reports");
            saveHist(kochi, "FLOOD", "2018 Kerala Floods", "CRITICAL", LocalDate.of(2018, 8, 16), 483, "CWC / Kerala SDMA / EM-DAT");
            saveHist(wayanad, "LANDSLIDE", "2024 Wayanad Landslides", "CRITICAL", LocalDate.of(2024, 7, 30), 231, "NDMA / GSI / Kerala SDMA");
            saveHist(vizag, "CYCLONE", "Cyclone Hudhud (2014)", "CRITICAL", LocalDate.of(2014, 10, 12), 124, "IMD / APSDMA / EM-DAT");
            saveHist(kodagu, "LANDSLIDE", "2018 Kodagu Floods and Landslides", "HIGH", LocalDate.of(2018, 8, 15), 20, "KSNDMC / GSI");
            saveHist(madurai, "HEATWAVE", "2015 Indian Heatwave (Southern Plains)", "HIGH", LocalDate.of(2015, 5, 24), 2500, "IMD / NDMA");
            saveHist(nagapattinam, "CYCLONE", "Cyclone Gaja (2018)", "HIGH", LocalDate.of(2018, 11, 16), 52, "IMD / TNSDMA");
        }

        if (settingRepository.count() == 0) {
            saveSetting("WEATHER_POLL_INTERVAL_MINUTES", "15", "WEATHER", "Interval in minutes for refreshing live Open-Meteo weather");
            saveSetting("ALERT_AUTO_EXPIRY_HOURS", "24", "ALERTS", "Default expiry window in hours for disaster alerts");
            saveSetting("AI_RISK_HIGH_THRESHOLD", "0.65", "AI_ENGINE", "Risk score threshold for HIGH classification");
            saveSetting("AI_RISK_CRITICAL_THRESHOLD", "0.85", "AI_ENGINE", "Risk score threshold for CRITICAL classification");
            saveSetting("DEMO_FALLBACK_MODE", "true", "SYSTEM", "Allow labeled baseline fallback when ML or external API is unreachable");
        }
    }

    private Role ensureRole(String name, String desc) {
        return roleRepository.findByName(name).orElseGet(() -> {
            Role r = new Role();
            r.setName(name);
            r.setDescription(desc);
            return roleRepository.save(r);
        });
    }

    private void seedUser(String username, String email, String fullName, String roleName, String state, String city, String rawPassword) {
        if (userRepository.existsByUsername(username)) return;
        Role role = roleRepository.findByName(roleName).orElseThrow();
        User u = new User();
        u.setUsername(username);
        u.setEmail(email);
        u.setFullName(fullName);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setEnabled(true);
        User saved = userRepository.save(u);

        UserProfile p = new UserProfile();
        p.setUser(saved);
        p.setState(state);
        p.setCity(city);
        p.setRegion("South India");
        profileRepository.save(p);
    }

    private Location saveLoc(String name, String state, double lat, double lon, double elev, long pop, String cats, String risk) {
        Location l = new Location();
        l.setName(name);
        l.setState(state);
        l.setLatitude(lat);
        l.setLongitude(lon);
        l.setElevationM(elev);
        l.setPopulation(pop);
        l.setDisasterProneCategories(cats);
        l.setBaselineRiskLevel(risk);
        l.setMonitored(true);
        return locationRepository.save(l);
    }

    private void saveContact(Location loc, String org, String cat, String phone, String addr) {
        EmergencyContact c = new EmergencyContact();
        c.setLocation(loc);
        c.setOrganizationName(org);
        c.setCategory(cat);
        c.setPhoneNumber(phone);
        c.setAddress(addr);
        c.setVerifiedOfficial(true);
        contactRepository.save(c);
    }

    private void saveTeam(String name, String spec, Location loc, int count, String status, String contact) {
        ResponseTeam t = new ResponseTeam();
        t.setName(name);
        t.setSpecialization(spec);
        t.setLocation(loc);
        t.setMemberCount(count);
        t.setStatus(status);
        t.setContactNumber(contact);
        teamRepository.save(t);
    }

    private void saveHist(Location loc, String cat, String name, String sev, LocalDate date, int cas, String src) {
        HistoricalDisaster h = new HistoricalDisaster();
        h.setLocation(loc);
        h.setDisasterCategory(cat);
        h.setEventName(name);
        h.setSeverity(sev);
        h.setEventDate(date);
        h.setCasualties(cas);
        h.setDataSource(src);
        historicalRepository.save(h);
    }

    private void saveSetting(String key, String val, String cat, String desc) {
        SystemSetting s = new SystemSetting();
        s.setSettingKey(key);
        s.setSettingValue(val);
        s.setCategory(cat);
        s.setDescription(desc);
        settingRepository.save(s);
    }
}
