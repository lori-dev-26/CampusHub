package com.campushub.backend.dto;

import com.campushub.backend.model.Role;

public class AuthResponseDTO {

    private String username;
    private Role role;
    private Long studentId;
    private Long teacherId;
    private String firstName;
    private String lastName;

    public AuthResponseDTO() {
    }

    public AuthResponseDTO(
            String username,
            Role role,
            Long studentId,
            Long teacherId) {

        this.username = username;
        this.role = role;
        this.studentId = studentId;
        this.teacherId = teacherId;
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

    public Long getTeacherId() {
        return teacherId;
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
}
