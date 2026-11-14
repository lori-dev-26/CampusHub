import { useState } from "react";

import {
    login
} from "../services/api";


function Login({ onLogin }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] =
        useState(false);


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");


        if (!username.trim()) {

            setError(
                "Introdu username-ul."
            );

            return;
        }


        if (!password) {

            setError(
                "Introdu parola."
            );

            return;
        }


        setLoading(true);


        try {

            await login(
                username.trim(),
                password
            );

            await onLogin();

        } catch (error) {

            setError(
                error.message ||
                "Username sau parola incorecta."
            );

        } finally {

            setLoading(false);
        }
    };


    return (
        <div className="login-page">

            {/* LEFT SIDE */}

            <div className="login-visual">

                <div className="login-visual-content">

                    <div className="login-brand-large">

                        <div className="brand-mark large">
                            <img
                                src="/logo-icon.png"
                                alt="CampusHub"
                            />
                        </div>

                        <div>

                            <strong>
                                CampusHub
                            </strong>

                            <span>
                                University Platform
                            </span>

                        </div>

                    </div>


                    <div className="login-hero">

                        <span className="login-eyebrow">
                            UNIVERSITATE • SIMPLU • DIGITAL
                        </span>

                        <h1>
                            Tot campusul,
                            <br />

                            <span>
                                intr-un singur loc.
                            </span>
                        </h1>

                        <p>
                            Gestioneaza studenti, cursuri,
                            profesori si sali dintr-o singura
                            platforma moderna.
                        </p>

                    </div>


                    <div className="login-features">

                        <div className="login-feature">

                            <div className="feature-icon">
                                ✓
                            </div>

                            <div>

                                <strong>
                                    Administrare simpla
                                </strong>

                                <span>
                                    Toate datele universitatii
                                    intr-o singura platforma.
                                </span>

                            </div>

                        </div>


                        <div className="login-feature">

                            <div className="feature-icon">
                                ✓
                            </div>

                            <div>

                                <strong>
                                    Acces securizat
                                </strong>

                                <span>
                                    Autentificare si roluri
                                    protejate.
                                </span>

                            </div>

                        </div>


                        <div className="login-feature">

                            <div className="feature-icon">
                                ✓
                            </div>

                            <div>

                                <strong>
                                    Totul conectat
                                </strong>

                                <span>
                                    Cursuri, studenti, profesori
                                    si sali.
                                </span>

                            </div>

                        </div>

                    </div>

                </div>


                <div className="login-decoration decoration-one"></div>
                <div className="login-decoration decoration-two"></div>

            </div>


            {/* RIGHT SIDE */}

            <div className="login-panel">

                <div className="login-card">

                    <div className="mobile-login-brand">

                        <div className="brand-mark">

                            <img
                                src="/logo-icon.png"
                                alt="CampusHub"
                            />

                        </div>

                        <strong>
                            CampusHub
                        </strong>

                    </div>


                    <div className="login-heading">

                        <span>
                            Bine ai revenit
                        </span>

                        <h2>
                            Autentificare
                        </h2>

                        <p>
                            Introdu datele pentru a continua.
                        </p>

                    </div>


                    <form
                        className="login-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-group">

                            <label>
                                Username
                            </label>

                            <div className="input-wrapper">

                                <span className="input-icon">
                                    @
                                </span>

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(event) =>
                                        setUsername(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Introdu username-ul"
                                    autoComplete="username"
                                />

                            </div>

                        </div>


                        <div className="form-group">

                            <label>
                                Parola
                            </label>

                            <div className="input-wrapper">

                                <span className="input-icon">
                                    •••
                                </span>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Introdu parola"
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                >
                                    {showPassword
                                        ? "Ascunde"
                                        : "Arata"
                                    }
                                </button>

                            </div>

                        </div>


                        {error && (

                            <div className="login-error">

                                <span>
                                    !
                                </span>

                                {error}

                            </div>

                        )}


                        <button
                            className="login-submit"
                            type="submit"
                            disabled={loading}
                        >

                            {loading ? (

                                <>
                                    <span className="button-spinner"></span>

                                    Se autentifica...
                                </>

                            ) : (

                                <>
                                    Intra in CampusHub

                                    <span>
                                        →
                                    </span>
                                </>

                            )}

                        </button>

                    </form>


                    <div className="login-footer">

                        <span>
                            CampusHub
                        </span>

                        <span>
                            © 2026
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}


export default Login;