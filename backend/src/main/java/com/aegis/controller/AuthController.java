package com.aegis.controller;

import com.aegis.service.AuthService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 50) String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank String fullName,
            String phone,
            String state,
            String city
    ) {}

    public record LoginRequest(
            @NotBlank String usernameOrEmail,
            @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(@NotBlank String token, @NotBlank @Size(min = 6) String newPassword) {}

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody @jakarta.validation.Valid RegisterRequest req) {
        return authService.register(req.username(), req.email(), req.password(), req.fullName(), req.phone(), req.state(), req.city());
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody @jakarta.validation.Valid LoginRequest req) {
        return authService.login(req.usernameOrEmail(), req.password());
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@RequestBody @jakarta.validation.Valid ForgotPasswordRequest req) {
        return authService.requestPasswordReset(req.email());
    }

    @PostMapping("/reset-password")
    public Map<String, Object> resetPassword(@RequestBody @jakarta.validation.Valid ResetPasswordRequest req) {
        return authService.confirmPasswordReset(req.token(), req.newPassword());
    }
}
