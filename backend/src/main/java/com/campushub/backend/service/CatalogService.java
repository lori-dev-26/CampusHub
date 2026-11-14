package com.campushub.backend.service;

import com.campushub.backend.dto.CourseCatalogDTO;
import com.campushub.backend.dto.GradeEntryDTO;
import com.campushub.backend.dto.GradeEntryRequestDTO;
import com.campushub.backend.dto.StudentCatalogDTO;
import com.campushub.backend.dto.StudentCourseResultDTO;
import com.campushub.backend.model.Course;
import com.campushub.backend.model.GradeEntry;
import com.campushub.backend.model.GradeType;
import com.campushub.backend.model.Student;
import com.campushub.backend.model.User;
import com.campushub.backend.repository.CourseRepository;
import com.campushub.backend.repository.GradeEntryRepository;
import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Logica catalogului.
 *
 * Regulile academice sunt toate in acest fisier (metoda buildResult):
 *  - nota finala = ultima nota de examen (cea mai recenta restanta,
 *    iar daca nu exista restanta, nota din sesiune)
 *  - PROMOVAT daca nota finala >= 5, RESTANT daca < 5,
 *    IN_CURS daca nu exista inca nicio nota de examen
 *  - media de laborator este informativa
 */
@Service
@Transactional
public class CatalogService {

    public static final double PASS_GRADE = 5.0;

    public static final String STATUS_IN_PROGRESS = "IN_CURS";
    public static final String STATUS_PASSED = "PROMOVAT";
    public static final String STATUS_FAILED = "RESTANT";

    private static final Comparator<GradeEntry> BY_DATE_THEN_ID =
            Comparator
                    .comparing(GradeEntry::getGradedAt)
                    .thenComparing(GradeEntry::getId);

    private final GradeEntryRepository gradeEntryRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public CatalogService(
            GradeEntryRepository gradeEntryRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            UserRepository userRepository) {

        this.gradeEntryRepository = gradeEntryRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }


    // =========================
    // CATALOG PE STUDENT
    // =========================

    @Transactional(readOnly = true)
    public StudentCatalogDTO getStudentCatalog(Long studentId) {

        Student student = findStudent(studentId);

        Map<Long, List<GradeEntry>> entriesByCourse =
                gradeEntryRepository.findByStudentId(studentId)
                        .stream()
                        .collect(Collectors.groupingBy(
                                entry -> entry.getCourse().getId()
                        ));

        StudentCatalogDTO catalog = new StudentCatalogDTO();

        catalog.setStudentId(student.getId());
        catalog.setStudentName(fullName(student));
        catalog.setStudentNumber(student.getStudentNumber());
        catalog.setYearOfStudy(student.getYearOfStudy());

        catalog.setCourses(
                student.getCourses()
                        .stream()
                        .sorted(Comparator.comparing(
                                (Course course) -> safe(course.getName()),
                                String.CASE_INSENSITIVE_ORDER
                        ))
                        .map(course -> buildResult(
                                student,
                                course,
                                entriesByCourse.getOrDefault(
                                        course.getId(),
                                        List.of()
                                )
                        ))
                        .toList()
        );

        return catalog;
    }


    // =========================
    // CATALOG PE MATERIE
    // =========================

    @Transactional(readOnly = true)
    public CourseCatalogDTO getCourseCatalog(Long courseId) {

        Course course = findCourse(courseId);

        Map<Long, List<GradeEntry>> entriesByStudent =
                gradeEntryRepository.findByCourseId(courseId)
                        .stream()
                        .collect(Collectors.groupingBy(
                                entry -> entry.getStudent().getId()
                        ));

        CourseCatalogDTO catalog = new CourseCatalogDTO();

        catalog.setCourseId(course.getId());
        catalog.setCourseName(course.getName());
        catalog.setCourseCode(course.getCode());
        catalog.setCredits(course.getCredits());
        catalog.setTeacherName(teacherName(course));

        catalog.setStudents(
                course.getStudents()
                        .stream()
                        .sorted(Comparator.comparing(
                                (Student student) ->
                                        safe(student.getLastName()) + " "
                                                + safe(student.getFirstName()),
                                String.CASE_INSENSITIVE_ORDER
                        ))
                        .map(student -> buildResult(
                                student,
                                course,
                                entriesByStudent.getOrDefault(
                                        student.getId(),
                                        List.of()
                                )
                        ))
                        .toList()
        );

        return catalog;
    }


    // =========================
    // ADAUGARE NOTA
    // =========================

