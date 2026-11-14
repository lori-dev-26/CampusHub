package com.campushub.backend.repository;

import com.campushub.backend.model.Grade;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GradeRepository
        extends JpaRepository<Grade, Long> {

    @EntityGraph(attributePaths = {"student", "course"})
    List<Grade> findByStudentId(Long studentId);

    Optional<Grade> findByStudentIdAndCourseId(
            Long studentId,
            Long courseId
    );

    boolean existsByStudentIdAndCourseId(
            Long studentId,
            Long courseId
    );
}