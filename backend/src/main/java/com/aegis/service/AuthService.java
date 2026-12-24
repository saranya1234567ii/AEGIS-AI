package com.aegis.service;

import com.aegis.entity.Role;
import com.aegis.entity.User;
import com.aegis.entity.UserProfile;
import com.aegis.repository.RoleRepository;
import com.aegis.repository.UserProfileRepository;
import com.aegis.repository.UserRepository;
import com.aegis.security.CustomUserDetailsService;
import com.aegis.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final AuditService auditService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.auditService = auditService;
    }

    @Transactional
    public Map<String, Object> register(String username, String email, String password, String fullName, String phone, String state, String city) {
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered");
        }
        Role role = roleRepository.findByName("NORMAL_USER")
                .orElseThrow(() -> new IllegalStateException("Default role NORMAL_USER not found"));

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setFullName(fullName);
        user.setPhone(phone);
        user.setRole(role);
        user.setEnabled(true);
        User saved = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUser(saved);
        profile.setState(state);
        profile.setCity(city);
        profile.setRegion("India");
        profileRepository.save(profile);

        auditService.log(saved.getId(), saved.getUsername(), "USER_REGISTERED", "User", saved.getId().toString(), "New user registration");

        UserDetails details = userDetailsService.loadUserByUsername(saved.getUsername());
        String token = jwtService.generateToken(details, role.getName());
        return Map.of(
                "token", token,
                "user", toUserDto(saved)
        );
    }

    @Transactional
    public Map<String, Object> login(String usernameOrEmail, String password) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(usernameOrEmail, password));
        User user = userRepository.findByUsername(usernameOrEmail)
                .or(() -> userRepository.findByEmail(usernameOrEmail))
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        UserDetails details = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtService.generateToken(details, user.getRole().getName());
        auditService.log(user.getId(), user.getUsername(), "USER_LOGIN", "User", user.getId().toString(), "Successful JWT login");

        return Map.of(
                "token", token,
                "user", toUserDto(user)
        );
    }

    @Transactional
    public Map<String, Object> requestPasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No account found with that email"));
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(Instant.now().plus(30, ChronoUnit.MINUTES));
        userRepository.save(user);
        auditService.log(user.getId(), user.getUsername(), "PASSWORD_RESET_REQUESTED", "User", user.getId().toString(), "Reset token generated");
        // In production without SMTP, return masked confirmation; for local testing also indicate SMTP status
        return Map.of(
                "message", "Password reset token generated (valid for 30 minutes). Configure SMTP to deliver via email.",
                "resetTokenPreview", token
        );
    }

    @Transactional
    public Map<String, Object> confirmPasswordReset(String token, String newPassword) {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invalid reset token"));
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Reset token has expired");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        auditService.log(user.getId(), user.getUsername(), "PASSWORD_RESET_COMPLETED", "User", user.getId().toString(), "Password updated");
        return Map.of("message", "Password has been reset successfully.");
    }

    public Map<String, Object> toUserDto(User u) {
        return Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "fullName", u.getFullName(),
                "phone", u.getPhone() != null ? u.getPhone() : "",
                "role", u.getRole().getName(),
                "enabled", u.isEnabled()
        );
    }
}
