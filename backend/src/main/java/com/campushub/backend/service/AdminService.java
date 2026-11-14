package com.campushub.backend.service;

import com.campushub.backend.dto.AdminCreateAdminRequestDTO;
import com.campushub.backend.dto.AdminCreateStudentRequestDTO;
import com.campushub.backend.dto.AdminCreateTeacherRequestDTO;
import com.campushub.backend.dto.AdminUpdateUserRequestDTO;
import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.dto.TeacherResponseDTO;
import com.campushub.backend.dto.UserResponseDTO;
import com.campushub.backend.mapper.StudentMapper;
import com.campushub.backend.mapper.TeacherMapper;
import com.campushub.backend.model.Role;
import com.campushub.backend.model.Student;
import com.campushub.backend.model.Teacher;
import com.campushub.backend.model.User;
import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.repository.TeacherRepository;
import com.campushub.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            TeacherRepository teacherRepository,
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }


    // =========================
    // GET ALL USERS
    // =========================

    public List<UserResponseDTO> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> {

                    Long studentId = null;
                    String studentName = null;

                    Long teacherId = null;
                    String teacherName = null;


                    // =========================
                    // STUDENT
                    // =========================

                    if (user.getStudent() != null) {

                        studentId =
                                user.getStudent().getId();

                        studentName =
                                user.getStudent().getFirstName()
                                        + " "
                                        + user.getStudent().getLastName();
                    }


                    // =========================
                    // TEACHER
                    // =========================

                    if (user.getTeacher() != null) {

                        teacherId =
                                user.getTeacher().getId();

                        teacherName =
                                user.getTeacher().getFirstName()
                                        + " "
                                        + user.getTeacher().getLastName();
                    }


                    UserResponseDTO dto = new UserResponseDTO(
                            user.getId(),
                            user.getUsername(),
                            user.getRole(),
                            studentId,
                            studentName,
                            teacherId,
                            teacherName
                    );

                    if (user.getStudent() != null) {

                        Student student = user.getStudent();

                        dto.setFirstName(student.getFirstName());
                        dto.setLastName(student.getLastName());
                        dto.setEmail(student.getEmail());
                        dto.setStudentNumber(student.getStudentNumber());
                        dto.setYearOfStudy(student.getYearOfStudy());

                    } else if (user.getTeacher() != null) {

                        Teacher teacher = user.getTeacher();

                        dto.setFirstName(teacher.getFirstName());
                        dto.setLastName(teacher.getLastName());
                        dto.setEmail(teacher.getEmail());
                        dto.setDepartment(teacher.getDepartment());

                    } else {

                        dto.setFirstName(user.getFirstName());
                        dto.setLastName(user.getLastName());
                    }

                    return dto;

                })
                .toList();
    }


    // =========================
    // CREATE ADMIN ACCOUNT
    // =========================

    public void createAdmin(
            AdminCreateAdminRequestDTO requestDTO) {

        if (userRepository.existsByUsername(
                requestDTO.getUsername())) {

            throw new IllegalArgumentException(
                    "Username-ul este deja folosit"
            );
        }

        User user = new User();

        user.setUsername(requestDTO.getUsername());

        user.setPassword(
                passwordEncoder.encode(
                        requestDTO.getPassword()
                )
        );

        user.setRole(Role.ADMIN);

        userRepository.save(user);
    }


    // =========================
    // CREATE TEACHER + ACCOUNT
    // =========================

    public TeacherResponseDTO createTeacher(
            AdminCreateTeacherRequestDTO requestDTO) {

        if (teacherRepository.existsByEmail(
                requestDTO.getEmail())) {

            throw new IllegalArgumentException(
                    "Exista deja un profesor cu aceasta adresa de email"
            );
        }

        if (userRepository.existsByUsername(
                requestDTO.getUsername())) {

            throw new IllegalArgumentException(
                    "Username-ul este deja folosit"
            );
        }

        Teacher teacher = new Teacher();

        teacher.setFirstName(requestDTO.getFirstName());
        teacher.setLastName(requestDTO.getLastName());
        teacher.setEmail(requestDTO.getEmail());
        teacher.setDepartment(requestDTO.getDepartment());

        Teacher savedTeacher =
                teacherRepository.save(teacher);

        User user = new User();

        user.setUsername(requestDTO.getUsername());

        user.setPassword(
                passwordEncoder.encode(
                        requestDTO.getPassword()
                )
        );

        user.setRole(Role.TEACHER);
        user.setTeacher(savedTeacher);

        userRepository.save(user);

        return TeacherMapper.toResponseDTO(savedTeacher);
    }


    // =========================
    // CREATE STUDENT + ACCOUNT
    // =========================

    public StudentResponseDTO createStudent(
            AdminCreateStudentRequestDTO requestDTO) {

        if (studentRepository.existsByEmail(
                requestDTO.getEmail())) {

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

        if (userRepository.existsByUsername(
                requestDTO.getUsername())) {

            throw new IllegalArgumentException(
                    "Username-ul este deja folosit"
            );
        }

        Student student = new Student();

        student.setFirstName(requestDTO.getFirstName());
        student.setLastName(requestDTO.getLastName());
        student.setEmail(requestDTO.getEmail());
        student.setStudentNumber(requestDTO.getStudentNumber());
        student.setYearOfStudy(requestDTO.getYearOfStudy());

        Student savedStudent =
                studentRepository.save(student);

        User user = new User();

        user.setUsername(requestDTO.getUsername());

        user.setPassword(
                passwordEncoder.encode(
                        requestDTO.getPassword()
                )
        );

        user.setRole(Role.STUDENT);
        user.setStudent(savedStudent);

        userRepository.save(user);

        return StudentMapper.toResponseDTO(savedStudent);
    }


    // =========================
    // UPDATE USER
    // =========================

    @Transactional
    public void updateUser(
            Long userId,
            AdminUpdateUserRequestDTO requestDTO,
            String currentAdminUsername) {

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Utilizatorul nu exista"
                                )
                        );

        String newUsername =
                requestDTO.getUsername().trim();

        boolean usernameChanged =
                !newUsername.equals(user.getUsername());


        if (usernameChanged) {

            /*
             * Token-ul JWT al administratorului curent
             * este legat de username. Daca si-ar schimba
             * propriul username, ar ramane cu o sesiune
             * invalida.
             */

            if (user.getUsername().equals(currentAdminUsername)) {

                throw new IllegalArgumentException(
                        "Nu iti poti schimba propriul username de aici"
                );
            }

            if (userRepository.existsByUsername(newUsername)) {

                throw new IllegalArgumentException(
                        "Username-ul este deja folosit"
                );
            }
        }


        // =========================
        // STUDENT
        // =========================

        if (user.getStudent() != null) {

            Student student = user.getStudent();

            String firstName = requireText(
                    requestDTO.getFirstName(),
                    "Prenumele este obligatoriu"
            );

            String lastName = requireText(
                    requestDTO.getLastName(),
                    "Numele este obligatoriu"
            );

            String email = requireText(
                    requestDTO.getEmail(),
                    "Emailul este obligatoriu"
            );

            String studentNumber = requireText(
                    requestDTO.getStudentNumber(),
                    "Numarul matricol este obligatoriu"
            );

            Integer yearOfStudy = requestDTO.getYearOfStudy();

            if (yearOfStudy == null) {

                throw new IllegalArgumentException(
                        "Anul de studiu este obligatoriu"
                );
            }

            if (studentRepository.existsByEmailAndIdNot(
                    email, student.getId())) {

                throw new IllegalArgumentException(
                        "Exista deja un student cu aceasta adresa de email"
                );
            }

            if (studentRepository.existsByStudentNumberAndIdNot(
                    studentNumber, student.getId())) {

                throw new IllegalArgumentException(
                        "Exista deja un student cu acest numar matricol"
                );
            }

            student.setFirstName(firstName);
            student.setLastName(lastName);
            student.setEmail(email);
            student.setStudentNumber(studentNumber);
            student.setYearOfStudy(yearOfStudy);

            studentRepository.save(student);
        }


        // =========================
        // TEACHER
        // =========================

        else if (user.getTeacher() != null) {

            Teacher teacher = user.getTeacher();

            String firstName = requireText(
                    requestDTO.getFirstName(),
                    "Prenumele este obligatoriu"
            );

            String lastName = requireText(
                    requestDTO.getLastName(),
                    "Numele este obligatoriu"
            );

            String email = requireText(
                    requestDTO.getEmail(),
                    "Emailul este obligatoriu"
            );

            String department = requireText(
                    requestDTO.getDepartment(),
                    "Departamentul este obligatoriu"
            );

            if (teacherRepository.existsByEmailAndIdNot(
                    email, teacher.getId())) {

                throw new IllegalArgumentException(
                        "Exista deja un profesor cu aceasta adresa de email"
                );
            }

            teacher.setFirstName(firstName);
            teacher.setLastName(lastName);
            teacher.setEmail(email);
            teacher.setDepartment(department);

            teacherRepository.save(teacher);
        }


        // =========================
        // ADMIN
        // =========================

        else {

            String firstName =
                    requestDTO.getFirstName() == null
                            ? ""
                            : requestDTO.getFirstName().trim();

            String lastName =
                    requestDTO.getLastName() == null
                            ? ""
                            : requestDTO.getLastName().trim();

            user.setFirstName(firstName.isEmpty() ? null : firstName);
            user.setLastName(lastName.isEmpty() ? null : lastName);
        }


        // =========================
        // ACCOUNT (USERNAME + PASSWORD)
        // =========================

        user.setUsername(newUsername);

        if (requestDTO.getPassword() != null
                && !requestDTO.getPassword().isBlank()) {

            user.setPassword(
                    passwordEncoder.encode(
                            requestDTO.getPassword()
                    )
            );
        }

        userRepository.save(user);
    }


    private String requireText(String value, String message) {

        if (value == null || value.isBlank()) {

            throw new IllegalArgumentException(message);
        }

        return value.trim();
    }


    // =========================
    // DELETE USER
    // =========================

    @Transactional
    public void deleteUser(Long userId, String currentAdminUsername) {

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Utilizatorul nu exista"
                                )
                        );

        if (user.getUsername().equals(currentAdminUsername)) {

            throw new IllegalArgumentException(
                    "Nu iti poti sterge propriul cont"
            );
        }

        if (user.isAdmin()
                && userRepository.countByRole(Role.ADMIN) <= 1) {

            throw new IllegalArgumentException(
                    "Nu poti sterge ultimul administrator"
            );
        }


        // =========================
        // STUDENT
        // =========================

        if (user.getStudent() != null) {

            Student student =
                    user.getStudent();

            /*
             * Eliminam asocierea studentului
             * cu toate cursurile.
             *
             * Astfel nu raman randuri
             * orfane in student_courses.
             */

            student.getCourses().forEach(course ->
                    course.getStudents().remove(student)
            );

            student.getCourses().clear();

            user.setStudent(null);

            userRepository.save(user);

            studentRepository.delete(student);
        }


        // =========================
        // TEACHER
        // =========================

        if (user.getTeacher() != null) {

            Teacher teacher =
                    user.getTeacher();

            /*
             * Nu stergem cursurile profesorului.
             *
             * Doar eliminam profesorul
             * de pe fiecare curs.
             */

            teacher.getCourses().forEach(course ->
                    course.setTeacher(null)
            );

            teacher.getCourses().clear();

            user.setTeacher(null);

            userRepository.save(user);

            teacherRepository.delete(teacher);
        }


        // =========================
        // DELETE USER
        // =========================

        userRepository.delete(user);
    }
}