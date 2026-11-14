package com.campushub.backend.dto;

import com.campushub.backend.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AdminCreateUserRequestDTO {

    // =========================
    // USER ACCOUNT
    // =========================

    @NotBlank(message = "Username este obligatoriu")
    private String username;

    @NotBlank(message = "Parola este obligatorie")
    private String password;

    @NotNull(message = "Rolul este obligatoriu")
    private Role role;


    // =========================
    // PERSON
    // =========================

    private String firstName;

    private String lastName;

    @Email(message = "Emailul nu este valid")
    private String email;


    // =========================
    // STUDENT
    // =========================

    private String studentNumber;

    private Integer yearOfStudy;


    // =========================
    // TEACHER
    // =========================

    private String department;


    // =========================
    // GETTERS / SETTERS
    // =========================

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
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
