package com.campushub.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CourseRequestDTO {

    @NotBlank(message = "Numele cursului este obligatoriu")
    private String name;

    @NotBlank(message = "Codul cursului este obligatoriu")
    private String code;

    @NotNull(message = "Numarul de credite este obligatoriu")
    @Min(value = 1, message = "Numarul de credite trebuie sa fie intre 1 si 30")
    @Max(value = 30, message = "Numarul de credite trebuie sa fie intre 1 si 30")
    private Integer credits;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }
}