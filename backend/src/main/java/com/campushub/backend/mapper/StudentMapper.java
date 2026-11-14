package com.campushub.backend.mapper;

import com.campushub.backend.dto.StudentResponseDTO;
import com.campushub.backend.model.Student;

public class StudentMapper {

    public static StudentResponseDTO toResponseDTO(Student student) {

        StudentResponseDTO responseDTO = new StudentResponseDTO();

        responseDTO.setId(student.getId());
        responseDTO.setFirstName(student.getFirstName());
        responseDTO.setLastName(student.getLastName());
        responseDTO.setEmail(student.getEmail());
        responseDTO.setStudentNumber(student.getStudentNumber());
        responseDTO.setYearOfStudy(student.getYearOfStudy());

        return responseDTO;
    }
}