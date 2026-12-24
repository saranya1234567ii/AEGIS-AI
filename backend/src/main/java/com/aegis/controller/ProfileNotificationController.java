package com.aegis.controller;

import com.aegis.entity.Notification;
import com.aegis.entity.User;
import com.aegis.entity.UserProfile;
import com.aegis.repository.NotificationRepository;
import com.aegis.repository.UserProfileRepository;
import com.aegis.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/me")
public class ProfileNotificationController {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final NotificationRepository notificationRepository;

    public ProfileNotificationController(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            NotificationRepository notificationRepository
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.notificationRepository = notificationRepository;
    }

    public record UpdateProfileRequest(
            String fullName,
            String phone,
            String state,
            String city,
            Boolean notificationEmail,
            Boolean notificationSms,
            Boolean notificationInApp
    ) {}

    @GetMapping("/profile")
    public Map<String, Object> getProfile(Authentication auth) {
        User u = userRepository.findByUsername(auth.getName()).orElseThrow();
        UserProfile p = profileRepository.findByUserId(u.getId()).orElseGet(() -> {
            UserProfile np = new UserProfile();
            np.setUser(u);
            return profileRepository.save(np);
        });
        Map<String, Object> profile = new java.util.LinkedHashMap<>();
        profile.put("id", u.getId());
        profile.put("username", u.getUsername());
        profile.put("email", u.getEmail());
        profile.put("fullName", u.getFullName());
        profile.put("phone", u.getPhone() != null ? u.getPhone() : "");
        profile.put("role", u.getRole().getName());
        profile.put("state", p.getState() != null ? p.getState() : "");
        profile.put("city", p.getCity() != null ? p.getCity() : "");
        profile.put("notificationEmail", p.isNotificationEmail());
        profile.put("notificationSms", p.isNotificationSms());
        profile.put("notificationInApp", p.isNotificationInApp());
        return profile;
    }

    @PutMapping("/profile")
    public Map<String, Object> updateProfile(@RequestBody UpdateProfileRequest req, Authentication auth) {
        User u = userRepository.findByUsername(auth.getName()).orElseThrow();
        if (req.fullName() != null && !req.fullName().isBlank()) u.setFullName(req.fullName());
        if (req.phone() != null) u.setPhone(req.phone());
        userRepository.save(u);

        UserProfile p = profileRepository.findByUserId(u.getId()).orElseGet(() -> {
            UserProfile np = new UserProfile();
            np.setUser(u);
            return np;
        });
        if (req.state() != null) p.setState(req.state());
        if (req.city() != null) p.setCity(req.city());
        if (req.notificationEmail() != null) p.setNotificationEmail(req.notificationEmail());
        if (req.notificationSms() != null) p.setNotificationSms(req.notificationSms());
        if (req.notificationInApp() != null) p.setNotificationInApp(req.notificationInApp());
        profileRepository.save(p);

        return getProfile(auth);
    }

    @GetMapping("/notifications")
    public List<Notification> myNotifications(Authentication auth) {
        User u = userRepository.findByUsername(auth.getName()).orElseThrow();
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(u.getId());
    }

    @PostMapping("/notifications/{id}/read")
    public Notification markRead(@PathVariable Long id, Authentication auth) {
        Notification n = notificationRepository.findById(id).orElseThrow();
        n.setRead(true);
        n.setReadAt(Instant.now());
        return notificationRepository.save(n);
    }
}
