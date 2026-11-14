package com.campushub.backend.service;

import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.TeacherRequestDTO;
import com.campushub.backend.dto.TeacherResponseDTO;
import com.campushub.backend.mapper.CourseMapper;
import com.campushub.backend.mapper.TeacherMapper;
import com.campushub.backend.model.Teacher;
import com.campushub.backend.repository.TeacherRepository;
import com.campushub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;

    public TeacherService(
            TeacherRepository teacherRepository,
            UserRepository userRepository) {

        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
    }

    // =========================
    // CREATE
    // =========================

    public TeacherResponseDTO createTeacher(
            TeacherRequestDTO requestDTO) {

        if (teacherRepository.existsByEmail(requestDTO.getEmail())) {
            throw new IllegalArgumentException(
                    "Exista deja un profesor cu aceasta adresa de email"
            );
        }

        Teacher teacher = new Teacher();

        teacher.setFirstName(requestDTO.getFirstName());
        teacher.setLastName(requestDTO.getLastName());
        teacher.setEmail(requestDTO.getEmail());
        teacher.setDepartment(requestDTO.getDepartment());

        Teacher savedTeacher =
                teacherRepository.save(teacher);

        return TeacherMapper.toResponseDTO(savedTeacher);
    }

    // =========================
    // GET ALL
    // =========================

    public List<TeacherResponseDTO> getAllTeachers() {

        return teacherRepository.findAll()
                .stream()
                .map(TeacherMapper::toResponseDTO)
                .toList();
    }

    // =========================
    // GET BY ID
    // =========================

    public Optional<TeacherResponseDTO> getTeacherById(Long id) {

        return teacherRepository.findById(id)
                .map(TeacherMapper::toResponseDTO);
    }

    // =========================
    // UPDATE
    // =========================

    public Optional<TeacherResponseDTO> updateTeacher(
            Long id,
            TeacherRequestDTO requestDTO) {

        if (teacherRepository.existsByEmailAndIdNot(
                requestDTO.getEmail(),
                id)) {

            throw new IllegalArgumentException(
                    "Exista deja un profesor cu aceasta adresa de email"
            );
        }

        return teacherRepository.findById(id)
                .map(existingTeacher -> {

                    existingTeacher.setFirstName(
                            requestDTO.getFirstName()
                    );

                    existingTeacher.setLastName(
                            requestDTO.getLastName()
                    );

                    existingTeacher.setEmail(
                            requestDTO.getEmail()
                    );

                    existingTeacher.setDepartment(
                            requestDTO.getDepartment()
                    );

                    Teacher savedTeacher =
                            teacherRepository.save(existingTeacher);

                    return TeacherMapper.toResponseDTO(
                            savedTeacher
                    );
                });
    }

    // =========================
    // DELETE
    // =========================

    public boolean deleteTeacher(Long id) {

        if (!teacherRepository.existsById(id)) {
            return false;
        }

        teacherRepository.deleteById(id);

        return true;
    }

    // =========================
    // GET TEACHER COURSES
    // =========================

    public Optional<List<CourseResponseDTO>> getTeacherCourses(
            Long teacherId) {

        return teacherRepository.findById(teacherId)
                .map(teacher ->
                        teacher.getCourses()
                                .stream()
                                .map(CourseMapper::toResponseDTO)
                                .toList()
                );
    }

    // =========================
    // CHECK TEACHER OWNER
    // =========================

    public boolean canAccessTeacherCourses(
            Long teacherId,
            String username) {

        return userRepository.findByUsername(username)
                .map(user ->
                        user.getTeacher() != null
                                && user.getTeacher()
                                .getId()
                                .equals(teacherId)
                )
                .orElse(false);
    }
}