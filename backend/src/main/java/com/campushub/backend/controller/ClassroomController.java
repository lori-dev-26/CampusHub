package com.campushub.backend.controller;

import com.campushub.backend.dto.ClassroomRequestDTO;
import com.campushub.backend.dto.ClassroomResponseDTO;
import com.campushub.backend.service.ClassroomService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classrooms")
public class ClassroomController {

    private final ClassroomService classroomService;

    public ClassroomController(ClassroomService classroomService) {
        this.classroomService = classroomService;
    }

    // =========================
    // CREATE
    // =========================

    @PostMapping
    public ResponseEntity<ClassroomResponseDTO> createClassroom(
            @Valid @RequestBody ClassroomRequestDTO requestDTO) {

        return ResponseEntity.ok(
                classroomService.createClassroom(requestDTO)
        );
    }

    // =========================
    // GET ALL
    // =========================

    @GetMapping
    public ResponseEntity<List<ClassroomResponseDTO>> getAllClassrooms() {

        return ResponseEntity.ok(
                classroomService.getAllClassrooms()
        );
    }

    // =========================
    // GET BY ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<ClassroomResponseDTO> getClassroomById(
            @PathVariable Long id) {

        return classroomService.getClassroomById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // UPDATE
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<ClassroomResponseDTO> updateClassroom(
            @PathVariable Long id,
            @Valid @RequestBody ClassroomRequestDTO requestDTO) {

        return classroomService.updateClassroom(id, requestDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // =========================
    // DELETE
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClassroom(
            @PathVariable Long id) {

        boolean deleted =
                classroomService.deleteClassroom(id);

        if (deleted) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }
}