package com.campushub.backend.dto;

import com.campushub.backend.model.GradeType;

import java.time.LocalDate;

public class GradeEntryDTO {

    private Long id;
    private GradeType type;
    private Double value;
    private String description;
    private LocalDate gradedAt;

    public GradeEntryDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
