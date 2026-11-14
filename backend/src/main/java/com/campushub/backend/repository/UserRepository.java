package com.campushub.backend.repository;

import com.campushub.backend.model.Role;
import com.campushub.backend.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    Optional<User> findByStudentId(Long studentId);

    long countByRole(Role role);

    /*
     * Incarca studentul/profesorul asociat in aceeasi interogare
     * (JOIN), in loc de cate o interogare per utilizator (N+1).
     */
    @Override
    @EntityGraph(attributePaths = {"student", "teacher"})
    List<User> findAll();
}
