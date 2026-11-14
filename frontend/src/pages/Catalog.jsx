import { useEffect, useMemo, useState } from "react";

import {
    addGrade,
    deleteGrade,
    getCourseCatalog,
    getCourses,
    getStudentCatalog,
    getStudents,
    updateGrade
} from "../services/api";


// =========================
// CONSTANTE SI HELPERI
// =========================

const TYPE_LABELS = {
    LAB: "Laborator",
    SESSION: "Sesiune",
    RETAKE: "Restanta"
};

const STATUS_LABELS = {
    PROMOVAT: "Promovat",
    RESTANT: "Restant",
    IN_CURS: "In curs"
};

const STATUS_TABS = [
    { value: "ALL", label: "Toate" },
    { value: "PROMOVAT", label: "Promovate" },
    { value: "RESTANT", label: "Restante" },
    { value: "IN_CURS", label: "In curs" }
];

const TYPE_TABS = [
    { value: "ALL", label: "Toate notele" },
    { value: "LAB", label: "Laborator" },
    { value: "SESSION", label: "Sesiune" },
    { value: "RETAKE", label: "Restanta" }
];


function formatGrade(value) {

    if (value === null || value === undefined) {
        return "-";
    }

    return Number(value).toLocaleString(
        "ro-RO",
        { maximumFractionDigits: 2 }
    );
}


function formatDate(isoDate) {

    if (!isoDate) {
        return "";
    }

    return new Date(`${isoDate}T00:00:00`)
        .toLocaleDateString("ro-RO");
}


