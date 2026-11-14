package com.campushub.backend.dto;

import com.campushub.backend.model.Role;

public class UserResponseDTO {

    private Long id;
    private String username;
    private Role role;

    private Long studentId;
    private String studentName;

    private Long teacherId;
    private String teacherName;

    // Date folosite la editarea contului
    private String firstName;
    private String lastName;
    private String email;
    private String studentNumber;
    private Integer yearOfStudy;
    private String department;


    public UserResponseDTO() {
    }


    public UserResponseDTO(
            Long id,
            String username,
            Role role,
            Long studentId,
            String studentName,
            Long teacherId,
            String teacherName) {

        this.id = id;
        this.username = username;
        this.role = role;
        this.studentId = studentId;
        this.studentName = studentName;
        this.teacherId = teacherId;
        this.teacherName = teacherName;
    }


    public Long getId() {
        return id;
    }


    public String getUsername() {
        return username;
    }


    public Role getRole() {
        return role;
    }


    public Long getStudentId() {
        return studentId;
    }


    public String getStudentName() {
        return studentName;
    }


    public Long getTeacherId() {
        return teacherId;
    }


    public String getTeacherName() {
        return teacherName;
    }


    public String getFirstName() {
        return firstName;
    }


    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }


    public String getLastName() {
        return lastName;
    }


    public void setLastName(String lastName) {
        this.lastName = lastName;
    }


    public String getEmail() {
        return email;
    }


    public void setEmail(String email) {
        this.email = email;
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


    public String getDepartment() {
        return department;
    }


    public void setDepartment(String department) {
        this.department = department;
    }
}
