package com.campushub.backend.controller;

import com.campushub.backend.dto.CourseCatalogDTO;
import com.campushub.backend.dto.GradeEntryRequestDTO;
import com.campushub.backend.dto.StudentCatalogDTO;
import com.campushub.backend.dto.StudentCourseResultDTO;
import com.campushub.backend.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }


    // =========================
    // CATALOGUL UNUI STUDENT
    // ADMIN sau studentul respectiv
    // =========================

    @GetMapping("/student/{studentId}")
    public ResponseEntity<StudentCatalogDTO> getStudentCatalog(
            @PathVariable Long studentId,
            Authentication authentication) {

        if (isAdmin(authentication)
                || catalogService.isStudentOwner(
                studentId,
                authentication.getName())) {

            return ResponseEntity.ok(
                    catalogService.getStudentCatalog(studentId)
            );
        }

        return ResponseEntity.status(403).build();
    }


    // =========================
    // CATALOGUL UNEI MATERII
    // ADMIN sau profesorul materiei
    // =========================

    @GetMapping("/course/{courseId}")
    public ResponseEntity<CourseCatalogDTO> getCourseCatalog(
            @PathVariable Long courseId,
            Authentication authentication) {

        if (!canManageCourse(courseId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                catalogService.getCourseCatalog(courseId)
        );
    }


    // =========================
    // ADAUGARE NOTA
    // ADMIN sau profesorul materiei
    // =========================

    @PostMapping("/student/{studentId}/course/{courseId}/grades")
    public ResponseEntity<StudentCourseResultDTO> addGrade(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @Valid @RequestBody GradeEntryRequestDTO requestDTO,
            Authentication authentication) {

        if (!canManageCourse(courseId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                catalogService.addGrade(
                        studentId,
                        courseId,
                        requestDTO
                )
        );
    }


    // =========================
    // MODIFICARE NOTA
    // =========================

    @PutMapping("/grades/{entryId}")
    public ResponseEntity<StudentCourseResultDTO> updateGrade(
            @PathVariable Long entryId,
            @Valid @RequestBody GradeEntryRequestDTO requestDTO,
            Authentication authentication) {

        if (!canManageEntry(entryId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                catalogService.updateGrade(entryId, requestDTO)
        );
    }


    // =========================
    // STERGERE NOTA
    // =========================

    @DeleteMapping("/grades/{entryId}")
    public ResponseEntity<StudentCourseResultDTO> deleteGrade(
            @PathVariable Long entryId,
            Authentication authentication) {

        if (!canManageEntry(entryId, authentication)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(
                catalogService.deleteGrade(entryId)
        );
    }


    // =========================
    // ACCES
    // =========================

    private boolean canManageCourse(
            Long courseId,
            Authentication authentication) {

        return isAdmin(authentication)
                || catalogService.isTeacherOfCourse(
                courseId,
                authentication.getName()
        );
    }

    private boolean canManageEntry(
            Long entryId,
            Authentication authentication) {

        if (isAdmin(authentication)) {
            return true;
        }

        return catalogService.getCourseIdOfEntry(entryId)
                .map(courseId -> catalogService.isTeacherOfCourse(
                        courseId,
                        authentication.getName()
                ))
                .orElse(false);
    }

    private boolean isAdmin(Authentication authentication) {

        if (authentication == null) {
            return false;
        }

        return authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );
    }
}
