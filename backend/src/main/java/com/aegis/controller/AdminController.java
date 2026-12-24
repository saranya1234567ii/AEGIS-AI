package com.aegis.controller;

import com.aegis.entity.*;
import com.aegis.repository.*;
import com.aegis.service.AuditService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final LocationRepository locationRepository;
    private final SystemSettingRepository settingRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;

    public AdminController(
            UserRepository userRepository,
            RoleRepository roleRepository,
            LocationRepository locationRepository,
            SystemSettingRepository settingRepository,
            AuditLogRepository auditLogRepository,
            AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.locationRepository = locationRepository;
        this.settingRepository = settingRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditService = auditService;
    }

    public record UpdateRoleRequest(String roleName) {}
    public record UpdateStatusRequest(boolean enabled) {}
    public record UpdateSettingRequest(String value) {}

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return userRepository.findAll().stream().map(u -> Map.<String, Object>of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "fullName", u.getFullName(),
                "role", u.getRole().getName(),
                "enabled", u.isEnabled(),
                "createdAt", u.getCreatedAt().toString()
        )).toList();
    }

    @PatchMapping("/users/{id}/role")
    public Map<String, Object> updateUserRole(@PathVariable Long id, @RequestBody UpdateRoleRequest req, Authentication auth) {
        User u = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Role r = roleRepository.findByName(req.roleName().toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + req.roleName()));
        u.setRole(r);
        userRepository.save(u);
        auditService.log(u.getId(), auth.getName(), "USER_ROLE_UPDATED", "User", id.toString(), "Role -> " + r.getName());
        return Map.of("id", u.getId(), "username", u.getUsername(), "role", r.getName());
    }

    @PatchMapping("/users/{id}/status")
    public Map<String, Object> updateUserStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest req, Authentication auth) {
        User u = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        u.setEnabled(req.enabled());
        userRepository.save(u);
        auditService.log(u.getId(), auth.getName(), "USER_STATUS_UPDATED", "User", id.toString(), "Enabled -> " + req.enabled());
        return Map.of("id", u.getId(), "username", u.getUsername(), "enabled", u.isEnabled());
    }

    @PostMapping("/locations")
    public Location addLocation(@RequestBody Location location, Authentication auth) {
        Location saved = locationRepository.save(location);
        auditService.log(null, auth.getName(), "LOCATION_CREATED", "Location", saved.getId().toString(), saved.getName());
        return saved;
    }

    @GetMapping("/settings")
    public List<SystemSetting> settings() {
        return settingRepository.findAll();
    }

    @PatchMapping("/settings/{key}")
    public SystemSetting updateSetting(@PathVariable String key, @RequestBody UpdateSettingRequest req, Authentication auth) {
        SystemSetting setting = settingRepository.findBySettingKey(key)
                .orElseThrow(() -> new IllegalArgumentException("Setting not found: " + key));
        setting.setSettingValue(req.value());
        SystemSetting saved = settingRepository.save(setting);
        auditService.log(null, auth.getName(), "SETTING_UPDATED", "SystemSetting", key, "Value -> " + req.value());
        return saved;
    }

    @GetMapping("/audit-logs")
    public Page<AuditLog> auditLogs(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "25") int size) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, Math.min(size, 100)));
    }
}
