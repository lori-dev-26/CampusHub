import { useEffect, useState } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import Teachers from "./pages/Teachers";
import Classrooms from "./pages/Classrooms";
import UserManagement from "./pages/UserManagement";
import Profile from "./pages/Profile";
import Catalog from "./pages/Catalog";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import {
    getCurrentUser,
    logout,
    SESSION_EXPIRED_EVENT
} from "./services/api";


function App() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {

        const loadUser = async () => {

            try {

                const currentUser =
                    await getCurrentUser();

                setUser(currentUser);

            } catch {

                setUser(null);

            } finally {

                setLoading(false);

            }

        };


        void loadUser();

    }, []);


    useEffect(() => {

        const handleSessionExpired = () => {
            setUser(null);
        };

        window.addEventListener(
            SESSION_EXPIRED_EVENT,
            handleSessionExpired
        );

        return () => {
            window.removeEventListener(
                SESSION_EXPIRED_EVENT,
                handleSessionExpired
            );
        };

    }, []);


    const handleLogin = async () => {

        try {

            const currentUser =
                await getCurrentUser();

            setUser(currentUser);

        } catch {

            setUser(null);

        }

    };


    const handleLogout = () => {

        logout();

        setUser(null);

    };


    if (loading) {

        return (
            <div className="app-loading">

                <div className="loading-spinner"></div>

                <p>
                    Se incarca CampusHub...
                </p>

            </div>
        );

    }


    return (
        <BrowserRouter>

            <div className="app-shell">

                {user && (

                    <Navbar
                        user={user}
                        onLogout={handleLogout}
                    />

                )}


                <div className="app-content">

                    <Routes>

                        {/* =========================
                            LOGIN
                        ========================= */}

                        <Route
                            path="/login"
                            element={
                                user
                                    ? (
                                        <Navigate
                                            to="/"
                                            replace
                                        />
                                    )
                                    : (
                                        <Login
                                            onLogin={handleLogin}
                                        />
                                    )
                            }
                        />


                        {/* =========================
                            DASHBOARD
                        ========================= */}

                        <Route
                            path="/"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN",
                                        "STUDENT",
                                        "TEACHER"
                                    ]}
                                >
                                    <Dashboard
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            STUDENTS
                        ========================= */}

                        <Route
                            path="/students"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN"
                                    ]}
                                >
                                    <Students
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            COURSES
                        ========================= */}

                        <Route
                            path="/courses"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN",
                                        "STUDENT",
                                        "TEACHER"
                                    ]}
                                >
                                    <Courses
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            CATALOG
                        ========================= */}

                        <Route
                            path="/catalog"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN",
                                        "STUDENT",
                                        "TEACHER"
                                    ]}
                                >
                                    <Catalog
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            TEACHERS
                        ========================= */}

                        <Route
                            path="/teachers"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN"
                                    ]}
                                >
                                    <Teachers
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            CLASSROOMS
                        ========================= */}

                        <Route
                            path="/classrooms"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN"
                                    ]}
                                >
                                    <Classrooms
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            USER MANAGEMENT
                        ========================= */}

                        <Route
                            path="/users"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN"
                                    ]}
                                >
                                    <UserManagement
                                        user={user}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            PROFILE
                        ========================= */}

                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute
                                    user={user}
                                    allowedRoles={[
                                        "ADMIN",
                                        "STUDENT",
                                        "TEACHER"
                                    ]}
                                >
                                    <Profile
                                        user={user}
                                        onProfileUpdated={handleLogin}
                                    />
                                </ProtectedRoute>
                            }
                        />


                        {/* =========================
                            UNKNOWN ROUTE
                        ========================= */}

                        <Route
                            path="*"
                            element={
                                <Navigate
                                    to="/"
                                    replace
                                />
                            }
                        />

                    </Routes>

                </div>

            </div>

        </BrowserRouter>
    );

}


export default App;