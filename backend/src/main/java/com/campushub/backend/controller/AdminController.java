package com.campushub.backend.controller;

import com.campushub.backend.dto.AdminCreateAdminRequestDTO;
import com.campushub.backend.dto.AdminCreateStudentRequestDTO;
import com.campushub.backend.dto.AdminCreateTeacherRequestDTO;
import com.campushub.backend.dto.AdminUpdateUserRequestDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.dto.TeacherResponseDTO;
import com.campushub.backend.dto.UserResponseDTO;
import com.campushub.backend.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }


    // =========================
    // GET ALL USERS
    // =========================

    @GetMapping("/users")
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {

        return ResponseEntity.ok(
                adminService.getAllUsers()
        );
    }


    // =========================
    // CREATE ADMIN
    // =========================

    @PostMapping("/admins")
    public ResponseEntity<Map<String, String>> createAdmin(
            @Valid @RequestBody AdminCreateAdminRequestDTO requestDTO) {

        adminService.createAdmin(requestDTO);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Administrator creat cu succes"
                )
        );
    }


    // =========================
    // CREATE TEACHER + ACCOUNT
    // =========================

    @PostMapping("/teachers")
    public ResponseEntity<TeacherResponseDTO> createTeacher(
            @Valid @RequestBody AdminCreateTeacherRequestDTO requestDTO) {

        TeacherResponseDTO teacher =
                adminService.createTeacher(requestDTO);

        return ResponseEntity.ok(teacher);
    }


    // =========================
    // CREATE STUDENT + ACCOUNT
    // =========================

    @PostMapping("/students")
    public ResponseEntity<StudentResponseDTO> createStudent(
            @Valid @RequestBody AdminCreateStudentRequestDTO requestDTO) {

        StudentResponseDTO student =
                adminService.createStudent(requestDTO);

        return ResponseEntity.ok(student);
    }


    // =========================
    // UPDATE USER
    // =========================

    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequestDTO requestDTO,
            Authentication authentication) {

        adminService.updateUser(
                id,
                requestDTO,
                authentication.getName()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Utilizatorul a fost actualizat cu succes"
                )
        );
    }


    // =========================
    // DELETE USER
    // =========================

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        adminService.deleteUser(id, authentication.getName());

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Utilizatorul a fost sters cu succes"
                )
        );
    }
}