import { useCallback, useEffect, useState } from "react";

import {
    getStudents,
    updateStudent
} from "../services/api";


function Students({ user }) {

    const isAdmin = user?.role === "ADMIN";

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        studentNumber: "",
        yearOfStudy: ""
    });


    /* =========================================================
       LOAD STUDENTS
    ========================================================= */

    const loadStudents = useCallback(async () => {

        try {

            setError("");

            const data = await getStudents();

            setStudents(data);

        } catch (error) {

            setError(
                error?.message ||
                "Studentii nu au putut fi incarcati."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        void loadStudents();

    }, [loadStudents]);


    /* =========================================================
       FORM
    ========================================================= */

    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));

    };


    const resetForm = () => {

        setForm({
            firstName: "",
            lastName: "",
            email: "",
            studentNumber: "",
            yearOfStudy: ""
        });

        setEditingStudent(null);

    };


    /* =========================================================
       EDIT
    ========================================================= */

    const handleEdit = (student) => {

        if (!isAdmin || submitting) {
            return;
        }

        setEditingStudent(student);

        setForm({
            firstName: student.firstName || "",
            lastName: student.lastName || "",
            email: student.email || "",
            studentNumber: student.studentNumber || "",
            yearOfStudy: student.yearOfStudy || ""
        });

        setError("");
        setShowForm(true);

    };


    const handleCancel = () => {

        if (submitting) {
            return;
        }

        setShowForm(false);

        resetForm();

        setError("");

    };


    /* =========================================================
       UPDATE STUDENT
    ========================================================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (
            !isAdmin ||
            submitting ||
            !editingStudent
        ) {
            return;
        }


        const year = Number(form.yearOfStudy);


        if (
            !Number.isInteger(year) ||
            year < 1 ||
            year > 4
        ) {

            setError(
                "Anul de studiu trebuie sa fie intre 1 si 4."
            );

            return;

        }


        try {

            setSubmitting(true);
            setError("");


            const studentData = {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                studentNumber: form.studentNumber.trim(),
                yearOfStudy: year
            };


            await updateStudent(
                editingStudent.id,
                studentData
            );


            setShowForm(false);

            resetForm();

            await loadStudents();

        } catch (error) {

            setError(
                error?.message ||
                "Studentul nu a putut fi actualizat."
            );

        } finally {

            setSubmitting(false);

        }

    };


    /* =========================================================
       LOADING
    ========================================================= */

    if (loading) {

        return (
            <main className="page-content students-page">

                <div className="dashboard-loading">

                    <div className="loading-spinner"></div>

                    <div>

                        <strong>
                            Se incarca studentii...
                        </strong>

                        <span>
                            Se preiau datele din CampusHub.
                        </span>

                    </div>

                </div>

            </main>
        );

    }


    /* =========================================================
       PAGE
    ========================================================= */

    return (
        <main className="page-content students-page">

            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        ADMINISTRARE ACADEMICA
                    </span>

                    <h1>
                        Studenti
                    </h1>

                    <p>
                        {isAdmin
                            ? "Gestioneaza studentii din CampusHub."
                            : "Vezi studentii din CampusHub."
                        }
                    </p>

                </div>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="error-message">
                    {error}
                </div>

            )}


            {/* =================================================
                EDIT STUDENT FORM
            ================================================= */}

            {showForm && isAdmin && editingStudent && (

                <div className="form-card">

                    <h2>
                        Editeaza student
                    </h2>


                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">


                            {/* PRENUME */}

                            <div className="form-group">

                                <label htmlFor="firstName">
                                    Prenume
                                </label>

                                <input
                                    id="firstName"
                                    type="text"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    placeholder="Ex: Lorand"
                                    disabled={submitting}
                                    required
                                />

                            </div>


                            {/* NUME */}

                            <div className="form-group">

                                <label htmlFor="lastName">
                                    Nume
                                </label>

                                <input
                                    id="lastName"
                                    type="text"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    placeholder="Ex: Lupea"
                                    disabled={submitting}
                                    required
                                />

                            </div>


                            {/* EMAIL */}

                            <div className="form-group">

                                <label htmlFor="email">
                                    Email
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="student@example.com"
                                    disabled={submitting}
                                    required
                                />

                            </div>


                            {/* NUMAR MATRICOL */}

                            <div className="form-group">

                                <label htmlFor="studentNumber">
                                    Numar matricol
                                </label>

                                <input
                                    id="studentNumber"
                                    type="text"
                                    name="studentNumber"
                                    value={form.studentNumber}
                                    onChange={handleChange}
                                    placeholder="Ex: 123456"
                                    disabled={submitting}
                                    required
                                />

                            </div>


                            {/* AN DE STUDIU */}

                            <div className="form-group">

                                <label htmlFor="yearOfStudy">
                                    An de studiu
                                </label>

                                <input
                                    id="yearOfStudy"
                                    type="number"
                                    name="yearOfStudy"
                                    value={form.yearOfStudy}
                                    onChange={handleChange}
                                    min="1"
                                    max="4"
                                    step="1"
                                    placeholder="1 - 4"
                                    disabled={submitting}
                                    required
                                />

                            </div>

                        </div>


                        {/* FORM ACTIONS */}

                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={submitting}
                            >

                                {submitting ? (

                                    <>
                                        <span className="button-spinner"></span>
                                        Se salveaza...
                                    </>

                                ) : (

                                    "Salveaza modificarile"

                                )}

                            </button>


                            <button
                                type="button"
                                className="secondary-button"
                                onClick={handleCancel}
                                disabled={submitting}
                            >
                                Anuleaza
                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* =================================================
                STUDENTS TABLE
            ================================================= */}

            {students.length === 0 ? (

                <div className="empty-state">

                    Nu exista studenti in sistem.

                </div>

            ) : (

                <div className="table-container students-table-container">

                    <table className="data-table students-table">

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

                            <th>
                                An
                            </th>

                            {isAdmin && (

                                <th>
                                    Actiuni
                                </th>

                            )}

                        </tr>

                        </thead>


                        <tbody>

                        {students.map((student) => {



                            return (

                                <tr key={student.id}>


                                    <td>

                                            <span className="student-id">
                                                #{student.id}
                                            </span>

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

                                            <span className="student-email">
                                                {student.email}
                                            </span>

                                    </td>


                                    <td>

                                            <span className="student-number">
                                                {student.studentNumber}
                                            </span>

                                    </td>


                                    <td>

                                            <span className="year-badge">
                                                Anul {student.yearOfStudy}
                                            </span>

                                    </td>


                                    {isAdmin && (

                                        <td>

                                            <div className="student-table-actions">

                                                <button
                                                    type="button"
                                                    className="table-action-button edit-action"
                                                    onClick={() =>
                                                        handleEdit(student)
                                                    }
                                                    disabled={submitting}
                                                >
                                                    Editeaza
                                                </button>

                                            </div>

                                        </td>

                                    )}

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


export default Students;