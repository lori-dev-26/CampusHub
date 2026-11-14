package com.campushub.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ClassroomRequestDTO {

    @NotBlank(message = "Cladirea este obligatorie")
    private String building;

    @NotBlank(message = "Numarul salii este obligatoriu")
    private String roomNumber;

    @NotNull(message = "Capacitatea este obligatorie")
    @Min(value = 1, message = "Capacitatea trebuie sa fie mai mare decat 0")
    private Integer capacity;

    public ClassroomRequestDTO() {
    }

    public String getBuilding() {
        return building;
    }

    public void setBuilding(String building) {
        this.building = building;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }
}