package com.campushub.backend.repository;

import com.campushub.backend.model.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ClassroomRepository
        extends JpaRepository<Classroom, Long> {

    boolean existsByBuildingAndRoomNumber(
            String building,
            String roomNumber);

    boolean existsByBuildingAndRoomNumberAndIdNot(
            String building,
            String roomNumber,
            Long id);
}