package com.campushub.backend.service;

import com.campushub.backend.dto.CourseRequestDTO;
import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.mapper.CourseMapper;
import com.campushub.backend.mapper.StudentMapper;
import com.campushub.backend.model.Classroom;
import com.campushub.backend.model.Course;
import com.campushub.backend.model.Teacher;
import com.campushub.backend.model.User;
import com.campushub.backend.repository.ClassroomRepository;
import com.campushub.backend.repository.CourseRepository;
import com.campushub.backend.repository.TeacherRepository;
import com.campushub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final ClassroomRepository classroomRepository;
    private final UserRepository userRepository;

    public CourseService(
            CourseRepository courseRepository,
            TeacherRepository teacherRepository,
            ClassroomRepository classroomRepository,
            UserRepository userRepository) {

        this.courseRepository = courseRepository;
        this.teacherRepository = teacherRepository;
        this.classroomRepository = classroomRepository;
        this.userRepository = userRepository;
    }

    // =========================
    // CREATE COURSE
    // ADMIN ONLY
    // =========================

    public CourseResponseDTO createCourse(CourseRequestDTO requestDTO) {

        if (courseRepository.existsByCode(requestDTO.getCode())) {
            throw new IllegalArgumentException(
                    "Exista deja un curs cu acest cod"
            );
        }

        Course course = new Course();

        course.setName(requestDTO.getName());
        course.setCode(requestDTO.getCode());
        course.setCredits(requestDTO.getCredits());

        Course savedCourse = courseRepository.save(course);

        return CourseMapper.toResponseDTO(savedCourse);
    }

    // =========================
    // GET ALL COURSES
    // =========================

    public List<CourseResponseDTO> getAllCourses(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        // ADMIN vede toate cursurile
        if (user.isAdmin()) {
            return courseRepository.findAll()
                    .stream()
                    .map(CourseMapper::toResponseDTO)
                    .toList();
        }

        // TEACHER vede doar cursurile lui
        if (user.isTeacher() && user.getTeacher() != null) {

            Long teacherId = user.getTeacher().getId();

            return courseRepository.findAll()
                    .stream()
                    .filter(course ->
                            course.getTeacher() != null
                                    && course.getTeacher().getId().equals(teacherId)
                    )
                    .map(CourseMapper::toResponseDTO)
                    .toList();
        }

        // STUDENT vede cursurile disponibile
        return courseRepository.findAll()
                .stream()
                .map(CourseMapper::toResponseDTO)
                .toList();
    }

    // =========================
    // GET COURSE BY ID
    // =========================

    public Optional<CourseResponseDTO> getCourseById(
            Long id,
            String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        return courseRepository.findById(id)
                .filter(course -> {

                    // ADMIN poate vedea orice
                    if (user.isAdmin()) {
                        return true;
                    }

                    // TEACHER poate vedea doar propriul curs
                    if (user.isTeacher()) {

                        if (user.getTeacher() == null
                                || course.getTeacher() == null) {
                            return false;
                        }

                        return course.getTeacher()
                                .getId()
                                .equals(user.getTeacher().getId());
                    }

                    // STUDENT poate vedea cursul
                    return user.isStudent();
                })
                .map(CourseMapper::toResponseDTO);
    }

    // =========================
    // UPDATE COURSE
    // ADMIN ONLY
    // =========================

    public Optional<CourseResponseDTO> updateCourse(
            Long id,
            CourseRequestDTO requestDTO) {

        if (courseRepository.existsByCodeAndIdNot(
                requestDTO.getCode(), id)) {

            throw new IllegalArgumentException(
                    "Exista deja un curs cu acest cod"
            );
        }

        return courseRepository.findById(id)
                .map(existingCourse -> {

                    existingCourse.setName(requestDTO.getName());
                    existingCourse.setCode(requestDTO.getCode());
                    existingCourse.setCredits(requestDTO.getCredits());

                    Course savedCourse =
                            courseRepository.save(existingCourse);

                    return CourseMapper.toResponseDTO(savedCourse);
                });
    }

    // =========================
    // DELETE COURSE
    // ADMIN ONLY
    // =========================

    public boolean deleteCourse(Long id) {

        if (!courseRepository.existsById(id)) {
            return false;
        }

        courseRepository.deleteById(id);

        return true;
    }

    // =========================
    // GET STUDENTS ENROLLED
    // =========================

    public Optional<List<StudentResponseDTO>> getCourseStudents(
            Long courseId,
            String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User nu exista"
                        )
                );

        return courseRepository.findById(courseId)
                .filter(course -> {

                    // ADMIN
                    if (user.isAdmin()) {
                        return true;
                    }

                    // TEACHER - doar propriul curs
                    if (user.isTeacher()) {

                        if (user.getTeacher() == null
                                || course.getTeacher() == null) {
                            return false;
                        }

                        return course.getTeacher()
                                .getId()
                                .equals(user.getTeacher().getId());
                    }

                    // STUDENT nu poate vedea lista
                    // de studenti ai unui curs
                    return false;
                })
                .map(course ->
                        course.getStudents()
                                .stream()
                                .map(StudentMapper::toResponseDTO)
                                .toList()
                );
    }

    // =========================
    // ASSIGN TEACHER
    // ADMIN ONLY
    // =========================

    public boolean assignTeacherToCourse(
            Long courseId,
            Long teacherId) {

        Optional<Course> courseOptional =
                courseRepository.findById(courseId);

        Optional<Teacher> teacherOptional =
                teacherRepository.findById(teacherId);

        if (courseOptional.isEmpty()
                || teacherOptional.isEmpty()) {

            return false;
        }

        Course course = courseOptional.get();
        Teacher teacher = teacherOptional.get();

        course.setTeacher(teacher);

        courseRepository.save(course);

        return true;
    }

    // =========================
    // ASSIGN CLASSROOM
    // ADMIN ONLY
    // =========================

    public boolean assignClassroomToCourse(
            Long courseId,
            Long classroomId) {

        Optional<Course> courseOptional =
                courseRepository.findById(courseId);

        Optional<Classroom> classroomOptional =
                classroomRepository.findById(classroomId);

        if (courseOptional.isEmpty()
                || classroomOptional.isEmpty()) {

            return false;
        }

        Course course = courseOptional.get();
        Classroom classroom = classroomOptional.get();

        course.setClassroom(classroom);

        courseRepository.save(course);

        return true;
    }
}