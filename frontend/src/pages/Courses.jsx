import { useEffect, useState } from "react";

import {
    getCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    getTeachers,
    getClassrooms,
    assignTeacherToCourse,
    assignClassroomToCourse,
    getStudents,
    getCourseStudents,
    enrollStudentInCourse,
    removeStudentFromCourse
} from "../services/api";


function Courses({ user }) {

    const isAdmin = user?.role === "ADMIN";

    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [students, setStudents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);

    const [assigningCourse, setAssigningCourse] = useState(null);

    const [managingStudentsCourse, setManagingStudentsCourse] =
        useState(null);

    const [enrolledStudents, setEnrolledStudents] = useState([]);

    const [studentToEnroll, setStudentToEnroll] = useState("");

    const [form, setForm] = useState({
        name: "",
        code: "",
        credits: ""
    });

    const [assignmentForm, setAssignmentForm] = useState({
        teacherId: "",
        classroomId: ""
    });


    const loadData = async () => {

        try {

            setError("");

            const courseData = await getCourses();

            setCourses(courseData);

            if (isAdmin) {

                const [
                    teacherData,
                    classroomData,
                    studentData
                ] = await Promise.all([
                    getTeachers(),
                    getClassrooms(),
                    getStudents()
                ]);

                setTeachers(teacherData);
                setClassrooms(classroomData);
                setStudents(studentData);

            }

        } catch (error) {

            console.error(
                "Eroare la incarcarea cursurilor:",
                error
            );

            setError(
                error.message ||
                "Nu am putut incarca datele."
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        let cancelled = false;


        const loadInitialData = async () => {

            try {

                const courseData = await getCourses();

                if (cancelled) {
                    return;
                }

                setCourses(courseData);


                if (isAdmin) {

                    const [
                        teacherData,
                        classroomData,
                        studentData
                    ] = await Promise.all([
                        getTeachers(),
                        getClassrooms(),
                        getStudents()
                    ]);

                    if (cancelled) {
                        return;
                    }

                    setTeachers(teacherData);
                    setClassrooms(classroomData);
                    setStudents(studentData);

                }

            } catch (error) {

                if (cancelled) {
                    return;
                }

                console.error(
                    "Eroare la incarcarea cursurilor:",
                    error
                );

                setError(
                    error.message ||
                    "Nu am putut incarca datele."
                );

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }

        };


        void loadInitialData();


        return () => {

            cancelled = true;

        };

    }, [isAdmin]);


    const handleChange = (event) => {

        setForm((currentForm) => ({
            ...currentForm,
            [event.target.name]: event.target.value
        }));

    };


    const handleAssignmentChange = (event) => {

        setAssignmentForm((currentForm) => ({
            ...currentForm,
            [event.target.name]: event.target.value
        }));

    };


    const resetForm = () => {

        setForm({
            name: "",
            code: "",
            credits: ""
        });

        setEditingCourse(null);

    };


    const resetAssignmentForm = () => {

        setAssignmentForm({
            teacherId: "",
            classroomId: ""
        });

        setAssigningCourse(null);

    };


    const closeStudentManager = () => {

        setManagingStudentsCourse(null);
        setEnrolledStudents([]);
        setStudentToEnroll("");

    };


    const handleAdd = () => {

        if (!isAdmin) {
            return;
        }

        resetForm();
        setError("");
        setShowForm(true);

    };


    const handleEdit = (course) => {

        if (!isAdmin) {
            return;
        }

        setEditingCourse(course);

        setForm({
            name: course.name || "",
            code: course.code || "",
            credits: course.credits || ""
        });

        setError("");
        setShowForm(true);

    };


    const handleCancel = () => {

        setShowForm(false);
        resetForm();
        setError("");

    };


    const handleAssignmentCancel = () => {

        resetAssignmentForm();
        setError("");

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!isAdmin) {
            return;
        }

        try {

            setError("");

            const courseData = {
                ...form,
                credits: Number(form.credits)
            };


            if (editingCourse) {

                await updateCourse(
                    editingCourse.id,
                    courseData
                );

            } else {

                await createCourse(courseData);

            }


            setShowForm(false);
            resetForm();

            await loadData();

        } catch (error) {

            setError(error.message);

        }

    };


    const handleDelete = async (course) => {

        if (!isAdmin) {
            return;
        }

        const confirmed = window.confirm(
            `Sigur vrei sa stergi cursul ${course.name}?`
        );

        if (!confirmed) {
            return;
        }


        try {

            setError("");

            await deleteCourse(course.id);

            await loadData();

        } catch (error) {

            setError(error.message);

        }

    };


    const handleAssign = (course) => {

        if (!isAdmin) {
            return;
        }

        setAssigningCourse(course);

        setAssignmentForm({
            teacherId: course.teacherId || "",
            classroomId: course.classroomId || ""
        });

        setError("");

    };


    const handleAssignmentSubmit = async (event) => {

        event.preventDefault();

        if (!isAdmin || !assigningCourse) {
            return;
        }


        try {

            setError("");


            if (assignmentForm.teacherId) {

                await assignTeacherToCourse(
                    assigningCourse.id,
                    Number(assignmentForm.teacherId)
                );

            }


            if (assignmentForm.classroomId) {

                await assignClassroomToCourse(
                    assigningCourse.id,
                    Number(assignmentForm.classroomId)
                );

            }


            resetAssignmentForm();

            await loadData();

        } catch (error) {

            setError(error.message);

        }

    };


    const handleManageStudents = async (course) => {

        try {

            setError("");

            setManagingStudentsCourse(course);

            const data = await getCourseStudents(course.id);

            setEnrolledStudents(data);
            setStudentToEnroll("");

            // Sincronizam si numarul afisat in tabelul cursurilor.
            setCourses((currentCourses) =>
                currentCourses.map((currentCourse) =>
                    currentCourse.id === course.id
                        ? {
                            ...currentCourse,
                            studentCount: data.length
                        }
                        : currentCourse
                )
            );

        } catch (error) {

            setError(error.message);

        }

    };


    const handleEnrollStudent = async () => {

        if (!isAdmin || !managingStudentsCourse) {
            return;
        }


        if (!studentToEnroll) {

            setError("Selecteaza un student.");

            return;

        }


        try {

            setError("");

            await enrollStudentInCourse(
                Number(studentToEnroll),
                managingStudentsCourse.id
            );


            const data = await getCourseStudents(
                managingStudentsCourse.id
            );


            setEnrolledStudents(data);
            setStudentToEnroll("");


            // Actualizam imediat numarul de studenti
            // din tabelul principal al cursurilor.
            setCourses((currentCourses) =>
                currentCourses.map((course) =>
                    course.id === managingStudentsCourse.id
                        ? {
                            ...course,
                            studentCount: data.length
                        }
                        : course
                )
            );

        } catch (error) {

            setError(error.message);

        }

    };


    const handleRemoveStudent = async (student) => {

        if (!isAdmin || !managingStudentsCourse) {
            return;
        }


        const confirmed = window.confirm(
            `Sigur vrei sa elimini studentul ${student.firstName} ${student.lastName} de la curs?`
        );

        if (!confirmed) {
            return;
        }


        try {

            setError("");

            await removeStudentFromCourse(
                student.id,
                managingStudentsCourse.id
            );


            const data = await getCourseStudents(
                managingStudentsCourse.id
            );


            setEnrolledStudents(data);


            // Actualizam imediat numarul de studenti
            // din tabelul principal al cursurilor.
            setCourses((currentCourses) =>
                currentCourses.map((course) =>
                    course.id === managingStudentsCourse.id
                        ? {
                            ...course,
                            studentCount: data.length
                        }
                        : course
                )
            );

        } catch (error) {

            setError(error.message);

        }

    };


    const getAvailableStudents = () => {

        const enrolledIds = new Set(
            enrolledStudents.map(
                (student) => student.id
            )
        );

        return students.filter(
            (student) => !enrolledIds.has(student.id)
        );

    };


    if (loading) {

        return (
            <main className="page-content">

                <div className="empty-state">
                    Se incarca cursurile...
                </div>

            </main>
        );

    }


    return (
        <main className="page-content courses-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        ADMINISTRARE ACADEMICA
                    </span>

                    <h1>
                        Cursuri
                    </h1>

                    <p>
                        {isAdmin
                            ? "Gestioneaza cursurile, profesorii, salile si studentii."
                            : "Exploreaza cursurile disponibile in CampusHub."
                        }
                    </p>

                </div>


                {isAdmin && (

                    <button
                        className="primary-button"
                        onClick={
                            showForm
                                ? handleCancel
                                : handleAdd
                        }
                    >
                        {showForm
                            ? "Anuleaza"
                            : "+ Adauga curs"
                        }
                    </button>

                )}

            </div>


            {/* =========================
                ERROR
            ========================= */}

            {error && (

                <div className="error-message">
                    {error}
                </div>

            )}


            {/* =========================
                COURSE FORM
            ========================= */}

            {showForm && isAdmin && (

                <div className="form-card">

                    <h2>
                        {editingCourse
                            ? "Editeaza cursul"
                            : "Adauga un curs nou"
                        }
                    </h2>


                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Nume curs
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Ex: Algoritmi si structuri de date"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Cod curs
                                </label>

                                <input
                                    type="text"
                                    name="code"
                                    value={form.code}
                                    onChange={handleChange}
                                    placeholder="Ex: SDA"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Credite
                                </label>

                                <input
                                    type="number"
                                    name="credits"
                                    value={form.credits}
                                    onChange={handleChange}
                                    min="1"
                                    max="30"
                                    placeholder="Ex: 6"
                                    required
                                />

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                {editingCourse
                                    ? "Salveaza modificarile"
                                    : "Adauga curs"
                                }
                            </button>


                            <button
                                type="button"
                                className="secondary-button"
                                onClick={handleCancel}
                            >
                                Anuleaza
                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* =========================
                ASSIGN TEACHER / CLASSROOM
            ========================= */}

            {assigningCourse && isAdmin && (

                <div className="form-card">

                    <h2>
                        Configureaza cursul:{" "}
                        {assigningCourse.name}
                    </h2>


                    <form onSubmit={handleAssignmentSubmit}>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Profesor
                                </label>

                                <select
                                    name="teacherId"
                                    value={assignmentForm.teacherId}
                                    onChange={handleAssignmentChange}
                                >

                                    <option value="">
                                        Selecteaza profesor
                                    </option>

                                    {teachers.map((teacher) => (

                                        <option
                                            key={teacher.id}
                                            value={teacher.id}
                                        >
                                            {teacher.firstName}{" "}
                                            {teacher.lastName}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            <div className="form-group">

                                <label>
                                    Sala
                                </label>

                                <select
                                    name="classroomId"
                                    value={assignmentForm.classroomId}
                                    onChange={handleAssignmentChange}
                                >

                                    <option value="">
                                        Selecteaza sala
                                    </option>

                                    {classrooms.map((classroom) => (

                                        <option
                                            key={classroom.id}
                                            value={classroom.id}
                                        >
                                            {classroom.building}
                                            {" - "}
                                            {classroom.roomNumber}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                Salveaza configurarea
                            </button>


                            <button
                                type="button"
                                className="secondary-button"
                                onClick={handleAssignmentCancel}
                            >
                                Anuleaza
                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* =========================
                STUDENT MANAGER
            ========================= */}

            {managingStudentsCourse && (

                <div className="form-card student-manager-card">

                    <div className="student-manager-header">

                        <div>

                            <span className="section-eyebrow">
                                STUDENTI INSCRISI
                            </span>

                            <h2>
                                {managingStudentsCourse.name}
                            </h2>

                            <p>
                                Cod curs:{" "}
                                {managingStudentsCourse.code}
                            </p>

                        </div>


                        <button
                            className="secondary-button"
                            onClick={closeStudentManager}
                        >
                            Inchide
                        </button>

                    </div>


                    {isAdmin && (

                        <div className="student-enroll-box">

                            <select
                                value={studentToEnroll}
                                onChange={(event) =>
                                    setStudentToEnroll(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="">
                                    Selecteaza student pentru inscriere
                                </option>

                                {getAvailableStudents().map(
                                    (student) => (

                                        <option
                                            key={student.id}
                                            value={student.id}
                                        >
                                            {student.firstName}{" "}
                                            {student.lastName}
                                        </option>

                                    )
                                )}

                            </select>


                            <button
                                className="primary-button"
                                type="button"
                                onClick={handleEnrollStudent}
                            >
                                Inscrie student
                            </button>

                        </div>

                    )}


                    {enrolledStudents.length === 0 ? (

                        <div className="empty-state">
                            Nu exista studenti inscrisi la acest curs.
                        </div>

                    ) : (

                        <div className="table-container">

                            <table className="data-table">

                                <thead>

                                <tr>

                                    <th>
                                        ID
                                    </th>

                                    <th>
                                        Student
                                    </th>

                                    <th>
                                        Email
                                    </th>

                                    <th>
                                        Numar matricol
                                    </th>

                                    {isAdmin && (
                                        <th>
                                            Actiuni
                                        </th>
                                    )}

                                </tr>

                                </thead>


                                <tbody>

                                {enrolledStudents.map(
                                    (student) => (

                                        <tr key={student.id}>

                                            <td>
                                                #{student.id}
                                            </td>

                                            <td>

                                                <div className="student-table-name">

                                                    <span className="student-avatar">

                                                        {student.firstName?.charAt(0)}
                                                        {student.lastName?.charAt(0)}

                                                    </span>

                                                    <div>

                                                        <strong>
                                                            {student.firstName}{" "}
                                                            {student.lastName}
                                                        </strong>

                                                        <span>
                                                            Student CampusHub
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>

                                            <td>
                                                {student.email}
                                            </td>

                                            <td>

                                                <span className="student-number">
                                                    {student.studentNumber}
                                                </span>

                                            </td>

                                            {isAdmin && (

                                                <td>

                                                    <button
                                                        className="table-action-button delete-action"
                                                        onClick={() =>
                                                            handleRemoveStudent(
                                                                student
                                                            )
                                                        }
                                                    >
                                                        Elimina
                                                    </button>

                                                </td>

                                            )}

                                        </tr>

                                    )
                                )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}


            {/* =========================
                COURSES TABLE
            ========================= */}

            {courses.length === 0 ? (

                <div className="empty-state">
                    Nu exista cursuri in sistem.
                </div>

            ) : (

                <div className="table-container courses-table-container">

                    <table className="data-table courses-table">

                        <thead>

                        <tr>

                            <th>
                                Cod
                            </th>

                            <th>
                                Curs
                            </th>

                            <th>
                                Profesor
                            </th>

                            <th>
                                Sala
                            </th>

                            <th>
                                Studenti
                            </th>

                            <th>
                                Actiuni
                            </th>

                        </tr>

                        </thead>


                        <tbody>

                        {courses.map((course) => {

                            const studentCount =
                                course.studentCount ??
                                course.studentsCount ??
                                course.numberOfStudents ??
                                0;

                            return (

                                <tr key={course.id}>

                                    <td>

                                        <span className="course-code">
                                            {course.code}
                                        </span>

                                    </td>


                                    <td>

                                        <div className="course-table-name">

                                            <strong>
                                                {course.name}
                                            </strong>

                                            <span>
                                                {course.credits} credite
                                            </span>

                                        </div>

                                    </td>


                                    <td>

                                        <div className="table-person">

                                            <span className="table-avatar">
                                                PR
                                            </span>

                                            <span>
                                                {course.teacherName ||
                                                    "Neatribuit"
                                                }
                                            </span>

                                        </div>

                                    </td>


                                    <td>

                                        <div className="table-person">

                                            <span className="table-avatar">
                                                SA
                                            </span>

                                            <span>
                                                {course.classroomName ||
                                                    "Neatribuita"
                                                }
                                            </span>

                                        </div>

                                    </td>


                                    <td>

                                        <span className="student-count">
                                            {studentCount}
                                        </span>

                                    </td>


                                    <td>

                                        <div className="course-table-actions">

                                            <button
                                                className="table-action-button view-action"
                                                onClick={() =>
                                                    handleManageStudents(
                                                        course
                                                    )
                                                }
                                            >
                                                Vezi
                                            </button>


                                            {isAdmin && (

                                                <>

                                                    <button
                                                        className="table-action-button edit-action"
                                                        onClick={() =>
                                                            handleEdit(
                                                                course
                                                            )
                                                        }
                                                    >
                                                        Editeaza
                                                    </button>


                                                    <button
                                                        className="table-action-button configure-action"
                                                        onClick={() =>
                                                            handleAssign(
                                                                course
                                                            )
                                                        }
                                                    >
                                                        Configureaza
                                                    </button>


                                                    <button
                                                        className="table-action-button delete-action"
                                                        onClick={() =>
                                                            handleDelete(
                                                                course
                                                            )
                                                        }
                                                    >
                                                        Sterge
                                                    </button>

                                                </>

                                            )}

                                        </div>

                                    </td>

                                </tr>

                            );

                        })}

                        </tbody>

                    </table>

                </div>

            )}

        </main>
    );
}


export default Courses;
