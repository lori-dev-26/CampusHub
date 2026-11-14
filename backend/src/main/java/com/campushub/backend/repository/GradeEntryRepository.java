package com.campushub.backend.repository;

import com.campushub.backend.model.GradeEntry;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GradeEntryRepository
        extends JpaRepository<GradeEntry, Long> {

    @EntityGraph(attributePaths = {"student", "course"})
    List<GradeEntry> findByStudentId(Long studentId);

    @EntityGraph(attributePaths = {"student", "course"})
    List<GradeEntry> findByCourseId(Long courseId);

    @EntityGraph(attributePaths = {"student", "course"})
    List<GradeEntry> findByStudentIdAndCourseId(
            Long studentId,
            Long courseId
    );
}
