import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getStudents,
    getCourses,
    getTeachers,
    getClassrooms,
    getStudentCourses
} from "../services/api";


function Dashboard({ user }) {

    const [studentCount, setStudentCount] = useState(0);
    const [courseCount, setCourseCount] = useState(0);
    const [teacherCount, setTeacherCount] = useState(0);
    const [classroomCount, setClassroomCount] = useState(0);

    const [myCourses, setMyCourses] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    const loadDashboard = useCallback(async () => {

        try {

            setError("");

            if (user?.role === "ADMIN") {

                const [
                    students,
                    courses,
                    teachers,
                    classrooms
                ] = await Promise.all([
                    getStudents(),
                    getCourses(),
                    getTeachers(),
                    getClassrooms()
                ]);

                setStudentCount(students.length);
                setCourseCount(courses.length);
                setTeacherCount(teachers.length);
                setClassroomCount(classrooms.length);
                setMyCourses([]);

            } else if (user?.role === "STUDENT") {

                if (!user.studentId) {

                    setMyCourses([]);

                } else {

                    const courses =
                        await getStudentCourses(user.studentId);

                    setMyCourses(courses);
                }

            } else if (user?.role === "TEACHER") {

                const courses = await getCourses();

                const teacherCourses =
                    courses.filter(
                        course =>
                            Number(course.teacherId) ===
                            Number(user.teacherId)
                    );

                setMyCourses(teacherCourses);
            }

        } catch (error) {

            console.error(
                "Eroare la dashboard:",
                error
            );

            setError(
                error.message ||
                "Nu am putut incarca dashboard-ul."
            );

        } finally {

            setLoading(false);
        }

    }, [user]);


    useEffect(() => {

        void loadDashboard();

    }, [loadDashboard]);


    const displayName =
        [user?.firstName, user?.lastName]
            .filter(Boolean)
            .join(" ") || user?.username || "";

    const hasRealName =
        Boolean(user?.firstName || user?.lastName);

    const initials = (
        hasRealName
            ? [user?.firstName, user?.lastName]
                .filter(Boolean)
                .map(part => part.charAt(0))
                .join("")
            : (user?.username || "?").substring(0, 2)
    ).toUpperCase();


    const getRoleLabel = () => {

        if (user?.role === "ADMIN") {
            return "Administrator";
        }

        if (user?.role === "STUDENT") {
            return "Student";
        }

        if (user?.role === "TEACHER") {
            return "Profesor";
        }

        return user?.role || "";
    };


    const getGreeting = () => {

        const hour = new Date().getHours();

        if (hour < 12) {
            return "Buna dimineata";
        }

        if (hour < 18) {
            return "Buna ziua";
        }

        return "Buna seara";
    };


    if (loading) {

        return (
            <main className="page-content">

                <div className="dashboard-loading">

                    <div className="loading-spinner"></div>

                    <div>

                        <strong>
                            Se incarca dashboard-ul
                        </strong>

                        <span>
                            Pregatim informatiile pentru tine...
                        </span>

                    </div>

                </div>

            </main>
        );
    }


    return (
        <main className="page-content dashboard-page">

            {/* =========================
                HERO
            ========================= */}

            <section className="dashboard-hero">

                <div className="dashboard-hero-content">

                    <span className="dashboard-eyebrow">
                        CAMPUSHUB PLATFORM
                    </span>

                    <h1>
                        {getGreeting()},{" "}
                        <span>
                            {displayName}
                        </span>
                    </h1>

                    <p>
                        Iata o privire rapida asupra
                        activitatii tale din CampusHub.
                    </p>

                </div>


                <div className="dashboard-user-badge">

                    <div className="dashboard-user-avatar">
                        {initials}
                    </div>

                    <div>

                        <strong>
                            {displayName}
                        </strong>

                        <span>
                            {getRoleLabel()}
                        </span>

                    </div>

                </div>

            </section>


            {user?.role === "ADMIN" && !hasRealName && (

                <div className="dashboard-name-hint">
                    Contul tau de administrator nu are inca un nume.{" "}
                    <Link to="/profile">
                        Seteaza-ti numele in Profil
                    </Link>
                </div>

            )}


            {/* =========================
                ERROR
            ========================= */}

            {error && (

                <div className="error-message">
                    {error}
                </div>

            )}


            {/* =========================
                ADMIN DASHBOARD
            ========================= */}

            {user?.role === "ADMIN" && (

                <>

                    <section className="dashboard-section">

                        <div className="dashboard-section-header">

                            <div>

                                <span className="section-eyebrow">
                                    PREZENTARE GENERALA
                                </span>

                                <h2>
                                    Campusul tau dintr-o privire
                                </h2>

                            </div>

                        </div>


                        <div className="dashboard-stats-grid">

                            <Link
                                to="/students"
                                className="dashboard-stat-card"
                            >

                                <div className="stat-icon">
                                    ST
                                </div>

                                <div className="stat-content">

                                    <span>
                                        Studenti
                                    </span>

                                    <strong>
                                        {studentCount}
                                    </strong>

                                    <small>
                                        Vezi toti studentii
                                    </small>

                                </div>

                                <span className="stat-arrow">
                                    →
                                </span>

                            </Link>


                            <Link
                                to="/courses"
                                className="dashboard-stat-card"
                            >

                                <div className="stat-icon">
                                    CU
                                </div>

                                <div className="stat-content">

                                    <span>
                                        Cursuri
                                    </span>

                                    <strong>
                                        {courseCount}
                                    </strong>

                                    <small>
                                        Vezi toate cursurile
                                    </small>

                                </div>

                                <span className="stat-arrow">
                                    →
                                </span>

                            </Link>


                            <Link
                                to="/teachers"
                                className="dashboard-stat-card"
                            >

                                <div className="stat-icon">
                                    PR
                                </div>

                                <div className="stat-content">

                                    <span>
                                        Profesori
                                    </span>

                                    <strong>
                                        {teacherCount}
                                    </strong>

                                    <small>
                                        Administreaza profesorii
                                    </small>

                                </div>

                                <span className="stat-arrow">
                                    →
                                </span>

                            </Link>


                            <Link
                                to="/classrooms"
                                className="dashboard-stat-card"
                            >

                                <div className="stat-icon">
                                    SA
                                </div>

                                <div className="stat-content">

                                    <span>
                                        Sali
                                    </span>

                                    <strong>
                                        {classroomCount}
                                    </strong>

                                    <small>
                                        Vezi salile disponibile
                                    </small>

                                </div>

                                <span className="stat-arrow">
                                    →
                                </span>

                            </Link>

                        </div>

                    </section>


                    {/* QUICK ACTIONS */}

                    <section className="dashboard-section">

                        <div className="dashboard-section-header">

                            <div>

                                <span className="section-eyebrow">
                                    ADMINISTRARE
                                </span>

                                <h2>
                                    Actiuni rapide
                                </h2>

                            </div>

                        </div>


                        <div className="quick-actions-grid">

                            <Link
                                to="/students"
                                className="quick-action-card"
                            >

                                <div className="quick-action-icon">
                                    +
                                </div>

                                <div>

                                    <strong>
                                        Studenti
                                    </strong>

                                    <span>
                                        Gestioneaza studentii
                                        platformei.
                                    </span>

                                </div>

                            </Link>


                            <Link
                                to="/courses"
                                className="quick-action-card"
                            >

                                <div className="quick-action-icon">
                                    +
                                </div>

                                <div>

                                    <strong>
                                        Cursuri
                                    </strong>

                                    <span>
                                        Creeaza si administreaza
                                        cursurile.
                                    </span>

                                </div>

                            </Link>


                            <Link
                                to="/teachers"
                                className="quick-action-card"
                            >

                                <div className="quick-action-icon">
                                    +
                                </div>

                                <div>

                                    <strong>
                                        Profesori
                                    </strong>

                                    <span>
                                        Gestioneaza profesorii
                                        si cursurile lor.
                                    </span>

                                </div>

                            </Link>

                        </div>

                    </section>

                </>
            )}


            {/* =========================
                STUDENT DASHBOARD
            ========================= */}

            {user?.role === "STUDENT" && (

                <section className="dashboard-section">

                    <div className="dashboard-section-header">

                        <div>

                            <span className="section-eyebrow">
                                ACTIVITATEA MEA
                            </span>

                            <h2>
                                Cursurile mele
                            </h2>

                            <p>
                                Esti inscris la{" "}
                                <strong>
                                    {myCourses.length}
                                </strong>{" "}
                                {myCourses.length === 1
                                    ? "curs"
                                    : "cursuri"}.
                            </p>

                        </div>

                    </div>


                    {myCourses.length === 0 ? (

                        <div className="dashboard-empty">

                            <div className="dashboard-empty-icon">
                                CU
                            </div>

                            <h3>
                                Inca nu ai niciun curs
                            </h3>

                            <p>
                                Cursurile la care esti inscris
                                vor aparea aici.
                            </p>

                        </div>

                    ) : (

                        <div className="dashboard-course-grid">

                            {myCourses.map((course) => (

                                <article
                                    className="dashboard-course-card"
                                    key={course.id}
                                >

                                    <div className="course-card-top">

                                        <span className="course-code">
                                            {course.code}
                                        </span>

                                        <span className="course-credits">
                                            {course.credits} credite
                                        </span>

                                    </div>

                                    <h3>
                                        {course.name}
                                    </h3>

                                    <div className="course-details">

                                        <div>

                                            <span>
                                                Profesor
                                            </span>

                                            <strong>
                                                {course.teacherName ||
                                                    "Neatribuit"}
                                            </strong>

                                        </div>


                                        <div>

                                            <span>
                                                Sala
                                            </span>

                                            <strong>
                                                {course.classroomName ||
                                                    "Neatribuita"}
                                            </strong>

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>
            )}


            {/* =========================
                TEACHER DASHBOARD
            ========================= */}

            {user?.role === "TEACHER" && (

                <section className="dashboard-section">

                    <div className="dashboard-section-header">

                        <div>

                            <span className="section-eyebrow">
                                ACTIVITATEA MEA
                            </span>

                            <h2>
                                Cursurile pe care le predai
                            </h2>

                            <p>
                                Ai{" "}
                                <strong>
                                    {myCourses.length}
                                </strong>{" "}
                                {myCourses.length === 1
                                    ? "curs atribuit"
                                    : "cursuri atribuite"}.
                            </p>

                        </div>

                    </div>


                    {myCourses.length === 0 ? (

                        <div className="dashboard-empty">

                            <div className="dashboard-empty-icon">
                                CU
                            </div>

                            <h3>
                                Nu ai niciun curs atribuit
                            </h3>

                            <p>
                                Cursurile pe care le predai
                                vor aparea aici.
                            </p>

                        </div>

                    ) : (

                        <div className="dashboard-course-grid">

                            {myCourses.map((course) => (

                                <article
                                    className="dashboard-course-card"
                                    key={course.id}
                                >

                                    <div className="course-card-top">

                                        <span className="course-code">
                                            {course.code}
                                        </span>

                                        <span className="course-credits">
                                            {course.credits} credite
                                        </span>

                                    </div>

                                    <h3>
                                        {course.name}
                                    </h3>

                                    <div className="course-details">

                                        <div>

                                            <span>
                                                Sala
                                            </span>

                                            <strong>
                                                {course.classroomName ||
                                                    "Neatribuita"}
                                            </strong>

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>
            )}

        </main>
    );
}


export default Dashboard;