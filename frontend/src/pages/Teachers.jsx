/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from "react";

import {
    getTeachers,
    updateTeacher
} from "../services/api";


function Teachers({ user }) {

    const isAdmin = user?.role === "ADMIN";

    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState(null);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        department: ""
    });


    /* =========================================================
       LOAD TEACHERS
    ========================================================= */

    const loadTeachers = useCallback(async () => {

        try {

            setError("");

            const data = await getTeachers();

            setTeachers(data);

        } catch (error) {

            setError(
                error.message ||
                "Nu am putut incarca profesorii."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        void loadTeachers();

    }, [loadTeachers]);


    /* =========================================================
       FORM
    ========================================================= */

    const handleChange = (event) => {

        setForm((currentForm) => ({
            ...currentForm,
            [event.target.name]: event.target.value
        }));

    };


    const resetForm = () => {

        setForm({
            firstName: "",
            lastName: "",
            email: "",
            department: ""
        });

        setEditingTeacher(null);

    };


    const handleCancel = () => {

        setShowForm(false);
        resetForm();
        setError("");

    };


    /* =========================================================
       EDIT
    ========================================================= */

    const handleEdit = (teacher) => {

        if (!isAdmin) {
            return;
        }

        setEditingTeacher(teacher);

        setForm({
            firstName: teacher.firstName || "",
            lastName: teacher.lastName || "",
            email: teacher.email || "",
            department: teacher.department || ""
        });

        setError("");
        setShowForm(true);

    };


    /* =========================================================
       UPDATE TEACHER
    ========================================================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!isAdmin || !editingTeacher) {
            return;
        }


        try {

            setError("");


            await updateTeacher(
                editingTeacher.id,
                form
            );


            setShowForm(false);
            resetForm();

            await loadTeachers();

        } catch (error) {

            setError(
                error.message ||
                "Nu am putut actualiza profesorul."
            );

        }

    };


    /* =========================================================
       LOADING
    ========================================================= */

    if (loading) {

        return (
            <main className="page-content">

                <div className="empty-state">
                    Se incarca profesorii...
                </div>

            </main>
        );

    }


    /* =========================================================
       PAGE
    ========================================================= */

    return (
        <main className="page-content teachers-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        ADMINISTRARE ACADEMICA
                    </span>

                    <h1>
                        Profesori
                    </h1>

                    <p>
                        {isAdmin
                            ? "Gestioneaza profesorii din CampusHub."
                            : "Vezi profesorii din CampusHub."
                        }
                    </p>

                </div>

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
                EDIT TEACHER FORM
            ========================= */}

            {showForm && isAdmin && editingTeacher && (

                <div className="form-card">

                    <h2>
                        Editeaza profesor
                    </h2>


                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Prenume
                                </label>

                                <input
                                    type="text"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    placeholder="Ex: Ion"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Nume
                                </label>

                                <input
                                    type="text"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    placeholder="Ex: Popescu"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="profesor@example.com"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Departament
                                </label>

                                <input
                                    type="text"
                                    name="department"
                                    value={form.department}
                                    onChange={handleChange}
                                    placeholder="Ex: Informatica"
                                    required
                                />

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                Salveaza modificarile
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
                TEACHERS TABLE
            ========================= */}

            {teachers.length === 0 ? (

                <div className="empty-state">

                    Nu exista profesori in sistem.

                </div>

            ) : (

                <div className="table-container teachers-table-container">

                    <table className="data-table teachers-table">

                        <thead>

                        <tr>

                            <th>
                                ID
                            </th>

                            <th>
                                Profesor
                            </th>

                            <th>
                                Email
                            </th>

                            <th>
                                Departament
                            </th>

                            {isAdmin && (

                                <th>
                                    ACTIUNI
                                </th>

                            )}

                        </tr>

                        </thead>


                        <tbody>

                        {teachers.map((teacher) => (

                            <tr key={teacher.id}>

                                {/* ID */}

                                <td>

                                        <span className="student-id">
                                            #{teacher.id}
                                        </span>

                                </td>


                                {/* PROFESOR */}

                                <td>

                                    <div className="student-table-name">

                                            <span className="student-avatar">

                                                {teacher.firstName?.charAt(0)}
                                                {teacher.lastName?.charAt(0)}

                                            </span>


                                        <div>

                                            <strong>
                                                {teacher.firstName}{" "}
                                                {teacher.lastName}
                                            </strong>

                                            <span>
                                                    Profesor CampusHub
                                                </span>

                                        </div>

                                    </div>

                                </td>


                                {/* EMAIL */}

                                <td>

                                        <span className="student-email">
                                            {teacher.email}
                                        </span>

                                </td>


                                {/* DEPARTAMENT */}

                                <td>

                                        <span className="year-badge">
                                            {teacher.department}
                                        </span>

                                </td>


                                {/* ACTIUNI */}

                                {isAdmin && (

                                    <td>

                                        <div className="student-table-actions">

                                            <button
                                                className="table-action-button edit-action"
                                                onClick={() =>
                                                    handleEdit(teacher)
                                                }
                                            >
                                                Editeaza
                                            </button>

                                        </div>

                                    </td>

                                )}

                            </tr>

                        ))}

                        </tbody>

                    </table>

                </div>

            )}

        </main>
    );
}


export default Teachers;