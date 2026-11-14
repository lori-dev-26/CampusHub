package com.campushub.backend.dto;

import com.campushub.backend.model.Role;

public class AdminUserResponseDTO {

    private Long id;
    private String username;
    private Role role;

    private Long studentId;
    private Long teacherId;

    private String firstName;
    private String lastName;
    private String email;


    public AdminUserResponseDTO() {
    }


    public AdminUserResponseDTO(
            Long id,
            String username,
            Role role,
            Long studentId,
            Long teacherId,
            String firstName,
            String lastName,
            String email) {

        this.id = id;
        this.username = username;
        this.role = role;
        this.studentId = studentId;
        this.teacherId = teacherId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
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

    public Long getTeacherId() {
        return teacherId;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getEmail() {
        return email;
    }
}
