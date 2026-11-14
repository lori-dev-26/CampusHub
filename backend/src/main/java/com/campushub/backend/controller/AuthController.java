package com.campushub.backend.controller;

import com.campushub.backend.dto.AuthResponseDTO;
import com.campushub.backend.dto.ChangePasswordRequestDTO;
import com.campushub.backend.dto.LoginRequestDTO;
import com.campushub.backend.dto.UpdateProfileRequestDTO;
import com.campushub.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // =========================
    // LOGIN
    // =========================

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(
            @Valid @RequestBody LoginRequestDTO requestDTO) {

        String token = authService.login(requestDTO);

        return ResponseEntity.ok(
                Map.of("token", token)
        );
    }

    // =========================
    // CURRENT USER
    // =========================

    @GetMapping("/me")
    public ResponseEntity<AuthResponseDTO> getCurrentUser(
            Authentication authentication) {

        String username = authentication.getName();

        return ResponseEntity.ok(
                authService.getCurrentUser(username)
        );
    }

    // =========================
    // CHANGE PASSWORD
    // =========================

    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordRequestDTO requestDTO,
            Authentication authentication) {

        authService.changePassword(
                authentication.getName(),
                requestDTO
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Parola a fost schimbata cu succes."
                )
        );
    }

    // =========================
    // UPDATE ADMIN NAME
    // =========================

    @PutMapping("/profile")
    public ResponseEntity<Map<String, String>> updateProfile(
            @Valid @RequestBody UpdateProfileRequestDTO requestDTO,
            Authentication authentication) {

        authService.updateAdminName(
                authentication.getName(),
                requestDTO
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Numele a fost salvat cu succes."
                )
        );
    }
}
