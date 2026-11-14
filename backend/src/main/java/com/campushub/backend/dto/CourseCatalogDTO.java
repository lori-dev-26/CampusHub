package com.campushub.backend.dto;

import java.util.ArrayList;
import java.util.List;

public class CourseCatalogDTO {

    private Long courseId;
    private String courseName;
    private String courseCode;
    private Integer credits;
    private String teacherName;
    private List<StudentCourseResultDTO> students = new ArrayList<>();

    public CourseCatalogDTO() {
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

    public List<StudentCourseResultDTO> getStudents() {
        return students;
    }

    public void setStudents(List<StudentCourseResultDTO> students) {
        this.students = students;
    }
}
