package com.campushub.backend.controller;

import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.TeacherRequestDTO;
import com.campushub.backend.dto.TeacherResponseDTO;
import com.campushub.backend.service.TeacherService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teachers")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    // =========================
    // CREATE TEACHER
    // ADMIN ONLY
    // =========================

    @PostMapping
    public ResponseEntity<TeacherResponseDTO> createTeacher(
            @Valid @RequestBody TeacherRequestDTO requestDTO) {

        TeacherResponseDTO teacher =
                teacherService.createTeacher(requestDTO);

        return ResponseEntity.ok(teacher);
    }

    // =========================
    // GET ALL TEACHERS
    // ADMIN ONLY
    // =========================

    @GetMapping
    public ResponseEntity<List<TeacherResponseDTO>> getAllTeachers(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                teacherService.getAllTeachers()
        );
    }

    // =========================
    // GET TEACHER BY ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<TeacherResponseDTO> getTeacherById(
            @PathVariable Long id,
            Authentication authentication) {

        if (!isAdmin(authentication)
                && !isTeacherOwner(id, authentication)) {

            return ResponseEntity.status(403).build();
        }

        return teacherService.getTeacherById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // UPDATE TEACHER
    // ADMIN ONLY
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<TeacherResponseDTO> updateTeacher(
            @PathVariable Long id,
            @Valid @RequestBody TeacherRequestDTO requestDTO,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        return teacherService.updateTeacher(id, requestDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // DELETE TEACHER
    // ADMIN ONLY
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTeacher(
            @PathVariable Long id,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        boolean deleted =
                teacherService.deleteTeacher(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // =========================
    // GET TEACHER COURSES
    // ADMIN + OWNER TEACHER
    // =========================

    @GetMapping("/{id}/courses")
    public ResponseEntity<List<CourseResponseDTO>> getTeacherCourses(
            @PathVariable Long id,
            Authentication authentication) {

        if (!isAdmin(authentication)
                && !teacherService.canAccessTeacherCourses(
                id,
                authentication.getName())) {

            return ResponseEntity.status(403).build();
        }

        return teacherService.getTeacherCourses(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // SECURITY HELPERS
    // =========================

    private boolean isAdmin(
            Authentication authentication) {

        if (authentication == null) {
            return false;
        }

        return authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_ADMIN")
                );
    }

    private boolean isTeacherOwner(
            Long teacherId,
            Authentication authentication) {

        if (authentication == null) {
            return false;
        }

        return teacherService.canAccessTeacherCourses(
                teacherId,
                authentication.getName()
        );
    }
}