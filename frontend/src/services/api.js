const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8080";

export const SESSION_EXPIRED_EVENT = "campushub:session-expired";


// =========================
// HTTP HELPER
// =========================

/*
 * Un singur loc pentru: token, headere JSON, parsarea raspunsului,
 * mesajele de eroare si sesiunea expirata (401).
 */

async function request(
    path,
    {
        method = "GET",
        body,
        auth = true,
        fallback = "A aparut o eroare."
    } = {}
) {

    const headers = {};

    if (auth) {
        headers["Authorization"] =
            `Bearer ${localStorage.getItem("token")}`;
    }

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    let response;

    try {

        response = await fetch(
            `${API_URL}${path}`,
            {
                method,
                headers,
                body:
                    body !== undefined
                        ? JSON.stringify(body)
                        : undefined
            }
        );

    } catch {

        throw new Error(
            "Nu ma pot conecta la server. Verifica conexiunea."
        );
    }

    const data =
        await response.json().catch(() => ({}));

    if (!response.ok) {

        if (response.status === 401 && auth) {

            localStorage.removeItem("token");

            window.dispatchEvent(
                new Event(SESSION_EXPIRED_EVENT)
            );
        }

        throw new Error(
            data.message ||
            (data && typeof data === "object"
                ? Object.values(data)[0]
                : null) ||
            fallback
        );
    }

    return data;
}


// =========================
// AUTH
// =========================

export async function login(username, password) {

    const data = await request(
        "/api/auth/login",
        {
            method: "POST",
            auth: false,
            body: { username, password },
            fallback: "Username sau parola incorecta"
        }
    );

    localStorage.setItem("token", data.token);

    return data;
}

export async function getCurrentUser() {

    if (!localStorage.getItem("token")) {
        throw new Error("Nu exista token.");
    }

    try {

        return await request(
            "/api/auth/me",
            { fallback: "Sesiunea a expirat" }
        );

    } catch {

        localStorage.removeItem("token");

        throw new Error("Sesiunea a expirat");
    }
}

export function changePassword(currentPassword, newPassword) {

    return request(
        "/api/auth/password",
        {
            method: "PUT",
            body: { currentPassword, newPassword },
            fallback: "Nu am putut schimba parola."
        }
    );
}

export function updateAdminProfile(firstName, lastName) {

    return request(
        "/api/auth/profile",
        {
            method: "PUT",
            body: { firstName, lastName },
            fallback: "Nu am putut salva numele."
        }
    );
}

export function logout() {

    localStorage.removeItem("token");
}

// =========================
// ADMIN - USERS
// =========================

export function getUsers() {

    return request(
        "/api/admin/users",
        {
            fallback: "Nu am putut incarca utilizatorii."
        }
    );
}

export function createAdminStudent(student) {

    return request(
        "/api/admin/students",
        {
            method: "POST",
            body: student,
            fallback: "Nu am putut crea contul de student."
        }
    );
}

export function createAdminTeacher(teacher) {

    return request(
        "/api/admin/teachers",
        {
            method: "POST",
            body: teacher,
            fallback: "Nu am putut crea contul de profesor."
        }
    );
}

export function createAdmin(admin) {

    return request(
        "/api/admin/admins",
        {
            method: "POST",
            body: admin,
            fallback: "Nu am putut crea contul de administrator."
        }
    );
}

export function updateUser(id, userData) {

    return request(
        `/api/admin/users/${id}`,
        {
            method: "PUT",
            body: userData,
            fallback: "Nu am putut actualiza utilizatorul."
        }
    );
}

export function deleteUser(id) {

    return request(
        `/api/admin/users/${id}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge utilizatorul."
        }
    );
}

// =========================
// STUDENTS
// =========================

export function getStudents() {

    return request(
        "/api/students",
        {
            fallback: "Nu am putut incarca studentii."
        }
    );
}

export function getStudentById(id) {

    return request(
        `/api/students/${id}`,
        {
            fallback: "Nu am putut incarca studentul."
        }
    );
}

export function createStudent(student) {

    return request(
        "/api/students",
        {
            method: "POST",
            body: student,
            fallback: "Nu am putut adauga studentul."
        }
    );
}

export function updateStudent(id, student) {

    return request(
        `/api/students/${id}`,
        {
            method: "PUT",
            body: student,
            fallback: "Nu am putut modifica studentul."
        }
    );
}

export function deleteStudent(id) {

    return request(
        `/api/students/${id}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge studentul."
        }
    );
}

// =========================
// STUDENT - COURSE
// =========================

export function enrollStudentInCourse(studentId, courseId) {

    return request(
        `/api/students/${studentId}/courses/${courseId}`,
        {
            method: "POST",
            fallback: "Nu am putut inscrie studentul la curs."
        }
    );
}

