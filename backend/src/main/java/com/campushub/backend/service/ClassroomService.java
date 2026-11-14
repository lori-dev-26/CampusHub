package com.campushub.backend.service;

import com.campushub.backend.dto.ClassroomRequestDTO;
import com.campushub.backend.dto.ClassroomResponseDTO;
import com.campushub.backend.mapper.ClassroomMapper;
import com.campushub.backend.model.Classroom;
import com.campushub.backend.repository.ClassroomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClassroomService {

    private final ClassroomRepository classroomRepository;

    public ClassroomService(ClassroomRepository classroomRepository) {
        this.classroomRepository = classroomRepository;
    }

    // CREATE
    public ClassroomResponseDTO createClassroom(
            ClassroomRequestDTO requestDTO) {

        if (classroomRepository.existsByBuildingAndRoomNumber(
                requestDTO.getBuilding(),
                requestDTO.getRoomNumber())) {

            throw new IllegalArgumentException(
                    "Exista deja o sala cu aceasta cladire si acest numar"
            );
        }

        Classroom classroom = new Classroom();

        classroom.setBuilding(requestDTO.getBuilding());
        classroom.setRoomNumber(requestDTO.getRoomNumber());
        classroom.setCapacity(requestDTO.getCapacity());

        Classroom savedClassroom =
                classroomRepository.save(classroom);

        return ClassroomMapper.toResponseDTO(savedClassroom);
    }

    // GET ALL
    public List<ClassroomResponseDTO> getAllClassrooms() {

        return classroomRepository.findAll()
                .stream()
                .map(ClassroomMapper::toResponseDTO)
                .toList();
    }

    // GET BY ID
    public Optional<ClassroomResponseDTO> getClassroomById(Long id) {

        return classroomRepository.findById(id)
                .map(ClassroomMapper::toResponseDTO);
    }

    // UPDATE
    public Optional<ClassroomResponseDTO> updateClassroom(
            Long id,
            ClassroomRequestDTO requestDTO) {

        if (classroomRepository.existsByBuildingAndRoomNumberAndIdNot(
                requestDTO.getBuilding(),
                requestDTO.getRoomNumber(),
                id)) {

            throw new IllegalArgumentException(
                    "Exista deja o sala cu aceasta cladire si acest numar"
            );
        }

        return classroomRepository.findById(id)
                .map(existingClassroom -> {

                    existingClassroom.setBuilding(requestDTO.getBuilding());
                    existingClassroom.setRoomNumber(requestDTO.getRoomNumber());
                    existingClassroom.setCapacity(requestDTO.getCapacity());

                    Classroom savedClassroom =
                            classroomRepository.save(existingClassroom);

                    return ClassroomMapper.toResponseDTO(savedClassroom);
                });
    }

    // DELETE
    public boolean deleteClassroom(Long id) {

        if (!classroomRepository.existsById(id)) {
            return false;
        }

        classroomRepository.deleteById(id);

        return true;
    }
}