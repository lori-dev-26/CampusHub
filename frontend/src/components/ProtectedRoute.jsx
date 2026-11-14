import { Navigate } from "react-router-dom";


function ProtectedRoute({
                            user,
                            children,
                            allowedRoles
                        }) {

    // Utilizatorul nu este autentificat
    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }


    // Daca ruta are roluri restrictionate
    // si rolul utilizatorului nu este permis
    if (
        allowedRoles &&
        !allowedRoles.includes(user.role)
    ) {

        return (
            <Navigate
                to="/"
                replace
            />
        );

    }


    return children;
}


export default ProtectedRoute;