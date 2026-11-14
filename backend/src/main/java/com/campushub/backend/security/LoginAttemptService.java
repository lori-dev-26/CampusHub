package com.campushub.backend.security;

import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limiteaza incercarile de login esuate per username.
 *
 * Dupa MAX_ATTEMPTS esecuri consecutive, username-ul este blocat
 * pentru LOCK_DURATION. Un login reusit reseteaza contorul.
 * Starea este tinuta in memorie (suficient pentru o singura instanta).
 */
@Component
public class LoginAttemptService {

    static final int MAX_ATTEMPTS = 5;

    static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private static class Attempt {
        int failures;
        Instant lockedUntil;
    }

    private final ConcurrentHashMap<String, Attempt> attempts =
            new ConcurrentHashMap<>();

    private String key(String username) {
        return username == null
                ? ""
                : username.trim().toLowerCase(Locale.ROOT);
    }

    public boolean isBlocked(String username) {

        Attempt attempt = attempts.get(key(username));

        if (attempt == null || attempt.lockedUntil == null) {
            return false;
        }

        if (Instant.now().isAfter(attempt.lockedUntil)) {
            attempts.remove(key(username));
            return false;
        }

        return true;
    }

    public void loginFailed(String username) {

        attempts.compute(key(username), (k, attempt) -> {

            if (attempt == null) {
                attempt = new Attempt();
            }

            attempt.failures++;

            if (attempt.failures >= MAX_ATTEMPTS) {
                attempt.lockedUntil =
                        Instant.now().plus(LOCK_DURATION);
            }

            return attempt;
        });
    }

    public void loginSucceeded(String username) {
        attempts.remove(key(username));
    }
}
