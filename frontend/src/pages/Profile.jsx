import { useEffect, useState } from "react";

import {
    changePassword,
    getStudentById,
    getTeacherById,
    updateAdminProfile
} from "../services/api";


function Profile({ user, onProfileUpdated }) {

    const [profileData, setProfileData] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [showNameForm, setShowNameForm] = useState(false);
    const [firstNameInput, setFirstNameInput] = useState("");
    const [lastNameInput, setLastNameInput] = useState("");
    const [nameLoading, setNameLoading] = useState(false);
    const [nameMessage, setNameMessage] = useState("");
    const [nameError, setNameError] = useState("");


    const getInitials = () => {

        if (user?.role === "ADMIN" && (user?.firstName || user?.lastName)) {

            return [user.firstName, user.lastName]
                .filter(Boolean)
                .map((part) => part.charAt(0))
                .join("")
                .toUpperCase();
        }

        if (!user?.username) {
            return "?";
        }

        return user.username
            .slice(0, 2)
            .toUpperCase();
    };


    const getRoleLabel = () => {

        switch (user?.role) {

            case "ADMIN":
                return "Administrator";

            case "STUDENT":
                return "Student";

            case "TEACHER":
                return "Profesor";

            default:
                return "Utilizator";
        }
    };


    const getRoleDescription = () => {

        switch (user?.role) {

            case "ADMIN":
                return "Ai acces la administrarea completa a platformei CampusHub.";

            case "STUDENT":
                return "Ai acces la cursurile si informatiile academice asociate contului tau.";

            case "TEACHER":
                return "Ai acces la cursurile si activitatile academice asociate contului tau.";

            default:
                return "Cont CampusHub.";
        }
    };


    useEffect(() => {

        const loadProfile = async () => {

            setLoading(true);
            setError("");

            try {

                if (
                    user?.role === "STUDENT" &&
                    user?.studentId
                ) {

                    const student =
                        await getStudentById(user.studentId);

                    setProfileData(student);

                } else if (
                    user?.role === "TEACHER" &&
                    user?.teacherId
                ) {

                    const teacher =
                        await getTeacherById(user.teacherId);

                    setProfileData(teacher);

                } else {

                    setProfileData(null);
                }

            } catch (err) {

                setError(
                    err?.message ||
                    "Nu am putut incarca informatiile profilului."
                );

            } finally {

                setLoading(false);
            }
        };


        void loadProfile();

    }, [
        user?.role,
        user?.studentId,
        user?.teacherId
    ]);


    const getFullName = () => {

        if (
            !profileData?.firstName &&
            !profileData?.lastName
        ) {

            if (user?.role === "ADMIN" && (user?.firstName || user?.lastName)) {

                return [user.firstName, user.lastName]
                    .filter(Boolean)
                    .join(" ");
            }

            return user?.username || "-";
        }

        return [
            profileData.firstName,
            profileData.lastName
        ]
            .filter(Boolean)
            .join(" ");
    };


    const getEmail = () => {

        return profileData?.email || "-";
    };


    const getEntityId = () => {

        if (user?.role === "STUDENT") {
            return user?.studentId || "-";
        }

        if (user?.role === "TEACHER") {
            return user?.teacherId || "-";
        }

        return "-";
    };


    const handleChangePassword = async (event) => {

        event.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (!currentPassword) {

            setPasswordError(
                "Introdu parola curenta."
            );

            return;
        }

        if (newPassword.length < 6) {

            setPasswordError(
                "Parola noua trebuie sa aiba cel putin 6 caractere."
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            setPasswordError(
                "Parolele noi nu coincid."
            );

            return;
        }

        setPasswordLoading(true);

        try {

            const data =
                await changePassword(
                    currentPassword,
                    newPassword
                );

            setPasswordMessage(
                data.message ||
                "Parola a fost schimbata cu succes."
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setShowPasswordForm(false);

        } catch (err) {

            setPasswordError(
                err?.message ||
                "Nu am putut schimba parola."
            );

        } finally {

            setPasswordLoading(false);
        }
    };


    const handleOpenPasswordForm = () => {

        setPasswordMessage("");
        setPasswordError("");

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        setShowPasswordForm(true);
    };


    const handleClosePasswordForm = () => {

        if (passwordLoading) {
            return;
        }

        setShowPasswordForm(false);

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        setPasswordError("");
    };


    const handleOpenNameForm = () => {

        setNameMessage("");
        setNameError("");

        setFirstNameInput(user?.firstName || "");
        setLastNameInput(user?.lastName || "");

        setShowNameForm(true);
    };


    const handleCloseNameForm = () => {

        if (nameLoading) {
            return;
        }

        setShowNameForm(false);
        setNameError("");
    };


    const handleSaveName = async (event) => {

        event.preventDefault();

        setNameMessage("");
        setNameError("");

        if (!firstNameInput.trim() || !lastNameInput.trim()) {

            setNameError(
                "Completeaza prenumele si numele."
            );

            return;
        }

        setNameLoading(true);

        try {

            const data = await updateAdminProfile(
                firstNameInput.trim(),
                lastNameInput.trim()
            );

            setNameMessage(
                data.message ||
                "Numele a fost salvat cu succes."
            );

            setShowNameForm(false);

            if (onProfileUpdated) {
                await onProfileUpdated();
            }

        } catch (err) {

            setNameError(
                err?.message ||
                "Nu am putut salva numele."
            );

        } finally {

            setNameLoading(false);
        }
    };


    return (
        <main className="page-content profile-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        CONTUL MEU
                    </span>

                    <h1>
                        Profil
                    </h1>

                    <p>
                        Vizualizeaza informatiile asociate contului tau CampusHub.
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
                PROFILE HERO
            ========================= */}

            <section className="profile-hero">

                <div className="profile-identity">

                    <div className="profile-avatar">
                        {getInitials()}
                    </div>


                    <div className="profile-identity-info">

                        <span className="profile-welcome">
                            Bine ai venit inapoi
                        </span>

                        <h2>
                            {getFullName()}
                        </h2>

                        <div className="profile-role-badge">
                            {getRoleLabel()}
                        </div>

                    </div>

                </div>


                <div className="profile-status">

                    <span className="status-dot"></span>

                    Cont activ

                </div>

            </section>


            {/* =========================
                LOADING
            ========================= */}

            {loading ? (

                <div className="profile-loading">

                    <div className="loading-spinner"></div>

                    <div>

                        <strong>
                            Se incarca profilul...
                        </strong>

                        <span>
                            Preluam informatiile contului.
                        </span>

                    </div>

                </div>

            ) : (

                <>

                    {/* =========================
                        PROFILE GRID
                    ========================= */}

                    <div className="profile-grid">


                        {/* =========================
                            ACCOUNT INFORMATION
                        ========================= */}

                        <section className="profile-card">

                            <div className="profile-card-header">

                                <div>

                                    <span className="section-eyebrow">
                                        INFORMATII CONT
                                    </span>

                                    <h2>
                                        Detalii utilizator
                                    </h2>

                                </div>

                            </div>


                            <div className="profile-details">


                                <div className="profile-detail-row">

                                    <span>
                                        Username
                                    </span>

                                    <strong>
                                        {user?.username || "-"}
                                    </strong>

                                </div>


                                <div className="profile-detail-row">

                                    <span>
                                        Nume complet
                                    </span>

                                    <strong>
                                        {getFullName()}
                                    </strong>

                                </div>


                                <div className="profile-detail-row">

                                    <span>
                                        Email
                                    </span>

                                    <strong>
                                        {getEmail()}
                                    </strong>

                                </div>


                                <div className="profile-detail-row">

                                    <span>
                                        Rol
                                    </span>

                                    <strong>
                                        {getRoleLabel()}
                                    </strong>

                                </div>


                                <div className="profile-detail-row">

                                    <span>
                                        Status
                                    </span>

                                    <strong className="profile-active-status">

                                        <span className="status-dot"></span>

                                        Activ

                                    </strong>

                                </div>


                                {user?.role !== "ADMIN" && (

                                    <div className="profile-detail-row">

                                        <span>
                                            ID profil
                                        </span>

                                        <strong>
                                            #{getEntityId()}
                                        </strong>

                                    </div>

                                )}

                            </div>

                        </section>


                        {/* =========================
                            ROLE / ACADEMIC
                        ========================= */}

                        <section className="profile-card profile-role-card">

                            <span className="section-eyebrow">

                                {user?.role === "ADMIN"
                                    ? "ADMINISTRARE"
                                    : "INFORMATII ACADEMICE"
                                }

                            </span>


                            <h2>
                                {getRoleLabel()}
                            </h2>


                            <p>
                                {getRoleDescription()}
                            </p>


                            {/* STUDENT */}

                            {user?.role === "STUDENT" && (

                                <>

                                    <div className="profile-role-info">

                                        <div className="profile-role-icon">
                                            S
                                        </div>

                                        <div>

                                            <strong>
                                                Numar matricol
                                            </strong>

                                            <span>
                                                {profileData?.studentNumber || "-"}
                                            </span>

                                        </div>

                                    </div>


                                    <div className="profile-role-info">

                                        <div className="profile-role-icon">
                                            Y
                                        </div>

                                        <div>

                                            <strong>
                                                An de studiu
                                            </strong>

                                            <span>
                                                {profileData?.yearOfStudy ?? "-"}
                                            </span>

                                        </div>

                                    </div>

                                </>

                            )}


                            {/* TEACHER */}

                            {user?.role === "TEACHER" && (

                                <>

                                    <div className="profile-role-info">

                                        <div className="profile-role-icon">
                                            P
                                        </div>

                                        <div>

                                            <strong>
                                                Departament
                                            </strong>

                                            <span>
                                                {profileData?.department || "-"}
                                            </span>

                                        </div>

                                    </div>


                                    <div className="profile-role-info">

                                        <div className="profile-role-icon">
                                            ID
                                        </div>

                                        <div>

                                            <strong>
                                                ID profesor
                                            </strong>

                                            <span>
                                                #{user?.teacherId || "-"}
                                            </span>

                                        </div>

                                    </div>

                                </>

                            )}


                            {/* ADMIN */}

                            {user?.role === "ADMIN" && (

                                <div className="profile-role-info">

                                    <div className="profile-role-icon">
                                        A
                                    </div>

                                    <div>

                                        <strong>
                                            Nivel de acces
                                        </strong>

                                        <span>
                                            Administrare completa
                                        </span>

                                    </div>

                                </div>

                            )}

                        </section>

                    </div>


                    {/* =========================
                        ADMIN NAME
                    ========================= */}

                    {user?.role === "ADMIN" && (

                        <section className="profile-card profile-security-card">

                            <div className="profile-card-header">

                                <div>

                                    <span className="section-eyebrow">
                                        IDENTITATE
                                    </span>

                                    <h2>
                                        Numele contului
                                    </h2>

                                </div>

                            </div>


                            {nameMessage && (

                                <div className="user-management-message success">

                                    <span className="message-icon">
                                        ✓
                                    </span>

                                    {nameMessage}

                                </div>

                            )}


                            {nameError && (

                                <div className="user-management-message error">

                                    <span className="message-icon">
                                        !
                                    </span>

                                    {nameError}

                                </div>

                            )}


                            {!showNameForm && (

                                <div className="security-content">

                                    <div>

                                        <strong>
                                            {user?.firstName || user?.lastName
                                                ? getFullName()
                                                : "Niciun nume setat"
                                            }
                                        </strong>

                                        <span>
                                            Numele este afisat in profilul si in lista de conturi.
                                        </span>

                                    </div>


                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={handleOpenNameForm}
                                    >
                                        {user?.firstName || user?.lastName
                                            ? "Schimba numele"
                                            : "Adauga nume"
                                        }
                                    </button>

                                </div>

                            )}


                            {showNameForm && (

                                <form
                                    className="password-change-form"
                                    onSubmit={handleSaveName}
                                >

                                    <div className="form-group">

                                        <label>
                                            Prenume
                                        </label>

                                        <input
                                            type="text"
                                            value={firstNameInput}
                                            onChange={(event) =>
                                                setFirstNameInput(
                                                    event.target.value
                                                )
                                            }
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
                                            value={lastNameInput}
                                            onChange={(event) =>
                                                setLastNameInput(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Ex. Popescu"
                                            required
                                        />

                                    </div>


                                    <div className="password-form-actions">

                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={handleCloseNameForm}
                                            disabled={nameLoading}
                                        >
                                            Anuleaza
                                        </button>


                                        <button
                                            type="submit"
                                            className="primary-button"
                                            disabled={nameLoading}
                                        >

                                            {nameLoading
                                                ? "Se salveaza..."
                                                : "Salveaza numele"
                                            }

                                        </button>

                                    </div>

                                </form>

                            )}

                        </section>

                    )}


                    {/* =========================
                        SECURITY
                    ========================= */}

                    <section className="profile-card profile-security-card">

                        <div className="profile-card-header">

                            <div>

                                <span className="section-eyebrow">
                                    SECURITATE
                                </span>

                                <h2>
                                    Securitatea contului
                                </h2>

                            </div>

                        </div>


                        {/* SUCCESS MESSAGE */}

                        {passwordMessage && (

                            <div className="user-management-message success">

                                <span className="message-icon">
                                    ✓
                                </span>

                                {passwordMessage}

                            </div>

                        )}


                        {/* ERROR MESSAGE */}

                        {passwordError && (

                            <div className="user-management-message error">

                                <span className="message-icon">
                                    !
                                </span>

                                {passwordError}

                            </div>

                        )}


                        {/* PASSWORD SUMMARY */}

                        {!showPasswordForm && (

                            <div className="security-content">

                                <div>

                                    <strong>
                                        Parola contului
                                    </strong>

                                    <span>
                                        Parola este protejata si stocata securizat.
                                    </span>

                                </div>


                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={handleOpenPasswordForm}
                                >
                                    Schimba parola
                                </button>

                            </div>

                        )}


                        {/* PASSWORD FORM */}

                        {showPasswordForm && (

                            <form
                                className="password-change-form"
                                onSubmit={handleChangePassword}
                            >

                                <div className="form-group">

                                    <label>
                                        Parola curenta
                                    </label>

                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(event) =>
                                            setCurrentPassword(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Introdu parola curenta"
                                        autoComplete="current-password"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Parola noua
                                    </label>

                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(event) =>
                                            setNewPassword(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Introdu parola noua"
                                        autoComplete="new-password"
                                        minLength={6}
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Confirma parola noua
                                    </label>

                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(event) =>
                                            setConfirmPassword(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Repeta parola noua"
                                        autoComplete="new-password"
                                        minLength={6}
                                        required
                                    />

                                </div>


                                <div className="password-form-actions">

                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={handleClosePasswordForm}
                                        disabled={passwordLoading}
                                    >
                                        Anuleaza
                                    </button>


                                    <button
                                        type="submit"
                                        className="primary-button"
                                        disabled={passwordLoading}
                                    >

                                        {passwordLoading
                                            ? "Se salveaza..."
                                            : "Actualizeaza parola"
                                        }

                                    </button>

                                </div>

                            </form>

                        )}

                    </section>

                </>

            )}

        </main>
    );
}


export default Profile;
