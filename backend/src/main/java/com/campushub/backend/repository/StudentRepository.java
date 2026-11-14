package com.campushub.backend.repository;

import com.campushub.backend.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByStudentNumber(String studentNumber);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByStudentNumberAndIdNot(String studentNumber, Long id);
}