package com.campushub.backend.service;

import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.StudentRequestDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.mapper.CourseMapper;
import com.campushub.backend.mapper.StudentMapper;
import com.campushub.backend.model.Course;
import com.campushub.backend.model.Student;
import com.campushub.backend.model.User;
import com.campushub.backend.repository.CourseRepository;
import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public StudentService(
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            UserRepository userRepository) {

        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    // =========================
    // CREATE STUDENT
    // =========================

    public StudentResponseDTO createStudent(StudentRequestDTO requestDTO) {

        if (studentRepository.existsByEmail(requestDTO.getEmail())) {
            throw new IllegalArgumentException(
                    "Exista deja un student cu aceasta adresa de email"
            );
        }

        if (studentRepository.existsByStudentNumber(
                requestDTO.getStudentNumber())) {

            throw new IllegalArgumentException(
                    "Exista deja un student cu acest numar matricol"
            );
        }

        Student student = new Student();

        student.setFirstName(requestDTO.getFirstName());
        student.setLastName(requestDTO.getLastName());
        student.setEmail(requestDTO.getEmail());
        student.setStudentNumber(requestDTO.getStudentNumber());
        student.setYearOfStudy(requestDTO.getYearOfStudy());

        Student savedStudent = studentRepository.save(student);

        return StudentMapper.toResponseDTO(savedStudent);
    }

    // =========================
    // GET ALL STUDENTS
    // =========================

    public List<StudentResponseDTO> getAllStudents() {

        return studentRepository.findAll()
                .stream()
                .map(StudentMapper::toResponseDTO)
                .toList();
    }

    // =========================
    // GET STUDENT BY ID
    // =========================

    public Optional<StudentResponseDTO> getStudentById(Long id) {

        return studentRepository.findById(id)
                .map(StudentMapper::toResponseDTO);
    }

    // =========================
    // UPDATE STUDENT
    // =========================

    public Optional<StudentResponseDTO> updateStudent(
            Long id,
            StudentRequestDTO requestDTO) {

        if (studentRepository.existsByEmailAndIdNot(
                requestDTO.getEmail(), id)) {

            throw new IllegalArgumentException(
                    "Exista deja un student cu aceasta adresa de email"
            );
        }

        if (studentRepository.existsByStudentNumberAndIdNot(
                requestDTO.getStudentNumber(),
                id)) {

            throw new IllegalArgumentException(
                    "Exista deja un student cu acest numar matricol"
            );
        }

        return studentRepository.findById(id)
                .map(existingStudent -> {

                    existingStudent.setFirstName(
                            requestDTO.getFirstName()
                    );

                    existingStudent.setLastName(
                            requestDTO.getLastName()
                    );

                    existingStudent.setEmail(
                            requestDTO.getEmail()
                    );

                    existingStudent.setStudentNumber(
                            requestDTO.getStudentNumber()
                    );

                    existingStudent.setYearOfStudy(
                            requestDTO.getYearOfStudy()
                    );

                    Student savedStudent =
                            studentRepository.save(existingStudent);

                    return StudentMapper.toResponseDTO(savedStudent);
                });
    }

    // =========================
    // DELETE STUDENT
    // =========================

    public boolean deleteStudent(Long id) {

        if (!studentRepository.existsById(id)) {
            return false;
        }

        studentRepository.deleteById(id);

        return true;
    }

    // =========================
    // ENROLL STUDENT IN COURSE
    // =========================

    public boolean enrollStudentInCourse(
            Long studentId,
            Long courseId) {

        Optional<Student> studentOptional =
                studentRepository.findById(studentId);

        Optional<Course> courseOptional =
                courseRepository.findById(courseId);

        if (studentOptional.isEmpty()
                || courseOptional.isEmpty()) {

            return false;
        }

        Student student = studentOptional.get();
        Course course = courseOptional.get();

        student.getCourses().add(course);

        studentRepository.save(student);

        return true;
    }

    // =========================
    // GET STUDENT COURSES
    // =========================

    public Optional<List<CourseResponseDTO>> getStudentCourses(
            Long studentId) {

        return studentRepository.findById(studentId)
                .map(student ->
                        student.getCourses()
                                .stream()
                                .map(CourseMapper::toResponseDTO)
                                .toList()
                );
    }

    // =========================
    // REMOVE STUDENT FROM COURSE
    // =========================

    public boolean removeStudentFromCourse(
            Long studentId,
            Long courseId) {

        Optional<Student> studentOptional =
                studentRepository.findById(studentId);

        Optional<Course> courseOptional =
                courseRepository.findById(courseId);

        if (studentOptional.isEmpty()
                || courseOptional.isEmpty()) {

            return false;
        }

        Student student = studentOptional.get();
        Course course = courseOptional.get();

        student.getCourses().remove(course);

        studentRepository.save(student);

        return true;
    }

    // =========================
    // CHECK STUDENT OWNER
    // =========================

    public boolean isStudentOwner(
            Long studentId,
            String username) {

        return userRepository.findByUsername(username)
                .map(User::getStudent)
                .map(Student::getId)
                .map(studentId::equals)
                .orElse(false);
    }
}