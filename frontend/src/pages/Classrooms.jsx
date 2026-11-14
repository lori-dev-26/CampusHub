/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from "react";

import {
    getClassrooms,
    createClassroom,
    updateClassroom,
    deleteClassroom
} from "../services/api";


function Classrooms({ user }) {

    const isAdmin = user?.role === "ADMIN";

    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingClassroom, setEditingClassroom] = useState(null);

    const [form, setForm] = useState({
        building: "",
        roomNumber: "",
        capacity: ""
    });


    const loadClassrooms = useCallback(async () => {

        try {

            setError("");

            const data = await getClassrooms();

            setClassrooms(data);

        } catch (error) {

            setError(
                error.message ||
                "Nu am putut incarca salile."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        void loadClassrooms();

    }, [loadClassrooms]);


    const handleChange = (event) => {

        setForm((currentForm) => ({
            ...currentForm,
            [event.target.name]: event.target.value
        }));

    };


    const resetForm = () => {

        setForm({
            building: "",
            roomNumber: "",
            capacity: ""
        });

        setEditingClassroom(null);

    };


    const handleAdd = () => {

        if (!isAdmin) {
            return;
        }

        resetForm();
        setError("");
        setShowForm(true);

    };


    const handleCancel = () => {

        setShowForm(false);
        resetForm();
        setError("");

    };


    const handleEdit = (classroom) => {

        if (!isAdmin) {
            return;
        }

        setEditingClassroom(classroom);

        setForm({
            building: classroom.building || "",
            roomNumber: classroom.roomNumber || "",
            capacity: classroom.capacity || ""
        });

        setError("");
        setShowForm(true);

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!isAdmin) {
            return;
        }

        try {

            setError("");

            const classroomData = {
                ...form,
                capacity: Number(form.capacity)
            };


            if (editingClassroom) {

                await updateClassroom(
                    editingClassroom.id,
                    classroomData
                );

            } else {

                await createClassroom(
                    classroomData
                );

            }


            setShowForm(false);
            resetForm();

            await loadClassrooms();

        } catch (error) {

            setError(
                error.message ||
                "Nu am putut salva sala."
            );

        }

    };


    const handleDelete = async (classroom) => {

        if (!isAdmin) {
            return;
        }

        const confirmed = window.confirm(
            `Sigur vrei sa stergi sala ${classroom.building} ${classroom.roomNumber}?`
        );

        if (!confirmed) {
            return;
        }


        try {

            setError("");

            await deleteClassroom(
                classroom.id
            );

            await loadClassrooms();

        } catch (error) {

            setError(
                error.message ||
                "Nu am putut sterge sala."
            );

        }

    };


    if (loading) {

        return (
            <main className="page-content">

                <div className="empty-state">
                    Se incarca salile...
                </div>

            </main>
        );

    }


    return (
        <main className="page-content classrooms-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        ADMINISTRARE ACADEMICA
                    </span>

                    <h1>
                        Sali
                    </h1>

                    <p>
                        {isAdmin
                            ? "Gestioneaza salile din CampusHub."
                            : "Vezi salile disponibile."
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
                            : "+ Adauga sala"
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
                CLASSROOM FORM
            ========================= */}

            {showForm && isAdmin && (

                <div className="form-card">

                    <h2>
                        {editingClassroom
                            ? "Editeaza sala"
                            : "Adauga sala"
                        }
                    </h2>


                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Cladire
                                </label>

                                <input
                                    type="text"
                                    name="building"
                                    value={form.building}
                                    onChange={handleChange}
                                    placeholder="Ex: FSEGA"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Numar sala
                                </label>

                                <input
                                    type="text"
                                    name="roomNumber"
                                    value={form.roomNumber}
                                    onChange={handleChange}
                                    placeholder="Ex: 201"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Capacitate
                                </label>

                                <input
                                    type="number"
                                    name="capacity"
                                    value={form.capacity}
                                    onChange={handleChange}
                                    min="1"
                                    placeholder="Ex: 120"
                                    required
                                />

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                {editingClassroom
                                    ? "Salveaza modificarile"
                                    : "Adauga sala"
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
                CLASSROOMS TABLE
            ========================= */}

            {classrooms.length === 0 ? (

                <div className="empty-state">

                    Nu exista sali in sistem.

                </div>

            ) : (

                <div className="table-container classrooms-table-container">

                    <table className="data-table classrooms-table">

                        <thead>

                        <tr>

                            <th>
                                ID
                            </th>

                            <th>
                                Sala
                            </th>

                            <th>
                                Cladire
                            </th>

                            <th>
                                Numar sala
                            </th>

                            <th>
                                Capacitate
                            </th>

                            {isAdmin && (

                                <th>
                                    ACTIUNI
                                </th>

                            )}

                        </tr>

                        </thead>


                        <tbody>

                        {classrooms.map((classroom) => (

                            <tr key={classroom.id}>

                                {/* ID */}

                                <td>

                                    <span className="student-id">
                                        #{classroom.id}
                                    </span>

                                </td>


                                {/* SALA */}

                                <td>

                                    <div className="student-table-name">

                                        <span className="student-avatar">
                                            S
                                        </span>


                                        <div>

                                            <strong>
                                                Sala {classroom.roomNumber}
                                            </strong>

                                            <span>
                                                CampusHub
                                            </span>

                                        </div>

                                    </div>

                                </td>


                                {/* CLADIRE */}

                                <td>

                                    <span className="student-number">
                                        {classroom.building}
                                    </span>

                                </td>


                                {/* NUMAR SALA */}

                                <td>

                                    <span className="year-badge">
                                        {classroom.roomNumber}
                                    </span>

                                </td>


                                {/* CAPACITATE */}

                                <td>

                                    <div className="classroom-capacity-cell">

                                        <strong>
                                            {classroom.capacity}
                                        </strong>

                                        <span>
                                            locuri
                                        </span>

                                    </div>

                                </td>


                                {/* ACTIUNI */}

                                {isAdmin && (

                                    <td>

                                        <div className="student-table-actions">

                                            <button
                                                className="table-action-button edit-action"
                                                onClick={() =>
                                                    handleEdit(
                                                        classroom
                                                    )
                                                }
                                            >
                                                Editeaza
                                            </button>


                                            <button
                                                className="table-action-button delete-action"
                                                onClick={() =>
                                                    handleDelete(
                                                        classroom
                                                    )
                                                }
                                            >
                                                Sterge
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


export default Classrooms;