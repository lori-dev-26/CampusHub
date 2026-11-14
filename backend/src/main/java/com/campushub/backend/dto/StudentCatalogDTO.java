package com.campushub.backend.dto;

import java.util.ArrayList;
import java.util.List;

public class StudentCatalogDTO {

    private Long studentId;
    private String studentName;
    private String studentNumber;
    private Integer yearOfStudy;
    private List<StudentCourseResultDTO> courses = new ArrayList<>();

    public StudentCatalogDTO() {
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

    public List<StudentCourseResultDTO> getCourses() {
        return courses;
    }

    public void setCourses(List<StudentCourseResultDTO> courses) {
        this.courses = courses;
    }
}
