package com.campushub.backend.service;

import com.campushub.backend.dto.AuthResponseDTO;
import com.campushub.backend.dto.ChangePasswordRequestDTO;
import com.campushub.backend.dto.LoginRequestDTO;
import com.campushub.backend.dto.UpdateProfileRequestDTO;
import com.campushub.backend.exception.TooManyAttemptsException;
import com.campushub.backend.model.User;
import com.campushub.backend.security.LoginAttemptService;
import com.campushub.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginAttemptService loginAttemptService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            LoginAttemptService loginAttemptService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.loginAttemptService = loginAttemptService;
    }

    // =========================
    // LOGIN
    // =========================

    public String login(LoginRequestDTO requestDTO) {

        String username = requestDTO.getUsername();

        if (loginAttemptService.isBlocked(username)) {

            throw new TooManyAttemptsException(
                    "Prea multe incercari esuate. Incearca din nou peste 15 minute."
            );
        }

        User user = userRepository
                .findByUsername(username)
                .orElse(null);

        if (user == null
                || !passwordEncoder.matches(
                requestDTO.getPassword(),
                user.getPassword())) {

            loginAttemptService.loginFailed(username);

            throw new IllegalArgumentException(
                    "Username sau parola incorecta"
            );
        }

        loginAttemptService.loginSucceeded(username);

        return jwtService.generateToken(
                user.getUsername()
        );
    }

    // =========================
    // CURRENT USER
    // =========================

    public AuthResponseDTO getCurrentUser(String username) {

        User user = userRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        Long studentId = null;
        Long teacherId = null;

        if (user.getStudent() != null) {
            studentId = user.getStudent().getId();
        }

        if (user.getTeacher() != null) {
            teacherId = user.getTeacher().getId();
        }

        AuthResponseDTO response = new AuthResponseDTO(
                user.getUsername(),
                user.getRole(),
                studentId,
                teacherId
        );

        if (user.getStudent() != null) {
            response.setFirstName(user.getStudent().getFirstName());
            response.setLastName(user.getStudent().getLastName());
        } else if (user.getTeacher() != null) {
            response.setFirstName(user.getTeacher().getFirstName());
            response.setLastName(user.getTeacher().getLastName());
        } else {
            response.setFirstName(user.getFirstName());
            response.setLastName(user.getLastName());
        }

        return response;
    }


    // =========================
    // UPDATE ADMIN PROFILE (NAME)
    // =========================

    public void updateAdminName(
            String username,
            UpdateProfileRequestDTO requestDTO) {

        User user = userRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        if (!user.isAdmin()) {
            throw new IllegalArgumentException(
                    "Doar administratorii isi pot modifica numele de aici"
            );
        }

        user.setFirstName(requestDTO.getFirstName().trim());
        user.setLastName(requestDTO.getLastName().trim());

        userRepository.save(user);
    }

    // =========================
    // CHANGE PASSWORD
    // =========================

    public void changePassword(
            String username,
            ChangePasswordRequestDTO requestDTO) {

        User user = userRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        if (!passwordEncoder.matches(
                requestDTO.getCurrentPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Parola curenta este incorecta"
            );
        }

        if (passwordEncoder.matches(
                requestDTO.getNewPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Parola noua trebuie sa fie diferita de parola curenta"
            );
        }

        user.setPassword(
                passwordEncoder.encode(
                        requestDTO.getNewPassword()
                )
        );

        userRepository.save(user);
    }
}