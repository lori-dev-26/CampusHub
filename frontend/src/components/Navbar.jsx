import { NavLink } from "react-router-dom";


function DashboardIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
    );
}


function StudentsIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}


function CoursesIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
            <path d="M8 6h8" />
            <path d="M8 10h8" />
        </svg>
    );
}


function CatalogIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M4 4h16v16H4z" />
            <path d="M8 8h8" />
            <path d="M8 12h8" />
            <path d="M8 16h5" />
        </svg>
    );
}


function TeachersIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="7" r="4" />
            <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
            <path d="M19 8v6" />
            <path d="M22 11h-6" />
        </svg>
    );
}


function ClassroomsIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 21h18" />
            <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
            <path d="M8 7h2" />
            <path d="M14 7h2" />
            <path d="M8 11h2" />
            <path d="M14 11h2" />
            <path d="M8 15h2" />
            <path d="M14 15h2" />
            <path d="M10 21v-3h4v3" />
        </svg>
    );
}


function UsersManagementIcon() {
    return (
        <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="9" cy="7" r="4" />
            <path d="M2 21v-2a7 7 0 0 1 14 0v2" />
            <path d="M16 3.5a4 4 0 0 1 0 7" />
            <path d="M19 14a5 5 0 0 1 3 4.5V21" />
        </svg>
    );
}


function LogoutIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
        </svg>
    );
}


function Navbar({ user, onLogout }) {

    const isAdmin = user?.role === "ADMIN";


    const displayName =
        [user?.firstName, user?.lastName]
            .filter(Boolean)
            .join(" ") || user?.username;


    const getInitials = () => {

        if (user?.firstName || user?.lastName) {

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


    const navLinkClass = ({ isActive }) =>
        `nav-link ${isActive ? "active" : ""}`;


    return (
        <header className="navbar">

            <div className="navbar-inner">

                {/* =========================
                    LOGO
                ========================= */}

                <NavLink
                    to="/"
                    className="brand"
                >

                    <div className="brand-mark">

                        <img
                            src="/logo-icon.png"
                            alt="CampusHub"
                        />

                    </div>

                    <div className="brand-text">

                        <strong>
                            CampusHub
                        </strong>

                        <span>
                            University Platform
                        </span>

                    </div>

                </NavLink>


                {/* =========================
                    NAVIGATION
                ========================= */}

                <nav className="navbar-links">

                    {/* DASHBOARD */}

                    <NavLink
                        to="/"
                        end
                        className={navLinkClass}
                    >

                        <span className="nav-icon">
                            <DashboardIcon />
                        </span>

                        Dashboard

                    </NavLink>


                    {/* CURSURI */}

                    <NavLink
                        to="/courses"
                        className={navLinkClass}
                    >

                        <span className="nav-icon">
                            <CoursesIcon />
                        </span>

                        Cursuri

                    </NavLink>


                    {/* CATALOG */}

                    <NavLink
                        to="/catalog"
                        className={navLinkClass}
                    >

                        <span className="nav-icon">
                            <CatalogIcon />
                        </span>

                        Catalog

                    </NavLink>


                    {/* ADMIN ONLY */}

                    {isAdmin && (

                        <>

                            <NavLink
                                to="/students"
                                className={navLinkClass}
                            >

                                <span className="nav-icon">
                                    <StudentsIcon />
                                </span>

                                Studenti

                            </NavLink>


                            <NavLink
                                to="/teachers"
                                className={navLinkClass}
                            >

                                <span className="nav-icon">
                                    <TeachersIcon />
                                </span>

                                Profesori

                            </NavLink>


                            <NavLink
                                to="/classrooms"
                                className={navLinkClass}
                            >

                                <span className="nav-icon">
                                    <ClassroomsIcon />
                                </span>

                                Sali

                            </NavLink>


                            <NavLink
                                to="/users"
                                className={navLinkClass}
                            >

                                <span className="nav-icon">
                                    <UsersManagementIcon />
                                </span>

                                Utilizatori

                            </NavLink>

                        </>

                    )}

                </nav>


                {/* =========================
                    USER
                ========================= */}

                <div className="navbar-user">

                    <NavLink
                        to="/profile"
                        className={({ isActive }) =>
                            `user-profile-link ${isActive ? "active" : ""}`
                        }
                    >

                        <div className="user-info">

                            <div className="user-avatar">
                                {getInitials()}
                            </div>


                            <div className="user-details">

                                <strong>
                                    {displayName}
                                </strong>

                                <span>
                                    {user?.role}
                                </span>

                            </div>

                        </div>

                    </NavLink>


                    <button
                        className="logout-button"
                        onClick={onLogout}
                        title="Logout"
                    >

                        <span>
                            <LogoutIcon />
                        </span>

                        <span className="logout-text">
                            Logout
                        </span>

                    </button>

                </div>

            </div>

        </header>
    );
}


export default Navbar;