function todayIso() {

    const now = new Date();

    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${now.getFullYear()}-${month}-${day}`;
}


function academicYear() {

    const now = new Date();

    const start = now.getMonth() >= 8
        ? now.getFullYear()
        : now.getFullYear() - 1;

    return `${start} / ${start + 1}`;
}


function gradeTone(value) {

    if (value === null || value === undefined) {
        return "pending";
    }

    return value >= 5 ? "passed" : "failed";
}


function statusTone(status) {

    if (status === "PROMOVAT") {
        return "passed";
    }

    if (status === "RESTANT") {
        return "failed";
    }

    return "pending";
}


function rowKey(row) {

    return `${row.studentId}-${row.courseId}`;
}


function initialsOf(name) {

    return (name || "?")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase();
}


function average(values) {

    if (values.length === 0) {
        return null;
    }

    return values.reduce((sum, v) => sum + Number(v), 0)
        / values.length;
}


// =========================
// NOTA (CHIP)
// =========================

function GradeChip({ entry }) {

    const tooltip = [
        TYPE_LABELS[entry.type],
        formatDate(entry.gradedAt),
        entry.description
    ].filter(Boolean).join(" · ");

    return (
        <span
            className={`cg-chip ${gradeTone(entry.value)}`}
            title={tooltip}
        >
            {formatGrade(entry.value)}
        </span>
    );
}


// =========================
// DIALOG ADAUGARE / EDITARE
// =========================

function GradeDialog({ dialog, onSave, onClose }) {

    const isEdit = dialog.mode === "edit";

    const type = isEdit ? dialog.entry.type : dialog.type;

    const [value, setValue] = useState(
        isEdit ? String(dialog.entry.value) : ""
    );

    const [description, setDescription] = useState(
        isEdit ? dialog.entry.description || "" : ""
    );

    const [date, setDate] = useState(
        isEdit ? dialog.entry.gradedAt : todayIso()
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    const handleSubmit = async (event) => {

        event.preventDefault();

        const numeric = Number(String(value).replace(",", "."));

        if (!Number.isFinite(numeric)
            || numeric < 1
            || numeric > 10) {

            setError("Nota trebuie sa fie intre 1 si 10.");
            return;
        }

        setSaving(true);
        setError("");

        try {

            await onSave({
                value: numeric,
                description: description.trim(),
                gradedAt: date || null
            });

        } catch (err) {

            setError(err?.message || "Nu am putut salva nota.");
            setSaving(false);
        }
    };


    return (
        <div
            className="cg-modal-backdrop"
            onMouseDown={onClose}
        >
            <form
                className="cg-modal"
                onMouseDown={(event) => event.stopPropagation()}
                onSubmit={handleSubmit}
            >

                <h3>
                    {isEdit ? "Modifica nota" : "Adauga nota"}
                    {" - "}
                    {TYPE_LABELS[type]}
                </h3>

                <p className="cg-modal-context">
                    {dialog.row.studentName}
                    {" · "}
                    {dialog.row.courseName}
                </p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <label>
                    Nota (1 - 10)
                    <input
                        type="number"
                        min="1"
                        max="10"
                        step="0.01"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        autoFocus
                        required
                    />
                </label>

                <label>
                    Descriere (optional)
                    <input
                        type="text"
                        maxLength={100}
                        value={description}
                        placeholder={
                            type === "LAB"
                                ? "ex: Laborator 3"
                                : "ex: Examen scris"
                        }
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </label>

                <label>
                    Data
                    <input
                        type="date"
                        max={todayIso()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </label>

                <div className="cg-modal-actions">

                    <button
                        type="button"
                        className="cg-btn"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Anuleaza
                    </button>

                    <button
                        type="submit"
                        className="cg-btn primary"
                        disabled={saving}
                    >
                        {saving ? "Se salveaza..." : "Salveaza"}
                    </button>

                </div>

            </form>
        </div>
    );
}


// =========================
// DETALII (RAND EXTINS)
// =========================

function DetailPanel({ row, canEdit, onAdd, onEdit, onDelete }) {

    const entries = [
        ...row.labs,
        ...(row.session ? [row.session] : []),
        ...row.retakes
    ].sort((a, b) =>
        (a.gradedAt || "").localeCompare(b.gradedAt || "")
        || a.id - b.id
    );


    return (
        <div className="cg-detail">

            <div className="cg-detail-summary">

                <div>
                    <span>Media laborator</span>
                    <strong>{formatGrade(row.labAverage)}</strong>
                </div>

                <div>
                    <span>Nota finala</span>
                    <strong>{formatGrade(row.finalGrade)}</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong>{STATUS_LABELS[row.status]}</strong>
                </div>

                {row.teacherName && (
                    <div>
                        <span>Profesor</span>
                        <strong>{row.teacherName}</strong>
                    </div>
                )}

            </div>


            {entries.length === 0 ? (

                <p className="cg-detail-empty">
                    Nu exista note inregistrate la aceasta materie.
                </p>

            ) : (

                <ul className="cg-entry-list">

                    {entries.map(entry => (

                        <li key={entry.id}>

                            <span className="cg-entry-type">
                                {TYPE_LABELS[entry.type]}
                            </span>

                            <span className="cg-entry-desc">
                                {entry.description || "-"}
                            </span>

                            <span className="cg-entry-date">
                                {formatDate(entry.gradedAt)}
                            </span>

                            <GradeChip entry={entry} />

                            {canEdit && (
                                <span className="cg-entry-actions">

                                    <button
                                        type="button"
                                        className="cg-link"
                                        onClick={() => onEdit(row, entry)}
                                    >
                                        Modifica
                                    </button>

                                    <button
                                        type="button"
                                        className="cg-link danger"
                                        onClick={() => onDelete(entry)}
                                    >
                                        Sterge
                                    </button>

                                </span>
                            )}

                        </li>

                    ))}

                </ul>

            )}


            {canEdit && (

                <div className="cg-detail-actions">

                    <button
                        type="button"
                        className="cg-btn"
                        onClick={() => onAdd(row, "LAB")}
                    >
                        + Nota laborator
                    </button>

                    {!row.session && (
                        <button
                            type="button"
                            className="cg-btn"
                            onClick={() => onAdd(row, "SESSION")}
                        >
                            + Nota sesiune
                        </button>
                    )}

                    {row.status === "RESTANT" && (
                        <button
                            type="button"
                            className="cg-btn"
                            onClick={() => onAdd(row, "RETAKE")}
                        >
                            + Nota restanta
                        </button>
                    )}

                </div>

            )}

        </div>
    );
}


// =========================
// TABEL REZULTATE
// =========================

function ResultsTable({
    rows,
    variant,
    typeFilter,
    canEdit,
    expandedKey,
    onToggle,
    onAdd,
    onEdit,
    onDelete
}) {

    const showLab = typeFilter === "ALL" || typeFilter === "LAB";
    const showSession = typeFilter === "ALL" || typeFilter === "SESSION";
    const showRetake = typeFilter === "ALL" || typeFilter === "RETAKE";

    const isStudentVariant = variant === "student";

    const columnCount =
        3
        + (isStudentVariant ? 1 : 0)
        + (showLab ? 1 : 0)
        + (showSession ? 1 : 0)
        + (showRetake ? 1 : 0)
        + 1;


    return (
        <div className="catalog-table-wrapper">

            <table className="catalog-table cg-table">

                <thead>
                <tr>
                    <th>#</th>
                    <th>
                        {isStudentVariant ? "Disciplina" : "Student"}
                    </th>
                    {isStudentVariant && <th>Credite</th>}
                    {showLab && <th>Laborator</th>}
                    {showSession && <th>Sesiune</th>}
                    {showRetake && <th>Restanta</th>}
                    <th>Final</th>
                    <th>Status</th>
                </tr>
                </thead>

                <tbody>

                {rows.map((row, index) => {

                    const key = rowKey(row);
                    const expanded = expandedKey === key;

                    return [

                        <tr
                            key={key}
                            className={`cg-row ${expanded ? "open" : ""}`}
                            onClick={() => onToggle(key)}
                        >

                            <td>
                                {String(index + 1).padStart(2, "0")}
                            </td>

                            <td>
                                <div className="catalog-course-name">

                                    <strong>
                                        {isStudentVariant
                                            ? row.courseName
                                            : row.studentName}
                                    </strong>

                                    <span>
                                        {isStudentVariant
                                            ? row.courseCode
                                            : `Nr. matricol ${row.studentNumber}`}
                                    </span>

                                </div>
                            </td>

                            {isStudentVariant && (
                                <td>
                                    <span className="catalog-credits">
                                        {row.credits}
                                    </span>
                                </td>
                            )}

                            {showLab && (
                                <td>
                                    <div className="cg-chips">

                                        {row.labs.length === 0 && (
                                            <span className="cg-none">-</span>
                                        )}

                                        {row.labs.map(entry => (
                                            <GradeChip
                                                key={entry.id}
                                                entry={entry}
                                            />
                                        ))}

                                        {row.labAverage !== null && (
                                            <small className="cg-avg">
                                                medie {formatGrade(row.labAverage)}
                                            </small>
                                        )}

                                    </div>
                                </td>
                            )}

                            {showSession && (
                                <td>
                                    {row.session
                                        ? <GradeChip entry={row.session} />
                                        : <span className="cg-none">-</span>}
                                </td>
                            )}

                            {showRetake && (
                                <td>
                                    <div className="cg-chips">

                                        {row.retakes.length === 0 && (
                                            <span className="cg-none">-</span>
                                        )}

                                        {row.retakes.map(entry => (
                                            <GradeChip
                                                key={entry.id}
                                                entry={entry}
                                            />
                                        ))}

                                    </div>
                                </td>
                            )}

                            <td>
                                <span
                                    className={`catalog-grade ${gradeTone(row.finalGrade)}`}
                                >
                                    {formatGrade(row.finalGrade)}
                                </span>
                            </td>

                            <td>
                                <span
                                    className={`catalog-status ${statusTone(row.status)}`}
                                >
                                    <span className="catalog-status-dot"></span>
                                    {STATUS_LABELS[row.status]}
                                </span>
                            </td>

                        </tr>,

                        expanded && (
                            <tr
                                key={`${key}-detail`}
                                className="cg-detail-row"
                            >
                                <td colSpan={columnCount}>
                                    <DetailPanel
                                        row={row}
                                        canEdit={canEdit}
                                        onAdd={onAdd}
                                        onEdit={onEdit}
                                        onDelete={onDelete}
                                    />
                                </td>
                            </tr>
                        )

                    ];
                })}

                </tbody>

            </table>

        </div>
    );
}


// =========================
// PAGINA
// =========================

function Catalog({ user }) {

    const isAdmin = user?.role === "ADMIN";
    const isStudent = user?.role === "STUDENT";
    const isTeacher = user?.role === "TEACHER";

    const canEdit = isAdmin || isTeacher;

    // student: catalogul meu | course: catalogul unei materii
    const [view, setView] = useState(
        isStudent || isAdmin ? "student" : "course"
    );

    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);

    const [selectedStudentId, setSelectedStudentId] = useState("");
    const [selectedCourseId, setSelectedCourseId] = useState("");

    const [studentCatalog, setStudentCatalog] = useState(null);
    const [courseCatalog, setCourseCatalog] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [subjectFilter, setSubjectFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    const [expandedKey, setExpandedKey] = useState(null);
    const [dialog, setDialog] = useState(null);


    // ---- liste pentru selectoare (admin / profesor) ----

    useEffect(() => {

        if (isStudent) {
            return;
        }

        let cancelled = false;

        const loadLists = async () => {

            try {

                const [studentList, courseList] = await Promise.all([
                    isAdmin ? getStudents() : Promise.resolve([]),
                    getCourses()
                ]);

                if (cancelled) {
                    return;
                }

                const sortedStudents = [...studentList].sort((a, b) =>
                    `${a.lastName} ${a.firstName}`.localeCompare(
                        `${b.lastName} ${b.firstName}`
                    )
                );

                const visibleCourses = (
                    isTeacher
                        ? courseList.filter(course =>
                            Number(course.teacherId) ===
                            Number(user.teacherId)
                        )
                        : courseList
                ).sort((a, b) => a.name.localeCompare(b.name));

                setStudents(sortedStudents);
                setCourses(visibleCourses);

                if (sortedStudents.length > 0) {
                    setSelectedStudentId(String(sortedStudents[0].id));
                }

                if (visibleCourses.length > 0) {
                    setSelectedCourseId(String(visibleCourses[0].id));
                }

                if (
                    (isAdmin && sortedStudents.length === 0
                        && visibleCourses.length === 0)
                    || (isTeacher && visibleCourses.length === 0)
                ) {
                    setLoading(false);
                }

            } catch (err) {

                if (!cancelled) {
                    setError(err?.message || "Nu am putut incarca listele.");
                    setLoading(false);
                }
            }
        };

        void loadLists();

        return () => {
            cancelled = true;
        };

    }, [isAdmin, isStudent, isTeacher, user?.teacherId]);


    // ---- catalogul curent ----

    const targetId = view === "student"
        ? (isStudent ? user?.studentId : selectedStudentId)
        : selectedCourseId;

    useEffect(() => {

        let cancelled = false;

        const load = async () => {

            if (!targetId) {
                return;
            }

            setLoading(true);
            setError("");

            try {

                if (view === "student") {

                    const data = await getStudentCatalog(targetId);

                    if (!cancelled) {
                        setStudentCatalog(data);
                    }

                } else {

                    const data = await getCourseCatalog(targetId);

                    if (!cancelled) {
                        setCourseCatalog(data);
                    }
                }

            } catch (err) {

                if (!cancelled) {
                    setError(err?.message || "Nu am putut incarca catalogul.");
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void load();

        return () => {
            cancelled = true;
        };

    }, [view, targetId]);


    const catalog = view === "student" ? studentCatalog : courseCatalog;

    const allRows = useMemo(() => {

        if (!catalog) {
            return [];
        }

        return view === "student"
            ? catalog.courses
            : catalog.students;

    }, [catalog, view]);


    // ---- filtre ----

    const statusCounts = useMemo(() => {

        const counts = {
            ALL: allRows.length,
            PROMOVAT: 0,
            RESTANT: 0,
            IN_CURS: 0
        };

        allRows.forEach(row => {
            counts[row.status] += 1;
        });

        return counts;

    }, [allRows]);


    const rows = useMemo(() => {

        const query = search.trim().toLowerCase();

        return allRows.filter(row => {

            if (statusFilter !== "ALL" && row.status !== statusFilter) {
                return false;
            }

            if (view === "student"
                && subjectFilter !== "ALL"
                && String(row.courseId) !== subjectFilter) {
                return false;
            }

            if (view === "course" && query) {

                return row.studentName.toLowerCase().includes(query)
                    || row.studentNumber.toLowerCase().includes(query);
            }

            return true;
        });

    }, [allRows, statusFilter, subjectFilter, search, view]);


    // ---- statistici ----

    const stats = useMemo(() => {

        const finals = allRows
            .filter(row => row.finalGrade !== null)
            .map(row => row.finalGrade);

        return {
            average: average(finals),
            earnedCredits: allRows
                .filter(row => row.status === "PROMOVAT")
                .reduce((sum, row) => sum + Number(row.credits || 0), 0),
            totalCredits: allRows
                .reduce((sum, row) => sum + Number(row.credits || 0), 0)
        };

    }, [allRows]);


    // ---- actiuni ----

    const resetFilters = () => {

        setStatusFilter("ALL");
        setTypeFilter("ALL");
        setSubjectFilter("ALL");
        setSearch("");
        setExpandedKey(null);
    };

    const handleViewChange = (nextView) => {

        setView(nextView);
        resetFilters();
        setError("");
    };

    const handleStudentChange = (event) => {

        setSelectedStudentId(event.target.value);
        resetFilters();
    };

    const handleCourseChange = (event) => {

        setSelectedCourseId(event.target.value);
        resetFilters();
    };

    const toggleRow = (key) => {

        setExpandedKey(current => current === key ? null : key);
    };

    const applyUpdate = (updated) => {

        const replace = (list) =>
            list.map(row =>
                rowKey(row) === rowKey(updated) ? updated : row
            );

        setStudentCatalog(current =>
            current && current.studentId === updated.studentId
                ? { ...current, courses: replace(current.courses) }
                : current
        );

        setCourseCatalog(current =>
            current && current.courseId === updated.courseId
                ? { ...current, students: replace(current.students) }
                : current
        );
    };

    const openAdd = (row, type) => {
        setDialog({ mode: "add", row, type });
    };

    const openEdit = (row, entry) => {
        setDialog({ mode: "edit", row, entry });
    };

    const handleSave = async (payload) => {

        const updated = dialog.mode === "add"
            ? await addGrade(
                dialog.row.studentId,
                dialog.row.courseId,
                { ...payload, type: dialog.type }
            )
            : await updateGrade(dialog.entry.id, payload);

        applyUpdate(updated);
        setDialog(null);
    };

    const handleDelete = async (entry) => {

        const confirmed = window.confirm(
            `Stergi nota ${formatGrade(entry.value)} `
            + `(${TYPE_LABELS[entry.type].toLowerCase()})?`
        );

        if (!confirmed) {
            return;
        }

        try {

            setError("");
            applyUpdate(await deleteGrade(entry.id));

        } catch (err) {

            setError(err?.message || "Nu am putut sterge nota.");
        }
    };


    // =========================
    // RENDER
    // =========================

    const heroName = view === "student"
        ? catalog?.studentName
        : catalog?.courseName;

    const noSelection = view === "student"
        ? !targetId
        : !selectedCourseId;

    const showTabs = isAdmin;


    return (
        <main className="page-content catalog-page">

            {/* HEADER */}

            <div className="page-header">

                <div>

                    <span className="section-eyebrow">
                        SITUATIE ACADEMICA
                    </span>

                    <h1>Catalog</h1>

                    <p>
                        {isStudent
                            && "Notele tale de laborator, sesiune si restanta, pe fiecare materie."}
                        {isTeacher
                            && "Introdu si modifica notele studentilor de la materiile tale."}
                        {isAdmin
                            && "Vizualizeaza si gestioneaza notele pe student sau pe materie."}
                    </p>

                </div>


                {canEdit && (

                    <div className="catalog-student-selector">

                        {view === "student" ? (
                            <>
                                <label>Student</label>

                                <select
                                    value={selectedStudentId}
                                    onChange={handleStudentChange}
                                >
                                    {students.length === 0 && (
                                        <option value="">
                                            Niciun student
                                        </option>
                                    )}

                                    {students.map(student => (
                                        <option
                                            key={student.id}
                                            value={student.id}
                                        >
                                            {student.lastName} {student.firstName}
                                        </option>
                                    ))}
                                </select>
                            </>
                        ) : (
                            <>
                                <label>Materie</label>

                                <select
                                    value={selectedCourseId}
                                    onChange={handleCourseChange}
                                >
                                    {courses.length === 0 && (
                                        <option value="">
                                            Nicio materie
                                        </option>
                                    )}

                                    {courses.map(course => (
                                        <option
                                            key={course.id}
                                            value={course.id}
                                        >
                                            {course.name} ({course.code})
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}

                    </div>

                )}

            </div>


            {showTabs && (

                <div className="cg-tabs cg-view-tabs">

                    <button
                        type="button"
                        className={view === "student" ? "active" : ""}
                        onClick={() => handleViewChange("student")}
                    >
                        Pe student
                    </button>

                    <button
                        type="button"
                        className={view === "course" ? "active" : ""}
                        onClick={() => handleViewChange("course")}
                    >
                        Pe materie
                    </button>

                </div>

            )}


            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {isStudent && !user?.studentId && (

                <div className="error-message">
                    Contul tau nu este asociat unui student.
                </div>

            )}


            {noSelection && !loading ? (

                <section className="catalog-card">
                    <div className="catalog-empty">
                        <h3>
                            {view === "student"
                                ? "Nu exista studenti"
                                : "Nu ai nicio materie atribuita"}
                        </h3>
                        <p>
                            {view === "student"
                                ? "Adauga studenti pentru a vedea catalogul."
                                : "Cand ti se atribuie o materie, o vei putea nota aici."}
                        </p>
                    </div>
                </section>

            ) : (

                <>

                    {/* HERO */}

                    <section className="catalog-hero">

                        <div className="catalog-hero-left">

                            <div className="catalog-student-avatar">
                                {initialsOf(heroName)}
                            </div>

                            <div>

                                <span>
                                    {view === "student" ? "STUDENT" : "MATERIE"}
                                </span>

                                <h2>{heroName || "..."}</h2>

                                <p>
                                    {view === "student" && catalog && (
                                        <>
                                            Nr. matricol: {catalog.studentNumber}
                                            {" · "}
                                            Anul {catalog.yearOfStudy}
                                        </>
                                    )}

                                    {view === "course" && catalog && (
                                        <>
                                            {catalog.courseCode}
                                            {" · "}
                                            {catalog.credits} credite
                                            {catalog.teacherName
                                                && ` · ${catalog.teacherName}`}
                                        </>
                                    )}
                                </p>

                            </div>

                        </div>

                        <div className="catalog-year-badge">
                            An universitar
                            <strong>{academicYear()}</strong>
                        </div>

                    </section>


                    {/* STATISTICI */}

                    <section className="catalog-stats-grid cg-stats">

                        <div className="catalog-stat-card">
                            <div className="catalog-stat-icon">M</div>
                            <div>
                                <span>
                                    {view === "student" ? "Media" : "Media grupei"}
                                </span>
                                <strong>{formatGrade(stats.average)}</strong>
                            </div>
                        </div>

                        {view === "student" ? (
                            <div className="catalog-stat-card">
                                <div className="catalog-stat-icon">C</div>
                                <div>
                                    <span>Credite obtinute</span>
                                    <strong>
                                        {stats.earnedCredits}
                                        <small> / {stats.totalCredits}</small>
                                    </strong>
                                </div>
                            </div>
                        ) : (
                            <div className="catalog-stat-card">
                                <div className="catalog-stat-icon">S</div>
                                <div>
                                    <span>Studenti inscrisi</span>
                                    <strong>{statusCounts.ALL}</strong>
                                </div>
                            </div>
                        )}

                        <div className="catalog-stat-card">
                            <div className="catalog-stat-icon">P</div>
                            <div>
                                <span>Promovate</span>
                                <strong>{statusCounts.PROMOVAT}</strong>
                            </div>
                        </div>

                        <div className="catalog-stat-card">
                            <div className="catalog-stat-icon">R</div>
                            <div>
                                <span>Restante</span>
                                <strong>{statusCounts.RESTANT}</strong>
                            </div>
                        </div>

                        <div className="catalog-stat-card">
                            <div className="catalog-stat-icon">I</div>
                            <div>
                                <span>In curs</span>
                                <strong>{statusCounts.IN_CURS}</strong>
                            </div>
                        </div>

                    </section>


                    {/* REZULTATE */}

                    <section className="catalog-card">

                        <div className="catalog-card-header">

                            <div>
                                <span className="section-eyebrow">
                                    REZULTATE
                                </span>

                                <h2>
                                    {view === "student"
                                        ? "Foaia matricola"
                                        : "Situatia studentilor"}
                                </h2>

                                <p>
                                    Apasa pe un rand pentru detalii
                                    {canEdit && " si pentru a adauga sau modifica note"}.
                                </p>
                            </div>

                            <div className="catalog-total">
                                <strong>{rows.length}</strong>
                                <span>
                                    {view === "student" ? "discipline" : "studenti"}
                                </span>
                            </div>

                        </div>


                        {/* FILTRE */}

                        <div className="cg-toolbar">

                            <div className="cg-tabs">
                                {STATUS_TABS.map(tab => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        className={
                                            statusFilter === tab.value
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() => setStatusFilter(tab.value)}
                                    >
                                        {tab.label}
                                        <em>{statusCounts[tab.value]}</em>
                                    </button>
                                ))}
                            </div>

                            <div className="cg-toolbar-right">

                                {view === "student" ? (

                                    <select
                                        value={subjectFilter}
                                        onChange={(e) =>
                                            setSubjectFilter(e.target.value)
                                        }
                                        aria-label="Materie"
                                    >
                                        <option value="ALL">
                                            Toate materiile
                                        </option>

                                        {allRows.map(row => (
                                            <option
                                                key={row.courseId}
                                                value={String(row.courseId)}
                                            >
                                                {row.courseName}
                                            </option>
                                        ))}
                                    </select>

                                ) : (

                                    <input
                                        type="search"
                                        value={search}
                                        placeholder="Cauta student..."
                                        onChange={(e) => setSearch(e.target.value)}
                                    />

                                )}

                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    aria-label="Tip nota"
                                >
                                    {TYPE_TABS.map(tab => (
                                        <option
                                            key={tab.value}
                                            value={tab.value}
                                        >
                                            {tab.label}
                                        </option>
                                    ))}
                                </select>

                            </div>

                        </div>


                        {loading ? (

                            <div className="catalog-loading">
                                <div className="loading-spinner"></div>
                                <div>
                                    <strong>Se incarca catalogul...</strong>
                                    <span>Preluam rezultatele academice.</span>
                                </div>
                            </div>

                        ) : rows.length === 0 ? (

                            <div className="catalog-empty">
                                <h3>Nimic de afisat</h3>
                                <p>
                                    {allRows.length === 0
                                        ? (view === "student"
                                            ? "Studentul nu este inscris la nicio materie."
                                            : "Niciun student nu este inscris la aceasta materie.")
                                        : "Nu exista rezultate pentru filtrele alese."}
                                </p>
                            </div>

                        ) : (

                            <ResultsTable
                                rows={rows}
                                variant={view}
                                typeFilter={typeFilter}
                                canEdit={canEdit}
                                expandedKey={expandedKey}
                                onToggle={toggleRow}
                                onAdd={openAdd}
                                onEdit={openEdit}
                                onDelete={handleDelete}
                            />

                        )}

                    </section>

                </>

            )}


            {dialog && (
                <GradeDialog
                    dialog={dialog}
                    onSave={handleSave}
                    onClose={() => setDialog(null)}
                />
            )}

        </main>
    );
}


export default Catalog;
