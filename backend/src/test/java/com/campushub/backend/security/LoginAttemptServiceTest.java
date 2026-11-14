package com.campushub.backend.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LoginAttemptServiceTest {

    @Test
    void blocksUsernameAfterTooManyFailures() {

        LoginAttemptService service = new LoginAttemptService();

        for (int i = 0; i < LoginAttemptService.MAX_ATTEMPTS - 1; i++) {
            service.loginFailed("andrei");
        }

        assertFalse(service.isBlocked("andrei"));

        service.loginFailed("andrei");

        assertTrue(service.isBlocked("andrei"));
        assertTrue(service.isBlocked("  ANDREI "));
    }

    @Test
    void successfulLoginResetsCounter() {

        LoginAttemptService service = new LoginAttemptService();

        for (int i = 0; i < LoginAttemptService.MAX_ATTEMPTS - 1; i++) {
            service.loginFailed("maria");
        }

        service.loginSucceeded("maria");
        service.loginFailed("maria");

        assertFalse(service.isBlocked("maria"));
    }

    @Test
    void otherUsersAreNotAffected() {

        LoginAttemptService service = new LoginAttemptService();

        for (int i = 0; i < LoginAttemptService.MAX_ATTEMPTS; i++) {
            service.loginFailed("ion");
        }

        assertTrue(service.isBlocked("ion"));
        assertFalse(service.isBlocked("elena"));
    }
}