export function getStudentCourses(studentId) {

    return request(
        `/api/students/${studentId}/courses`,
        {
            fallback: "Nu am putut incarca cursurile studentului."
        }
    );
}

export function removeStudentFromCourse(studentId, courseId) {

    return request(
        `/api/students/${studentId}/courses/${courseId}`,
        {
            method: "DELETE",
            fallback: "Nu am putut elimina studentul de la curs."
        }
    );
}

// =========================
// COURSES
// =========================

export function getCourses() {

    return request(
        "/api/courses",
        {
            fallback: "Nu am putut incarca cursurile."
        }
    );
}

export function getCourseById(id) {

    return request(
        `/api/courses/${id}`,
        {
            fallback: "Nu am putut incarca cursul."
        }
    );
}

export function getCourseStudents(courseId) {

    return request(
        `/api/courses/${courseId}/students`,
        {
            fallback: "Nu am putut incarca studentii inscrisi."
        }
    );
}

export function createCourse(course) {

    return request(
        "/api/courses",
        {
            method: "POST",
            body: course,
            fallback: "Nu am putut adauga cursul."
        }
    );
}

export function updateCourse(id, course) {

    return request(
        `/api/courses/${id}`,
        {
            method: "PUT",
            body: course,
            fallback: "Nu am putut modifica cursul."
        }
    );
}

export function deleteCourse(id) {

    return request(
        `/api/courses/${id}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge cursul."
        }
    );
}

export function assignTeacherToCourse(courseId, teacherId) {

    return request(
        `/api/courses/${courseId}/teacher/${teacherId}`,
        {
            method: "POST",
            fallback: "Nu am putut atribui profesorul."
        }
    );
}

export function assignClassroomToCourse(courseId, classroomId) {

    return request(
        `/api/courses/${courseId}/classroom/${classroomId}`,
        {
            method: "POST",
            fallback: "Nu am putut atribui sala."
        }
    );
}

// =========================
// TEACHERS
// =========================

export function getTeachers() {

    return request(
        "/api/teachers",
        {
            fallback: "Nu am putut incarca profesorii."
        }
    );
}

export function getTeacherById(id) {

    return request(
        `/api/teachers/${id}`,
        {
            fallback: "Nu am putut incarca profesorul."
        }
    );
}

export function createTeacher(teacher) {

    return request(
        "/api/teachers",
        {
            method: "POST",
            body: teacher,
            fallback: "Nu am putut adauga profesorul."
        }
    );
}

export function updateTeacher(id, teacher) {

    return request(
        `/api/teachers/${id}`,
        {
            method: "PUT",
            body: teacher,
            fallback: "Nu am putut modifica profesorul."
        }
    );
}

export function deleteTeacher(id) {

    return request(
        `/api/teachers/${id}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge profesorul."
        }
    );
}

// =========================
// CLASSROOMS
// =========================

export function getClassrooms() {

    return request(
        "/api/classrooms",
        {
            fallback: "Nu am putut incarca salile."
        }
    );
}

export function createClassroom(classroom) {

    return request(
        "/api/classrooms",
        {
            method: "POST",
            body: classroom,
            fallback: "Nu am putut adauga sala."
        }
    );
}

export function updateClassroom(id, classroom) {

    return request(
        `/api/classrooms/${id}`,
        {
            method: "PUT",
            body: classroom,
            fallback: "Nu am putut modifica sala."
        }
    );
}

export function deleteClassroom(id) {

    return request(
        `/api/classrooms/${id}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge sala."
        }
    );
}

// =========================
// CATALOG
// =========================

export function getStudentCatalog(studentId) {

    return request(
        `/api/catalog/student/${studentId}`,
        {
            fallback: "Nu am putut incarca catalogul."
        }
    );
}

export function getCourseCatalog(courseId) {

    return request(
        `/api/catalog/course/${courseId}`,
        {
            fallback: "Nu am putut incarca catalogul materiei."
        }
    );
}

/*
 * type: "LAB" | "SESSION" | "RETAKE"
 * Intoarce situatia actualizata a studentului la materia respectiva.
 */
export function addGrade(studentId, courseId, grade) {

    return request(
        `/api/catalog/student/${studentId}/course/${courseId}/grades`,
        {
            method: "POST",
            body: grade,
            fallback: "Nu am putut salva nota."
        }
    );
}

export function updateGrade(gradeId, grade) {

    return request(
        `/api/catalog/grades/${gradeId}`,
        {
            method: "PUT",
            body: grade,
            fallback: "Nu am putut modifica nota."
        }
    );
}

export function deleteGrade(gradeId) {

    return request(
        `/api/catalog/grades/${gradeId}`,
        {
            method: "DELETE",
            fallback: "Nu am putut sterge nota."
        }
    );
}
