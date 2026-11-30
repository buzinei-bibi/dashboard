import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/authcontext";

const ProtectedRoute = ({
    children
}) => {

    const { loading, user } = useAuth();

    if (loading) {
        return <div>carregando...</div>;
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return children;
};

export default ProtectedRoute;