package com.campushub.backend.mapper;

import com.campushub.backend.dto.ClassroomResponseDTO;
import com.campushub.backend.model.Classroom;

public class ClassroomMapper {

    public static ClassroomResponseDTO toResponseDTO(Classroom classroom) {

        ClassroomResponseDTO responseDTO = new ClassroomResponseDTO();

        responseDTO.setId(classroom.getId());
        responseDTO.setBuilding(classroom.getBuilding());
        responseDTO.setRoomNumber(classroom.getRoomNumber());
        responseDTO.setCapacity(classroom.getCapacity());

        return responseDTO;
    }
}