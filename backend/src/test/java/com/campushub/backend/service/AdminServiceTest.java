package com.campushub.backend.service;

import com.campushub.backend.dto.AdminUpdateUserRequestDTO;
import com.campushub.backend.model.Role;
import com.campushub.backend.model.User;
import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.repository.TeacherRepository;
import com.campushub.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private TeacherRepository teacherRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AdminService adminService;

    @BeforeEach
    void setUp() {

        adminService = new AdminService(
                teacherRepository,
                studentRepository,
                userRepository,
                passwordEncoder
        );
    }

    private User admin(Long id, String username) {

        User user = new User(username, "hash", Role.ADMIN);
        user.setId(id);

        return user;
    }

    // =========================
    // DELETE
    // =========================

    @Test
    void adminCannotDeleteOwnAccount() {

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(admin(1L, "admin")));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> adminService.deleteUser(1L, "admin")
        );

        assertEquals(
                "Nu iti poti sterge propriul cont",
                exception.getMessage()
        );

        verify(userRepository, never()).delete(any());
    }

    @Test
    void lastAdminCannotBeDeleted() {

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(admin(2L, "admin2")));

        when(userRepository.countByRole(Role.ADMIN))
                .thenReturn(1L);

        assertThrows(
                IllegalArgumentException.class,
                () -> adminService.deleteUser(2L, "altcineva")
        );

        verify(userRepository, never()).delete(any());
    }

    @Test
    void adminCanBeDeletedWhenOthersExist() {

        User target = admin(2L, "admin2");

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(target));

        when(userRepository.countByRole(Role.ADMIN))
                .thenReturn(2L);

        adminService.deleteUser(2L, "admin");

        verify(userRepository).delete(target);
    }

    // =========================
    // UPDATE
    // =========================

    @Test
    void adminCannotChangeOwnUsername() {

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(admin(1L, "admin")));

        AdminUpdateUserRequestDTO request =
                new AdminUpdateUserRequestDTO();

        request.setUsername("nou");

        assertThrows(
                IllegalArgumentException.class,
                () -> adminService.updateUser(1L, request, "admin")
        );

        verify(userRepository, never()).save(any());
    }

    @Test
    void duplicateUsernameIsRejected() {

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(admin(2L, "admin2")));

        when(userRepository.existsByUsername("ocupat"))
                .thenReturn(true);

        AdminUpdateUserRequestDTO request =
                new AdminUpdateUserRequestDTO();

        request.setUsername("ocupat");

        assertThrows(
                IllegalArgumentException.class,
                () -> adminService.updateUser(2L, request, "admin")
        );
    }

    @Test
    void passwordIsKeptWhenLeftEmpty() {

        User target = admin(2L, "admin2");

        when(userRepository.findById(2L))
                .thenReturn(Optional.of(target));

        AdminUpdateUserRequestDTO request =
                new AdminUpdateUserRequestDTO();

        request.setUsername("admin2");
        request.setFirstName("Ana");
        request.setLastName("Pop");

        adminService.updateUser(2L, request, "admin");

        assertEquals("hash", target.getPassword());
        assertEquals("Ana", target.getFirstName());

        verify(passwordEncoder, never()).encode(any());
    }
}
