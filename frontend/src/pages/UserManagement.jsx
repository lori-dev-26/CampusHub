import { useEffect, useMemo, useState } from "react";

import {
    createAdminStudent,
    createAdminTeacher,
    createAdmin,
    getUsers,
    deleteUser,
    updateUser
} from "../services/api";


const USERS_PER_PAGE = 8;


function UserManagement({ user: currentUser }) {

    const [activeForm, setActiveForm] = useState("student");

    const [users, setUsers] = useState([]);

    const [loadingUsers, setLoadingUsers] = useState(true);
    const [deletingUserId, setDeletingUserId] = useState(null);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [page, setPage] = useState(1);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        studentNumber: "",
        yearOfStudy: "",
        department: "",
        username: "",
        password: ""
    });
    const [savingEdit, setSavingEdit] = useState(false);
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [studentForm, setStudentForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        studentNumber: "",
        yearOfStudy: "",
        username: "",
        password: ""
    });

    const [teacherForm, setTeacherForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        department: "",
        username: "",
        password: ""
    });

    const [adminForm, setAdminForm] = useState({
        username: "",
        password: ""
    });


    // =========================
    // LOAD USERS
    // =========================

    const loadUsers = async () => {

        try {

            setLoadingUsers(true);
            setError("");

            const data = await getUsers();

            setUsers(data);

        } catch (err) {

            console.error(
                "Eroare la incarcarea utilizatorilor:",
                err
            );

            setError(
                err.message ||
                "Nu am putut incarca utilizatorii."
            );

        } finally {

            setLoadingUsers(false);

        }
    };


    useEffect(() => {

        void loadUsers();

    }, []);


    // =========================
    // STATISTICS
    // =========================

    const statistics = useMemo(() => {

        const total = users.length;

        const students = users.filter(
            (user) => user.role === "STUDENT"
        ).length;

        const teachers = users.filter(
            (user) => user.role === "TEACHER"
        ).length;

        const admins = users.filter(
            (user) => user.role === "ADMIN"
        ).length;

        return {
            total,
            students,
            teachers,
            admins
        };

    }, [users]);


    // =========================
    // SEARCH / FILTER / PAGINATION
    // =========================

    const filteredUsers = useMemo(() => {

        const query = search.trim().toLowerCase();

        return users.filter((user) => {

            if (
                roleFilter !== "ALL" &&
                user.role !== roleFilter
            ) {
                return false;
            }

            if (!query) {
                return true;
            }

            return [
                user.username,
                user.firstName,
                user.lastName,
                user.studentName,
                user.teacherName,
                user.email,
                user.studentNumber,
                user.department
            ].some((value) =>
                value &&
                String(value).toLowerCase().includes(query)
            );
        });

    }, [users, search, roleFilter]);


    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / USERS_PER_PAGE)
    );

    const currentPage = Math.min(page, totalPages);

    const pagedUsers = useMemo(() => {

        const start = (currentPage - 1) * USERS_PER_PAGE;

        return filteredUsers.slice(
            start,
            start + USERS_PER_PAGE
        );

    }, [filteredUsers, currentPage]);


    // =========================
    // MESSAGES
    // =========================

    const resetMessages = () => {

        setMessage("");
        setError("");

    };


    // =========================
    // FORM SWITCH
    // =========================

    const changeActiveForm = (form) => {

        setActiveForm(form);
        resetMessages();

    };


    // =========================
    // STUDENT CHANGE
    // =========================

    const handleStudentChange = (event) => {

        const { name, value } = event.target;

        setStudentForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // =========================
    // TEACHER CHANGE
    // =========================

    const handleTeacherChange = (event) => {

        const { name, value } = event.target;

        setTeacherForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // =========================
    // ADMIN CHANGE
    // =========================

    const handleAdminChange = (event) => {

        const { name, value } = event.target;

        setAdminForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // =========================
    // RESET STUDENT FORM
    // =========================

    const resetStudentForm = () => {

        setStudentForm({
            firstName: "",
            lastName: "",
            email: "",
            studentNumber: "",
            yearOfStudy: "",
            username: "",
            password: ""
        });

    };


    // =========================
    // RESET TEACHER FORM
    // =========================

    const resetTeacherForm = () => {

        setTeacherForm({
            firstName: "",
            lastName: "",
            email: "",
            department: "",
            username: "",
            password: ""
        });

    };


    // =========================
    // RESET ADMIN FORM
    // =========================

    const resetAdminForm = () => {

        setAdminForm({
            username: "",
            password: ""
        });

    };


    // =========================
    // CREATE STUDENT
    // =========================

    const handleStudentSubmit = async (event) => {

        event.preventDefault();

        resetMessages();
        setLoading(true);

        try {

            await createAdminStudent({
                firstName: studentForm.firstName,
                lastName: studentForm.lastName,
                email: studentForm.email,
                studentNumber: studentForm.studentNumber,
                yearOfStudy: Number(studentForm.yearOfStudy),
                username: studentForm.username,
                password: studentForm.password
            });

            setMessage(
                "Contul de student a fost creat cu succes."
            );

            resetStudentForm();

            await loadUsers();

        } catch (err) {

            console.error(
                "Eroare la crearea studentului:",
                err
            );

            setError(
                err.message ||
                "Nu am putut crea contul de student."
            );

        } finally {

            setLoading(false);

        }
    };


    // =========================
    // CREATE TEACHER
    // =========================

    const handleTeacherSubmit = async (event) => {

        event.preventDefault();

        resetMessages();
        setLoading(true);

        try {

            await createAdminTeacher({
                firstName: teacherForm.firstName,
                lastName: teacherForm.lastName,
                email: teacherForm.email,
                department: teacherForm.department,
                username: teacherForm.username,
                password: teacherForm.password
            });

            setMessage(
                "Contul de profesor a fost creat cu succes."
            );

            resetTeacherForm();

            await loadUsers();

        } catch (err) {

            console.error(
                "Eroare la crearea profesorului:",
                err
            );

            setError(
                err.message ||
                "Nu am putut crea contul de profesor."
            );

        } finally {

            setLoading(false);

        }
    };


    // =========================
    // CREATE ADMIN
    // =========================

    const handleAdminSubmit = async (event) => {

        event.preventDefault();

        resetMessages();
        setLoading(true);

        try {

            await createAdmin({
                username: adminForm.username,
                password: adminForm.password
            });

            setMessage(
                "Contul de administrator a fost creat cu succes."
            );

            resetAdminForm();

            await loadUsers();

        } catch (err) {

            console.error(
                "Eroare la crearea administratorului:",
                err
            );

            setError(
                err.message ||
                "Nu am putut crea contul de administrator."
            );

        } finally {

            setLoading(false);

        }
    };


    // =========================
    // DELETE USER
    // =========================

    const handleDeleteUser = (user) => {

        resetMessages();

        setDeleteTarget(user);

    };


    const handleCancelDelete = () => {

        if (deletingUserId !== null) {
            return;
        }

        setDeleteTarget(null);

    };


    const handleConfirmDelete = async () => {

        const user = deleteTarget;

        if (!user) {
            return;
        }

        setDeletingUserId(user.id);

        try {

            await deleteUser(user.id);

            setUsers((previous) =>
                previous.filter(
                    (currentUser) =>
                        currentUser.id !== user.id
                )
            );

            setMessage(
                `Utilizatorul "${user.username}" a fost sters cu succes.`
            );

        } catch (err) {

            console.error(
                "Eroare la stergerea utilizatorului:",
                err
            );

            setError(
                err.message ||
                "Nu am putut sterge utilizatorul."
            );

        } finally {

            setDeletingUserId(null);

            setDeleteTarget(null);

        }
    };


    // =========================
    // EDIT USER
    // =========================

    const handleEditChange = (event) => {

        const { name, value } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    const handleStartEdit = (user) => {

        resetMessages();

        setEditingUser(user);

        setEditForm({
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            studentNumber: user.studentNumber || "",
            yearOfStudy: user.yearOfStudy ? String(user.yearOfStudy) : "",
            department: user.department || "",
            username: user.username || "",
            password: ""
        });

        setTimeout(() => {
            document
                .getElementById("user-edit-form")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 0);

    };


    const handleCancelEdit = () => {

        if (savingEdit) {
            return;
        }

        setEditingUser(null);

    };


    const handleEditSubmit = async (event) => {

        event.preventDefault();

        if (!editingUser) {
            return;
        }

        resetMessages();

        if (
            editForm.password &&
            editForm.password.length < 6
        ) {

            setError(
                "Parola noua trebuie sa aiba cel putin 6 caractere."
            );

            return;
        }

        setSavingEdit(true);

        try {

            const payload = {
                username: editForm.username,
                firstName: editForm.firstName,
                lastName: editForm.lastName
            };

            if (editingUser.role === "STUDENT") {
                payload.email = editForm.email;
                payload.studentNumber = editForm.studentNumber;
                payload.yearOfStudy = Number(editForm.yearOfStudy);
            }

            if (editingUser.role === "TEACHER") {
                payload.email = editForm.email;
                payload.department = editForm.department;
            }

            if (editForm.password) {
                payload.password = editForm.password;
            }

            await updateUser(editingUser.id, payload);

            setMessage(
                `Utilizatorul "${editForm.username}" a fost actualizat cu succes.`
            );

            setEditingUser(null);

            await loadUsers();

        } catch (err) {

            console.error(
                "Eroare la actualizarea utilizatorului:",
                err
            );

            setError(
                err.message ||
                "Nu am putut actualiza utilizatorul."
            );

        } finally {

            setSavingEdit(false);

        }
    };


    // =========================
    // ROLE HELPERS
    // =========================

    const getRoleClass = (role) => {

        switch (role) {

            case "ADMIN":
                return "admin";

            case "TEACHER":
                return "teacher";

            case "STUDENT":
                return "student";

            default:
                return "student";
        }
    };


    const getRoleLabel = (role) => {

        switch (role) {

            case "ADMIN":
                return "Administrator";

            case "TEACHER":
                return "Profesor";

            case "STUDENT":
                return "Student";

            default:
                return role;
        }
    };


    // =========================
    // ASSOCIATED PERSON
    // =========================

    const getAssociatedName = (user) => {

        if (user.studentName) {
            return user.studentName;
        }

        if (user.teacherName) {
            return user.teacherName;
        }

        const adminName = [user.firstName, user.lastName]
            .filter(Boolean)
            .join(" ");

        return adminName || "Cont administrator";
    };


    // =========================
    // USER INITIALS
    // =========================

    const getUserInitials = (user) => {

        if (user.studentName) {

            return user.studentName
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part.charAt(0))
                .join("")
                .toUpperCase();

        }

        if (user.teacherName) {

            return user.teacherName
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part.charAt(0))
                .join("")
                .toUpperCase();

        }

        if (user.firstName || user.lastName) {

            return [user.firstName, user.lastName]
                .filter(Boolean)
                .map((part) => part.charAt(0))
                .join("")
                .toUpperCase();

        }

        return user.username
            ?.slice(0, 2)
            .toUpperCase() || "US";
    };


    return (
        <main className="page-content user-management-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="page-header user-management-header">

                <div>

                    <span className="section-eyebrow">
                        ADMINISTRATION
                    </span>

                    <h1>
                        Administrare utilizatori
                    </h1>

                    <p>
                        Gestioneaza conturile, rolurile si
                        accesul utilizatorilor CampusHub.
                    </p>

                </div>

            </div>


            {/* =========================
                STATISTICS
            ========================= */}

            <div className="user-management-stats">

                <div className="user-stat-card">

                    <div className="user-stat-icon">
                        U
                    </div>

                    <div>

                        <span>
                            Total utilizatori
                        </span>

                        <strong>
                            {statistics.total}
                        </strong>

                    </div>

                </div>


                <div className="user-stat-card">

                    <div className="user-stat-icon student-stat-icon">
                        S
                    </div>

                    <div>

                        <span>
                            Studenti
                        </span>

                        <strong>
                            {statistics.students}
                        </strong>

                    </div>

                </div>


                <div className="user-stat-card">

                    <div className="user-stat-icon teacher-stat-icon">
                        P
                    </div>

                    <div>

                        <span>
                            Profesori
                        </span>

                        <strong>
                            {statistics.teachers}
                        </strong>

                    </div>

                </div>


                <div className="user-stat-card">

                    <div className="user-stat-icon admin-stat-icon">
                        A
                    </div>

                    <div>

                        <span>
                            Administratori
                        </span>

                        <strong>
                            {statistics.admins}
                        </strong>

                    </div>

                </div>

            </div>


            {/* =========================
                USERS TABLE
            ========================= */}

            <section className="user-management-card users-table-card">

                <div className="user-management-card-header">

                    <div>

                        <span className="card-eyebrow">
                            USER DIRECTORY
                        </span>

                        <h2>
                            Conturi existente
                        </h2>

                        <p>
                            Vizualizeaza toate conturile
                            inregistrate in CampusHub.
                        </p>

                    </div>


                    <div className="users-count">

                        <strong>
                            {users.length}
                        </strong>

                        <span>
                            conturi
                        </span>

                    </div>

                </div>


                <div className="users-toolbar">

                    <input
                        type="search"
                        className="users-search"
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Cauta dupa nume, username, email..."
                    />

                    <select
                        className="users-role-filter"
                        value={roleFilter}
                        onChange={(event) => {
                            setRoleFilter(event.target.value);
                            setPage(1);
                        }}
                    >

                        <option value="ALL">
                            Toate rolurile
                        </option>

                        <option value="STUDENT">
                            Studenti
                        </option>

                        <option value="TEACHER">
                            Profesori
                        </option>

                        <option value="ADMIN">
                            Administratori
                        </option>

                    </select>

                </div>


                <div className="users-table-wrapper">

                    {loadingUsers ? (

                        <div className="users-table-loading">

                            <div className="loading-spinner"></div>

                            <span>
                                Se incarca utilizatorii...
                            </span>

                        </div>

                    ) : users.length === 0 ? (

                        <div className="users-empty">

                            <div className="users-empty-icon">
                                U
                            </div>

                            <strong>
                                Nu exista conturi
                            </strong>

                            <span>
                                Creeaza primul utilizator folosind
                                formularul de mai jos.
                            </span>

                        </div>

                    ) : (

                        <>

                        <div className="users-table-scroll">

                            <table className="users-table">

                                <thead>

                                <tr>

                                    <th>
                                        Utilizator
                                    </th>

                                    <th>
                                        Rol
                                    </th>

                                    <th>
                                        Profil asociat
                                    </th>

                                    <th>
                                        ID
                                    </th>

                                    <th>
                                        Actiuni
                                    </th>

                                </tr>

                                </thead>


                                <tbody>

                                {pagedUsers.map((user) => (

                                    <tr key={user.id}>

                                        <td>

                                            <div className="user-table-username">

                                                <div
                                                    className={`user-table-avatar ${getRoleClass(user.role)}`}
                                                >
                                                    {getUserInitials(user)}
                                                </div>

                                                <div className="user-table-user-info">

                                                    <strong>
                                                        {user.username}
                                                    </strong>

                                                    <span>
                                                        Cont CampusHub
                                                    </span>

                                                </div>

                                            </div>

                                        </td>


                                        <td>

                                            <span
                                                className={`user-role-badge ${getRoleClass(user.role)}`}
                                            >

                                                <span className="user-role-dot"></span>

                                                {getRoleLabel(user.role)}

                                            </span>

                                        </td>


                                        <td>

                                            <span className="user-associated-name">

                                                {getAssociatedName(user)}

                                            </span>

                                        </td>


                                        <td>

                                            <span className="user-id">
                                                #{user.id}
                                            </span>

                                        </td>


                                        <td>

                                            <div className="user-table-actions">

                                            <button
                                                type="button"
                                                className="user-delete-button user-edit-button"
                                                onClick={() =>
                                                    handleStartEdit(user)
                                                }
                                                disabled={
                                                    savingEdit ||
                                                    deletingUserId === user.id
                                                }
                                            >
                                                Editeaza
                                            </button>

                                            <button
                                                type="button"
                                                className="user-delete-button"
                                                onClick={() =>
                                                    handleDeleteUser(user)
                                                }
                                                disabled={
                                                    deletingUserId === user.id ||
                                                    user.username === currentUser?.username
                                                }
                                                title={
                                                    user.username === currentUser?.username
                                                        ? "Nu iti poti sterge propriul cont"
                                                        : undefined
                                                }
                                            >

                                                {deletingUserId === user.id
                                                    ? "Se sterge..."
                                                    : "Sterge"
                                                }

                                            </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {pagedUsers.length === 0 && (

                                    <tr>

                                        <td colSpan={5}>

                                            <span className="users-no-results">
                                                Niciun cont nu corespunde cautarii.
                                            </span>

                                        </td>

                                    </tr>

                                )}

                                </tbody>

                            </table>

                        </div>


                        {filteredUsers.length > USERS_PER_PAGE && (

                            <div className="users-pagination">

                                <span>
                                    Pagina {currentPage} din {totalPages}
                                    {" "}
                                    ({filteredUsers.length} conturi)
                                </span>

                                <div className="users-pagination-actions">

                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() =>
                                            setPage(currentPage - 1)
                                        }
                                        disabled={currentPage === 1}
                                    >
                                        Inapoi
                                    </button>

                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() =>
                                            setPage(currentPage + 1)
                                        }
                                        disabled={currentPage === totalPages}
                                    >
                                        Inainte
                                    </button>

                                </div>

                            </div>

                        )}

                        </>

                    )}

                </div>

            </section>


            {/* =========================
                EDIT USER FORM
            ========================= */}

            {editingUser && (

                <form
                    id="user-edit-form"
                    className="user-management-card user-account-form"
                    onSubmit={handleEditSubmit}
                >

                    <div className="user-management-card-header">

                        <div>

                            <span className="card-eyebrow">
                                EDIT ACCOUNT
                            </span>

                            <h2>
                                Editeaza {getRoleLabel(editingUser.role).toLowerCase()}
                            </h2>

                            <p>
                                Modifica datele contului
                                {" "}
                                <strong>{editingUser.username}</strong>.
                                Lasa parola goala daca nu vrei sa o schimbi.
                            </p>

                        </div>

                    </div>


                    {editingUser.role !== "ADMIN" ? (

                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    01
                                </div>

                                <div>

                                    <h3>
                                        Date personale
                                    </h3>

                                    <p>
                                        {editingUser.role === "STUDENT"
                                            ? "Informatii de baza despre student."
                                            : "Informatii despre profesor."
                                        }
                                    </p>

                                </div>

                            </div>

                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Prenume
                                    </label>

                                    <input
                                        type="text"
                                        name="firstName"
                                        value={editForm.firstName}
                                        onChange={handleEditChange}
                                        disabled={savingEdit}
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
                                        value={editForm.lastName}
                                        onChange={handleEditChange}
                                        disabled={savingEdit}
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
                                        value={editForm.email}
                                        onChange={handleEditChange}
                                        disabled={savingEdit}
                                        required
                                    />

                                </div>

                                {editingUser.role === "STUDENT" && (

                                    <>

                                        <div className="form-group">

                                            <label>
                                                Numar matricol
                                            </label>

                                            <input
                                                type="text"
                                                name="studentNumber"
                                                value={editForm.studentNumber}
                                                onChange={handleEditChange}
                                                disabled={savingEdit}
                                                required
                                            />

                                        </div>

                                        <div className="form-group">

                                            <label>
                                                An de studiu
                                            </label>

                                            <select
                                                name="yearOfStudy"
                                                value={editForm.yearOfStudy}
                                                onChange={handleEditChange}
                                                disabled={savingEdit}
                                                required
                                            >

                                                <option value="">
                                                    Selecteaza anul
                                                </option>

                                                <option value="1">
                                                    Anul 1
                                                </option>

                                                <option value="2">
                                                    Anul 2
                                                </option>

                                                <option value="3">
                                                    Anul 3
                                                </option>

                                                <option value="4">
                                                    Anul 4
                                                </option>

                                            </select>

                                        </div>

                                    </>

                                )}

                                {editingUser.role === "TEACHER" && (

                                    <div className="form-group">

                                        <label>
                                            Departament
                                        </label>

                                        <input
                                            type="text"
                                            name="department"
                                            value={editForm.department}
                                            onChange={handleEditChange}
                                            disabled={savingEdit}
                                            required
                                        />

                                    </div>

                                )}

                            </div>

                        </div>

                    ) : (

                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    01
                                </div>

                                <div>

                                    <h3>
                                        Nume
                                    </h3>

                                    <p>
                                        Numele afisat pentru acest administrator (optional).
                                    </p>

                                </div>

                            </div>

                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Prenume
                                    </label>

                                    <input
                                        type="text"
                                        name="firstName"
                                        value={editForm.firstName}
                                        onChange={handleEditChange}
                                        placeholder="Ex. Andrei"
                                        disabled={savingEdit}
                                    />

                                </div>

                                <div className="form-group">

                                    <label>
                                        Nume
                                    </label>

                                    <input
                                        type="text"
                                        name="lastName"
                                        value={editForm.lastName}
                                        onChange={handleEditChange}
                                        placeholder="Ex. Popescu"
                                        disabled={savingEdit}
                                    />

                                </div>

                            </div>

                        </div>

                    )}


                    <div className="form-section">

                        <div className="form-section-heading">

                            <div className="form-section-number">
                                02
                            </div>

                            <div>

                                <h3>
                                    Date de autentificare
                                </h3>

                                <p>
                                    Username-ul si parola folosite pentru conectarea in CampusHub.
                                </p>

                            </div>

                        </div>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Username
                                </label>

                                <input
                                    type="text"
                                    name="username"
                                    value={editForm.username}
                                    onChange={handleEditChange}
                                    disabled={
                                        savingEdit ||
                                        editingUser.username === currentUser?.username
                                    }
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label>
                                    Parola noua
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    value={editForm.password}
                                    onChange={handleEditChange}
                                    placeholder="Lasa gol pentru a pastra parola"
                                    autoComplete="new-password"
                                    minLength={6}
                                    disabled={savingEdit}
                                />

                            </div>

                        </div>

                    </div>


                    <div className="form-actions user-edit-actions">

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={handleCancelEdit}
                            disabled={savingEdit}
                        >
                            Anuleaza
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={savingEdit}
                        >

                            {savingEdit
                                ? "Se salveaza..."
                                : "Salveaza modificarile"
                            }

                        </button>

                    </div>

                </form>

            )}


            {/* =========================
                CREATE SECTION
            ========================= */}

            <section className="user-create-section">

                <div className="user-management-section-title">

                    <span className="section-eyebrow">
                        CREATE ACCOUNT
                    </span>

                    <h2>
                        Creeaza un utilizator
                    </h2>

                    <p>
                        Alege tipul contului pe care vrei sa il
                        adaugi in platforma.
                    </p>

                </div>


                {/* =========================
                    FORM SELECTOR
                ========================= */}

                <div className="user-management-tabs">

                    <button
                        type="button"
                        className={
                            activeForm === "student"
                                ? "user-management-tab active student-tab"
                                : "user-management-tab student-tab"
                        }
                        onClick={() =>
                            changeActiveForm("student")
                        }
                    >

                        <span className="user-management-tab-icon">
                            S
                        </span>

                        <span className="user-management-tab-content">

                            <strong>
                                Student
                            </strong>

                            <small>
                                Profil academic si cont
                            </small>

                        </span>

                    </button>


                    <button
                        type="button"
                        className={
                            activeForm === "teacher"
                                ? "user-management-tab active teacher-tab"
                                : "user-management-tab teacher-tab"
                        }
                        onClick={() =>
                            changeActiveForm("teacher")
                        }
                    >

                        <span className="user-management-tab-icon">
                            P
                        </span>

                        <span className="user-management-tab-content">

                            <strong>
                                Profesor
                            </strong>

                            <small>
                                Profil didactic si cont
                            </small>

                        </span>

                    </button>


                    <button
                        type="button"
                        className={
                            activeForm === "admin"
                                ? "user-management-tab active admin-tab"
                                : "user-management-tab admin-tab"
                        }
                        onClick={() =>
                            changeActiveForm("admin")
                        }
                    >

                        <span className="user-management-tab-icon">
                            A
                        </span>

                        <span className="user-management-tab-content">

                            <strong>
                                Administrator
                            </strong>

                            <small>
                                Acces complet platforma
                            </small>

                        </span>

                    </button>

                </div>


                {/* =========================
                    MESSAGES
                ========================= */}

                {message && (

                    <div className="user-management-message success">

                        <span className="message-icon">
                            ✓
                        </span>

                        <span>
                            {message}
                        </span>

                    </div>

                )}


                {error && (

                    <div className="user-management-message error">

                        <span className="message-icon">
                            !
                        </span>

                        <span>
                            {error}
                        </span>

                    </div>

                )}


                {/* =========================
                    STUDENT FORM
                ========================= */}

                {activeForm === "student" && (

                    <form
                        className="user-management-card user-account-form"
                        onSubmit={handleStudentSubmit}
                    >

                        <div className="user-management-card-header">

                            <div>

                                <span className="card-eyebrow">
                                    STUDENT ACCOUNT
                                </span>

                                <h2>
                                    Creeaza cont de student
                                </h2>

                                <p>
                                    Creeaza profilul academic si
                                    datele de autentificare ale studentului.
                                </p>

                            </div>

                        </div>


                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    01
                                </div>

                                <div>

                                    <h3>
                                        Date personale
                                    </h3>

                                    <p>
                                        Informatii de baza despre student.
                                    </p>

                                </div>

                            </div>


                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Prenume
                                    </label>

                                    <input
                                        type="text"
                                        name="firstName"
                                        value={studentForm.firstName}
                                        onChange={handleStudentChange}
                                        placeholder="Ex. Andrei"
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
                                        value={studentForm.lastName}
                                        onChange={handleStudentChange}
                                        placeholder="Ex. Popescu"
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
                                        value={studentForm.email}
                                        onChange={handleStudentChange}
                                        placeholder="student@example.com"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Numar matricol
                                    </label>

                                    <input
                                        type="text"
                                        name="studentNumber"
                                        value={studentForm.studentNumber}
                                        onChange={handleStudentChange}
                                        placeholder="Ex. 123456"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        An de studiu
                                    </label>

                                    <select
                                        name="yearOfStudy"
                                        value={studentForm.yearOfStudy}
                                        onChange={handleStudentChange}
                                        required
                                    >

                                        <option value="">
                                            Selecteaza anul
                                        </option>

                                        <option value="1">
                                            Anul 1
                                        </option>

                                        <option value="2">
                                            Anul 2
                                        </option>

                                        <option value="3">
                                            Anul 3
                                        </option>

                                        <option value="4">
                                            Anul 4
                                        </option>

                                    </select>

                                </div>

                            </div>

                        </div>


                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    02
                                </div>

                                <div>

                                    <h3>
                                        Date de autentificare
                                    </h3>

                                    <p>
                                        Datele folosite pentru conectarea in CampusHub.
                                    </p>

                                </div>

                            </div>


                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        value={studentForm.username}
                                        onChange={handleStudentChange}
                                        placeholder="Ex. andrei.popescu"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Parola
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={studentForm.password}
                                        onChange={handleStudentChange}
                                        placeholder="Parola contului"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Se creeaza..."
                                    : "Creeaza cont student"
                                }

                            </button>

                        </div>

                    </form>

                )}


                {/* =========================
                    TEACHER FORM
                ========================= */}

                {activeForm === "teacher" && (

                    <form
                        className="user-management-card user-account-form"
                        onSubmit={handleTeacherSubmit}
                    >

                        <div className="user-management-card-header">

                            <div>

                                <span className="card-eyebrow">
                                    TEACHER ACCOUNT
                                </span>

                                <h2>
                                    Creeaza cont de profesor
                                </h2>

                                <p>
                                    Creeaza profilul profesorului si
                                    contul sau de autentificare.
                                </p>

                            </div>

                        </div>


                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    01
                                </div>

                                <div>

                                    <h3>
                                        Date personale
                                    </h3>

                                    <p>
                                        Informatii despre profesor.
                                    </p>

                                </div>

                            </div>


                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Prenume
                                    </label>

                                    <input
                                        type="text"
                                        name="firstName"
                                        value={teacherForm.firstName}
                                        onChange={handleTeacherChange}
                                        placeholder="Ex. Andrei"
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
                                        value={teacherForm.lastName}
                                        onChange={handleTeacherChange}
                                        placeholder="Ex. Ionescu"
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
                                        value={teacherForm.email}
                                        onChange={handleTeacherChange}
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
                                        value={teacherForm.department}
                                        onChange={handleTeacherChange}
                                        placeholder="Ex. Informatica"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    02
                                </div>

                                <div>

                                    <h3>
                                        Date de autentificare
                                    </h3>

                                    <p>
                                        Datele folosite pentru conectarea in CampusHub.
                                    </p>

                                </div>

                            </div>


                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        value={teacherForm.username}
                                        onChange={handleTeacherChange}
                                        placeholder="Ex. andrei.ionescu"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Parola
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={teacherForm.password}
                                        onChange={handleTeacherChange}
                                        placeholder="Parola contului"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Se creeaza..."
                                    : "Creeaza cont profesor"
                                }

                            </button>

                        </div>

                    </form>

                )}


                {/* =========================
                    ADMIN FORM
                ========================= */}

                {activeForm === "admin" && (

                    <form
                        className="user-management-card user-account-form"
                        onSubmit={handleAdminSubmit}
                    >

                        <div className="user-management-card-header">

                            <div>

                                <span className="card-eyebrow">
                                    ADMIN ACCOUNT
                                </span>

                                <h2>
                                    Creeaza cont de administrator
                                </h2>

                                <p>
                                    Administratorul va avea acces complet
                                    la administrarea platformei CampusHub.
                                </p>

                            </div>

                        </div>


                        <div className="form-section">

                            <div className="form-section-heading">

                                <div className="form-section-number">
                                    01
                                </div>

                                <div>

                                    <h3>
                                        Date de autentificare
                                    </h3>

                                    <p>
                                        Configureaza accesul administratorului.
                                    </p>

                                </div>

                            </div>


                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        value={adminForm.username}
                                        onChange={handleAdminChange}
                                        placeholder="Ex. admin2"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Parola
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={adminForm.password}
                                        onChange={handleAdminChange}
                                        placeholder="Parola contului"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={loading}
                            >

                                {loading
                                    ? "Se creeaza..."
                                    : "Creeaza administrator"
                                }

                            </button>

                        </div>

                    </form>

                )}

            </section>

            {/* =========================
                DELETE CONFIRMATION
            ========================= */}

            {deleteTarget && (

                <div
                    className="confirm-modal-overlay"
                    onClick={handleCancelDelete}
                >

                    <div
                        className="confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <span className="card-eyebrow">
                            CONFIRMARE
                        </span>

                        <h2>
                            Stergi utilizatorul?
                        </h2>

                        <p>
                            Contul <strong>{deleteTarget.username}</strong> va
                            fi sters definitiv, impreuna cu profilul asociat.
                            Aceasta actiune nu poate fi anulata.
                        </p>

                        <div className="confirm-modal-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={handleCancelDelete}
                                disabled={deletingUserId !== null}
                            >
                                Anuleaza
                            </button>

                            <button
                                type="button"
                                className="user-delete-button confirm-delete-button"
                                onClick={handleConfirmDelete}
                                disabled={deletingUserId !== null}
                            >

                                {deletingUserId !== null
                                    ? "Se sterge..."
                                    : "Da, sterge"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </main>
    );
}


export default UserManagement;