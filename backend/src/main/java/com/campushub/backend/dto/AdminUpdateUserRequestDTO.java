package com.campushub.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Folosit de administrator pentru a edita orice cont.
 *
 * Campurile care nu apartin rolului contului sunt ignorate
 * (ex: studentNumber la un profesor). Parola este optionala:
 * daca ramane goala, parola existenta nu se schimba.
 */
public class AdminUpdateUserRequestDTO {

    @NotBlank(message = "Username este obligatoriu")
    private String username;

    @Size(min = 6, message = "Parola noua trebuie sa aiba cel putin 6 caractere")
    private String password;

    private String firstName;

    private String lastName;

    @Email(message = "Emailul nu este valid")
    private String email;

    private String studentNumber;

    @Min(value = 1, message = "Anul de studiu trebuie sa fie intre 1 si 4")
    @Max(value = 4, message = "Anul de studiu trebuie sa fie intre 1 si 4")
    private Integer yearOfStudy;

    private String department;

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
