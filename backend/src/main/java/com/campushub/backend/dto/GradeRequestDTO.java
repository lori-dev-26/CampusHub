package com.campushub.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class GradeRequestDTO {

    @NotNull(message = "Nota este obligatorie")
    @Min(value = 1, message = "Nota trebuie sa fie intre 1 si 10")
    @Max(value = 10, message = "Nota trebuie sa fie intre 1 si 10")
    private Integer grade;

    public GradeRequestDTO() {
    }

    public Integer getGrade() {
        return grade;
    }

    public void setGrade(Integer grade) {
        this.grade = grade;
    }
}