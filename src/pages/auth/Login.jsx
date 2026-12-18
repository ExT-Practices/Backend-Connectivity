import { useState } from "react";
import axios from "axios";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/users/login",
                {
                    email,
                    password,
                }
            );

            console.log("Login Response:", response.data);

            // Save JWT token
            localStorage.setItem("token", response.data.token);

            // Save user role
            localStorage.setItem("role", response.data.role);

            setMessage(
                response.data.message || "Login Successful"
            );

            console.log("Token:", response.data.token);
            console.log("Role:", response.data.role);

        } catch (err) {
            console.log("Login Error:", err);

            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "#f4f7ff",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "480px",
                    background: "#fff",
                    padding: "40px",
                    borderRadius: "20px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                }}
            >
                <h1
                    style={{
                        textAlign: "center",
                        marginBottom: "10px",
                    }}
                >
                    Welcome Back
                </h1>

                <p
                    style={{
                        textAlign: "center",
                        color: "#777",
                        marginBottom: "30px",
                    }}
                >
                    Login to your account
                </p>

                <form onSubmit={handleLogin}>

                    <label
                        style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "600",
                        }}
                    >
                        Email
                    </label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "14px",
                            marginBottom: "20px",
                            border: "1px solid #ddd",
                            borderRadius: "8px",
                            boxSizing: "border-box",
                        }}
                    />

                    <label
                        style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "600",
                        }}
                    >
                        Password
                    </label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "14px",
                            marginBottom: "10px",
                            border: "1px solid #ddd",
                            borderRadius: "8px",
                            boxSizing: "border-box",
                        }}
                    />

                    <div
                        style={{
                            textAlign: "right",
                            marginBottom: "20px",
                        }}
                    >
                        <a
                            href="/forgot-password"
                            style={{
                                color: "#2563eb",
                                textDecoration: "none",
                                fontSize: "14px",
                            }}
                        >
                            Forgot Password?
                        </a>
                    </div>

                    {message && (
                        <p
                            style={{
                                color: "green",
                                textAlign: "center",
                                marginBottom: "15px",
                            }}
                        >
                            {message}
                        </p>
                    )}

                    {error && (
                        <p
                            style={{
                                color: "red",
                                textAlign: "center",
                                marginBottom: "15px",
                            }}
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "14px",
                            background: loading
                                ? "#9ca3af"
                                : "#2563eb",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "16px",
                            fontWeight: "600",
                            cursor: loading
                                ? "not-allowed"
                                : "pointer",
                        }}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p
                    style={{
                        textAlign: "center",
                        marginTop: "25px",
                        color: "#777",
                    }}
                >
                    Don't have an account?{" "}

                    <a
                        href="/register"
                        style={{
                            color: "#2563eb",
                            fontWeight: "600",
                            textDecoration: "none",
                        }}
                    >
                        Register
                    </a>
                </p>
            </div>
        </div>
    );
}

export default Login;