package com.campushub.backend.controller;

import com.campushub.backend.dto.CourseRequestDTO;
import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    // =========================
    // CREATE
    // ADMIN ONLY
    // =========================

    @PostMapping
    public ResponseEntity<CourseResponseDTO> createCourse(
            @Valid @RequestBody CourseRequestDTO requestDTO) {

        return ResponseEntity.ok(
                courseService.createCourse(requestDTO)
        );
    }

    // =========================
    // GET ALL
    // ADMIN / TEACHER / STUDENT
    // =========================

    @GetMapping
    public ResponseEntity<List<CourseResponseDTO>> getAllCourses(
            Authentication authentication) {

        return ResponseEntity.ok(
                courseService.getAllCourses(
                        authentication.getName()
                )
        );
    }

    // =========================
    // GET BY ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponseDTO> getCourseById(
            @PathVariable Long id,
            Authentication authentication) {

        return courseService.getCourseById(
                        id,
                        authentication.getName()
                )
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(403).build());
    }

    // =========================
    // UPDATE
    // ADMIN ONLY
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<CourseResponseDTO> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseRequestDTO requestDTO) {

        return courseService.updateCourse(id, requestDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // DELETE
    // ADMIN ONLY
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable Long id) {

        boolean deleted =
                courseService.deleteCourse(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // =========================
    // GET STUDENTS
    // ADMIN / TEACHER
    // =========================

    @GetMapping("/{courseId}/students")
    public ResponseEntity<List<StudentResponseDTO>> getCourseStudents(
            @PathVariable Long courseId,
            Authentication authentication) {

        return courseService.getCourseStudents(
                        courseId,
                        authentication.getName()
                )
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(403).build());
    }

    // =========================
    // ASSIGN TEACHER
    // ADMIN ONLY
    // =========================

    @PostMapping("/{courseId}/teacher/{teacherId}")
    public ResponseEntity<Void> assignTeacherToCourse(
            @PathVariable Long courseId,
            @PathVariable Long teacherId) {

        boolean assigned =
                courseService.assignTeacherToCourse(
                        courseId,
                        teacherId
                );

        if (!assigned) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok().build();
    }

    // =========================
    // ASSIGN CLASSROOM
    // ADMIN ONLY
    // =========================

    @PostMapping("/{courseId}/classroom/{classroomId}")
    public ResponseEntity<Void> assignClassroomToCourse(
            @PathVariable Long courseId,
            @PathVariable Long classroomId) {

        boolean assigned =
                courseService.assignClassroomToCourse(
                        courseId,
                        classroomId
                );

        if (!assigned) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok().build();
    }
}