    public StudentCourseResultDTO addGrade(
            Long studentId,
            Long courseId,
            GradeEntryRequestDTO request) {

        if (request.getType() == null) {
            throw new IllegalArgumentException(
                    "Tipul notei este obligatoriu"
            );
        }

        Student student = findStudent(studentId);
        Course course = findCourse(courseId);

        if (!isEnrolled(student, courseId)) {
            throw new IllegalArgumentException(
                    "Studentul nu este inscris la acest curs"
            );
        }

        List<GradeEntry> entries =
                gradeEntryRepository.findByStudentIdAndCourseId(
                        studentId,
                        courseId
                );

        LocalDate date = resolveDate(request.getGradedAt());
        double value = round(request.getValue());
        String description = cleanDescription(request.getDescription());

        switch (request.getType()) {

            case LAB -> createEntry(
                    student, course, GradeType.LAB,
                    value, description, date
            );

            case SESSION -> {

                // O singura nota de sesiune: daca exista, o actualizam
                Optional<GradeEntry> existing = entries.stream()
                        .filter(e -> e.getType() == GradeType.SESSION)
                        .findFirst();

                if (existing.isPresent()) {

                    GradeEntry entry = existing.get();

                    entry.setValue(value);
                    entry.setGradedAt(date);

                    if (description != null) {
                        entry.setDescription(description);
                    }

                    gradeEntryRepository.save(entry);

                } else {

                    createEntry(
                            student, course, GradeType.SESSION,
                            value, description, date
                    );
                }
            }

            case RETAKE -> {

                Double latestExam = latestExamGrade(entries);

                if (latestExam == null) {
                    throw new IllegalArgumentException(
                            "Restanta se poate nota doar dupa o nota "
                                    + "de sesiune sub 5"
                    );
                }

                if (latestExam >= PASS_GRADE) {
                    throw new IllegalArgumentException(
                            "Studentul a promovat deja aceasta materie"
                    );
                }

                createEntry(
                        student, course, GradeType.RETAKE,
                        value, description, date
                );
            }
        }

        return resultFor(student, course);
    }


    // =========================
    // MODIFICARE NOTA
    // =========================

    public StudentCourseResultDTO updateGrade(
            Long entryId,
            GradeEntryRequestDTO request) {

        GradeEntry entry = findEntry(entryId);

        entry.setValue(round(request.getValue()));

        // descrierea poate fi golita explicit
        entry.setDescription(
                cleanDescription(request.getDescription())
        );

        if (request.getGradedAt() != null) {
            entry.setGradedAt(resolveDate(request.getGradedAt()));
        }

        gradeEntryRepository.save(entry);

        return resultFor(entry.getStudent(), entry.getCourse());
    }


    // =========================
    // STERGERE NOTA
    // =========================

    public StudentCourseResultDTO deleteGrade(Long entryId) {

        GradeEntry entry = findEntry(entryId);

        Student student = entry.getStudent();
        Course course = entry.getCourse();

        if (entry.getType() == GradeType.SESSION) {

            boolean hasRetakes =
                    gradeEntryRepository
                            .findByStudentIdAndCourseId(
                                    student.getId(),
                                    course.getId()
                            )
                            .stream()
                            .anyMatch(e -> e.getType() == GradeType.RETAKE);

            if (hasRetakes) {
                throw new IllegalArgumentException(
                        "Sterge mai intai notele de la restanta"
                );
            }
        }

        gradeEntryRepository.delete(entry);
        gradeEntryRepository.flush();

        return resultFor(student, course);
    }


    // =========================
    // ACCES
    // =========================

    @Transactional(readOnly = true)
    public boolean isStudentOwner(
            Long studentId,
            String username) {

        return userRepository.findByUsername(username)
                .map(User::getStudent)
                .map(Student::getId)
                .map(studentId::equals)
                .orElse(false);
    }

    /** Profesorul este cel care preda materia respectiva. */
    @Transactional(readOnly = true)
    public boolean isTeacherOfCourse(
            Long courseId,
            String username) {

        Optional<User> user = userRepository.findByUsername(username);

        if (user.isEmpty() || user.get().getTeacher() == null) {
            return false;
        }

        return courseRepository.findById(courseId)
                .map(Course::getTeacher)
                .map(teacher -> teacher.getId()
                        .equals(user.get().getTeacher().getId()))
                .orElse(false);
    }

    /** Id-ul materiei careia ii apartine nota (pentru verificari de acces). */
    @Transactional(readOnly = true)
    public Optional<Long> getCourseIdOfEntry(Long entryId) {

        return gradeEntryRepository.findById(entryId)
                .map(entry -> entry.getCourse().getId());
    }


    // =========================
    // CALCUL
    // =========================

    private StudentCourseResultDTO resultFor(
            Student student,
            Course course) {

        return buildResult(
                student,
                course,
                gradeEntryRepository.findByStudentIdAndCourseId(
                        student.getId(),
                        course.getId()
                )
        );
    }

