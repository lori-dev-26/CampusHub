package com.campushub.backend.mapper;

import com.campushub.backend.dto.TeacherResponseDTO;
import com.campushub.backend.model.Teacher;

public class TeacherMapper {

    public static TeacherResponseDTO toResponseDTO(Teacher teacher) {

        TeacherResponseDTO responseDTO = new TeacherResponseDTO();

        responseDTO.setId(teacher.getId());
        responseDTO.setFirstName(teacher.getFirstName());
        responseDTO.setLastName(teacher.getLastName());
        responseDTO.setEmail(teacher.getEmail());
        responseDTO.setDepartment(teacher.getDepartment());

        return responseDTO;
    }
}