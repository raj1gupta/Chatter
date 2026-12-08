import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

export const AuthContext = createContext();

export const useAuthContext = () => {
    return useContext(AuthContext);
};

export const AuthContextProvider = ({ children }) => {
    const [authUser, setAuthUser] = useState(JSON.parse(localStorage.getItem("chat-user")) || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => response,
            (error) => {
                const url = error.config?.url || "";
                const isAuthEndpoint = url.includes("/api/auth/login") || url.includes("/api/auth/signup");
                if (error.response?.status === 401 && !isAuthEndpoint) {
                    localStorage.removeItem("chat-user");
                    setAuthUser(null);
                }
                return Promise.reject(error);
            }
        );

        const validateSession = async () => {
            try {
                const { data } = await api.get("/api/auth/me");
                localStorage.setItem("chat-user", JSON.stringify(data));
                setAuthUser(data);
            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.removeItem("chat-user");
                    setAuthUser(null);
                }
            } finally {
                setLoading(false);
            }
        };

        validateSession();

        return () => {
            api.interceptors.response.eject(interceptor);
        };
    }, []);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center" style={{ color: "var(--text-secondary)" }}>
                Loading... (the server may take up to a minute to wake up)
            </div>
        );
    }

    return <AuthContext.Provider value={{ authUser, setAuthUser }}>{children}</AuthContext.Provider>;
};
