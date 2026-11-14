package com.campushub.backend.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDate;

/**
 * O nota individuala din catalog (laborator, sesiune sau restanta).
 * Inlocuieste vechiul model "o singura nota per student si curs".
 */
@Entity
@Table(
        name = "grade_entries",
        indexes = {
                @Index(name = "idx_grade_entry_student", columnList = "student_id"),
                @Index(name = "idx_grade_entry_course", columnList = "course_id")
        }
)
public class GradeEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Course course;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private GradeType type;

    @Column(name = "grade_value", nullable = false)
    private Double value;

    @Column(length = 100)
    private String description;

    @Column(nullable = false)
    private LocalDate gradedAt;

    public GradeEntry() {
    }

    public Long getId() {
        return id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }

    public GradeType getType() {
        return type;
    }

    public void setType(GradeType type) {
        this.type = type;
    }

    public Double getValue() {
        return value;
    }

    public void setValue(Double value) {
        this.value = value;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getGradedAt() {
        return gradedAt;
    }

    public void setGradedAt(LocalDate gradedAt) {
        this.gradedAt = gradedAt;
    }
}
