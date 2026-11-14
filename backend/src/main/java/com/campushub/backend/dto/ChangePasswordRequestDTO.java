package com.campushub.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChangePasswordRequestDTO {

    @NotBlank(message = "Parola curenta este obligatorie")
    private String currentPassword;

    @NotBlank(message = "Parola noua este obligatorie")
    @Size(min = 6, message = "Parola noua trebuie sa aiba cel putin 6 caractere")
    private String newPassword;

    public ChangePasswordRequestDTO() {
    }

    public String getCurrentPassword() {
        return currentPassword;
    }

    public void setCurrentPassword(String currentPassword) {
        this.currentPassword = currentPassword;
    }

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }
}