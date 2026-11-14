package com.campushub.backend.mapper;

import com.campushub.backend.dto.CourseResponseDTO;
import com.campushub.backend.model.Course;
import com.campushub.backend.model.Teacher;
import com.campushub.backend.model.Classroom;

public class CourseMapper {

    public static CourseResponseDTO toResponseDTO(Course course) {

        CourseResponseDTO responseDTO =
                new CourseResponseDTO();

        responseDTO.setId(course.getId());
        responseDTO.setName(course.getName());
        responseDTO.setCode(course.getCode());
        responseDTO.setCredits(course.getCredits());

        Teacher teacher = course.getTeacher();

        if (teacher != null) {

            responseDTO.setTeacherId(
                    teacher.getId()
            );

            responseDTO.setTeacherName(
                    teacher.getFirstName()
                            + " "
                            + teacher.getLastName()
            );
        }

        Classroom classroom = course.getClassroom();

        if (classroom != null) {

            responseDTO.setClassroomId(
                    classroom.getId()
            );

            responseDTO.setClassroomName(
                    classroom.getBuilding()
                            + " - "
                            + classroom.getRoomNumber()
            );
        }

        return responseDTO;
    }
}