    private StudentCourseResultDTO buildResult(
            Student student,
            Course course,
            List<GradeEntry> entries) {

        StudentCourseResultDTO dto = new StudentCourseResultDTO();

        dto.setStudentId(student.getId());
        dto.setStudentName(fullName(student));
        dto.setStudentNumber(student.getStudentNumber());
        dto.setYearOfStudy(student.getYearOfStudy());

        dto.setCourseId(course.getId());
        dto.setCourseName(course.getName());
        dto.setCourseCode(course.getCode());
        dto.setCredits(course.getCredits());
        dto.setTeacherName(teacherName(course));

        List<GradeEntry> labs = entries.stream()
                .filter(e -> e.getType() == GradeType.LAB)
                .sorted(BY_DATE_THEN_ID)
                .toList();

        List<GradeEntry> retakes = entries.stream()
                .filter(e -> e.getType() == GradeType.RETAKE)
                .sorted(BY_DATE_THEN_ID)
                .toList();

        Optional<GradeEntry> session = entries.stream()
                .filter(e -> e.getType() == GradeType.SESSION)
                .findFirst();

        dto.setLabs(labs.stream().map(this::toEntryDTO).toList());
        dto.setRetakes(retakes.stream().map(this::toEntryDTO).toList());
        dto.setSession(session.map(this::toEntryDTO).orElse(null));

        if (!labs.isEmpty()) {
            dto.setLabAverage(
                    round(labs.stream()
                            .mapToDouble(GradeEntry::getValue)
                            .average()
                            .orElse(0))
            );
        }

        Double finalGrade = latestExamGrade(entries);

        dto.setFinalGrade(finalGrade);

        if (finalGrade == null) {
            dto.setStatus(STATUS_IN_PROGRESS);
        } else if (finalGrade >= PASS_GRADE) {
            dto.setStatus(STATUS_PASSED);
        } else {
            dto.setStatus(STATUS_FAILED);
        }

        return dto;
    }

    /** Ultima nota de examen: cea mai recenta restanta, altfel sesiunea. */
    private Double latestExamGrade(List<GradeEntry> entries) {

        Optional<GradeEntry> lastRetake = entries.stream()
                .filter(e -> e.getType() == GradeType.RETAKE)
                .max(BY_DATE_THEN_ID);

        if (lastRetake.isPresent()) {
            return lastRetake.get().getValue();
        }

        return entries.stream()
                .filter(e -> e.getType() == GradeType.SESSION)
                .findFirst()
                .map(GradeEntry::getValue)
                .orElse(null);
    }


    // =========================
    // HELPERI
    // =========================

    private GradeEntry createEntry(
            Student student,
            Course course,
            GradeType type,
            double value,
            String description,
            LocalDate date) {

        GradeEntry entry = new GradeEntry();

        entry.setStudent(student);
        entry.setCourse(course);
        entry.setType(type);
        entry.setValue(value);
        entry.setDescription(description);
        entry.setGradedAt(date);

        return gradeEntryRepository.save(entry);
    }

    private GradeEntryDTO toEntryDTO(GradeEntry entry) {

        GradeEntryDTO dto = new GradeEntryDTO();

        dto.setId(entry.getId());
        dto.setType(entry.getType());
        dto.setValue(entry.getValue());
        dto.setDescription(entry.getDescription());
        dto.setGradedAt(entry.getGradedAt());

        return dto;
    }

    private Student findStudent(Long studentId) {

        return studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Studentul nu exista"
                        )
                );
    }

    private Course findCourse(Long courseId) {

        return courseRepository.findById(courseId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cursul nu exista"
                        )
                );
    }

    private GradeEntry findEntry(Long entryId) {

        return gradeEntryRepository.findById(entryId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Nota nu exista"
                        )
                );
    }

    private boolean isEnrolled(Student student, Long courseId) {

        return student.getCourses()
                .stream()
                .anyMatch(course -> course.getId().equals(courseId));
    }

    private LocalDate resolveDate(LocalDate requested) {

        LocalDate today = LocalDate.now();

        if (requested == null) {
            return today;
        }

        if (requested.isAfter(today)) {
            throw new IllegalArgumentException(
                    "Data notei nu poate fi in viitor"
            );
        }

        return requested;
    }

    private String cleanDescription(String description) {

        if (description == null || description.isBlank()) {
            return null;
        }

        return description.trim();
    }

    private double round(double value) {

        return Math.round(value * 100.0) / 100.0;
    }

    private String fullName(Student student) {

        return student.getFirstName() + " " + student.getLastName();
    }

    private String teacherName(Course course) {

        if (course.getTeacher() == null) {
            return null;
        }

        return course.getTeacher().getFirstName()
                + " "
                + course.getTeacher().getLastName();
    }

    private String safe(String value) {

        return value == null ? "" : value;
    }
}
