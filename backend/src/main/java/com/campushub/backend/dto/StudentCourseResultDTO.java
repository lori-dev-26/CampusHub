package com.campushub.backend.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * Situatia unui student la o materie: notele de laborator,
 * nota din sesiune, restantele, nota finala si statusul.
 *
 * status: IN_CURS | PROMOVAT | RESTANT
 */
public class StudentCourseResultDTO {

    private Long studentId;
    private String studentName;
    private String studentNumber;
    private Integer yearOfStudy;

    private Long courseId;
    private String courseName;
    private String courseCode;
    private Integer credits;
    private String teacherName;

    private List<GradeEntryDTO> labs = new ArrayList<>();
    private Double labAverage;
    private GradeEntryDTO session;
    private List<GradeEntryDTO> retakes = new ArrayList<>();

    private Double finalGrade;
    private String status;

    public StudentCourseResultDTO() {
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentNumber() {
        return studentNumber;
    }

    public void setStudentNumber(String studentNumber) {
        this.studentNumber = studentNumber;
    }

    public Integer getYearOfStudy() {
        return yearOfStudy;
    }

    public void setYearOfStudy(Integer yearOfStudy) {
        this.yearOfStudy = yearOfStudy;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public String getTeacherName() {
        return teacherName;
    }

    public void setTeacherName(String teacherName) {
        this.teacherName = teacherName;
    }

    public List<GradeEntryDTO> getLabs() {
        return labs;
    }

    public void setLabs(List<GradeEntryDTO> labs) {
        this.labs = labs;
    }

    public Double getLabAverage() {
        return labAverage;
    }

    public void setLabAverage(Double labAverage) {
        this.labAverage = labAverage;
    }

    public GradeEntryDTO getSession() {
        return session;
    }

    public void setSession(GradeEntryDTO session) {
        this.session = session;
    }

    public List<GradeEntryDTO> getRetakes() {
        return retakes;
    }

    public void setRetakes(List<GradeEntryDTO> retakes) {
        this.retakes = retakes;
    }

    public Double getFinalGrade() {
        return finalGrade;
    }

    public void setFinalGrade(Double finalGrade) {
        this.finalGrade = finalGrade;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
