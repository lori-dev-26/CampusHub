package com.campushub.backend.repository;

import com.campushub.backend.model.Course;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, Long id);

    /*
     * Aduce profesorul si sala in aceeasi interogare,
     * evitand cate 2 interogari suplimentare per curs.
     */
    @Override
    @EntityGraph(attributePaths = {"teacher", "classroom"})
    List<Course> findAll();
}
