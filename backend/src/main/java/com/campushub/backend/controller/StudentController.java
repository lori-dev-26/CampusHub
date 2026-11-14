package com.campushub.backend.controller;

import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.StudentRequestDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // =========================
    // CREATE STUDENT
    // ADMIN ONLY
    // =========================

    @PostMapping
    public ResponseEntity<StudentResponseDTO> createStudent(
            @Valid @RequestBody StudentRequestDTO requestDTO,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                studentService.createStudent(requestDTO)
        );
    }

    // =========================
    // GET ALL STUDENTS
    // ADMIN ONLY
    // =========================

    @GetMapping
    public ResponseEntity<List<StudentResponseDTO>> getAllStudents(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                studentService.getAllStudents()
        );
    }

    // =========================
    // GET STUDENT BY ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponseDTO> getStudentById(
            @PathVariable Long id,
            Authentication authentication) {

        if (!canAccessStudent(id, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return studentService.getStudentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // UPDATE STUDENT
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<StudentResponseDTO> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequestDTO requestDTO,
            Authentication authentication) {

        if (!canAccessStudent(id, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return studentService.updateStudent(id, requestDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // DELETE STUDENT
    // ADMIN ONLY
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(
            @PathVariable Long id,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(403).build();
        }

        boolean deleted =
                studentService.deleteStudent(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // =========================
    // ENROLL IN COURSE
    // =========================

    @PostMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Void> enrollStudentInCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            Authentication authentication) {

        if (!canAccessStudent(studentId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        boolean enrolled =
                studentService.enrollStudentInCourse(
                        studentId,
                        courseId
                );

        if (!enrolled) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // =========================
    // GET STUDENT COURSES
    // =========================

    @GetMapping("/{studentId}/courses")
    public ResponseEntity<List<CourseResponseDTO>> getStudentCourses(
            @PathVariable Long studentId,
            Authentication authentication) {

        if (!canAccessStudent(studentId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return studentService.getStudentCourses(studentId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // REMOVE COURSE
    // =========================

    @DeleteMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Void> removeStudentFromCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            Authentication authentication) {

        if (!canAccessStudent(studentId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        boolean removed =
                studentService.removeStudentFromCourse(
                        studentId,
                        courseId
                );

        if (!removed) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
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
                .map(GrantedAuthority::getAuthority)
                .anyMatch("ROLE_ADMIN"::equals);
    }

    private boolean canAccessStudent(
            Long studentId,
            Authentication authentication) {

        if (authentication == null) {
            return false;
        }

        // ADMIN poate accesa orice student
        if (isAdmin(authentication)) {
            return true;
        }

        // STUDENT poate accesa doar propriul student
        String username = authentication.getName();

        return studentService.isStudentOwner(
                studentId,
                username
        );
    }
}