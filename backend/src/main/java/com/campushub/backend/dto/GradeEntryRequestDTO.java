package com.campushub.backend.dto;

import com.campushub.backend.model.GradeType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class GradeEntryRequestDTO {

    // Obligatoriu la adaugare, ignorat la modificare
    private GradeType type;

    @NotNull(message = "Nota este obligatorie")
    @DecimalMin(value = "1.0", message = "Nota trebuie sa fie intre 1 si 10")
    @DecimalMax(value = "10.0", message = "Nota trebuie sa fie intre 1 si 10")
    private Double value;

    @Size(max = 100, message = "Descrierea poate avea maximum 100 de caractere")
    private String description;

    // Optional; implicit data de azi
    private LocalDate gradedAt;

    public GradeEntryRequestDTO() {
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
