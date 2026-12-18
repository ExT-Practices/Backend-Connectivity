import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/users/forgot-password",
                {
                    email: email,
                }
            );

            setMessage(
                response.data.message || "OTP sent successfully"
            );

            setTimeout(() => {
                navigate("/verify-otp", {
                    state: {
                        email: email,
                        purpose: "reset",
                    },
                });
            }, 1000);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to send OTP"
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
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "450px",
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
                    Forgot Password?
                </h1>

                <p
                    style={{
                        textAlign: "center",
                        color: "#666",
                        marginBottom: "30px",
                    }}
                >
                    Enter your email to receive an OTP
                </p>

                <form onSubmit={handleSubmit}>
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

                    {message && (
                        <p
                            style={{
                                textAlign: "center",
                                color: "green",
                            }}
                        >
                            {message}
                        </p>
                    )}

                    {error && (
                        <p
                            style={{
                                textAlign: "center",
                                color: "red",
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
                            background: "#2563eb",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "16px",
                            fontWeight: "600",
                            cursor: "pointer",
                        }}
                    >
                        {loading ? "Sending..." : "Send OTP"}
                    </button>

                    <p
                        onClick={() => navigate("/login")}
                        style={{
                            textAlign: "center",
                            marginTop: "25px",
                            color: "#2563eb",
                            cursor: "pointer",
                        }}
                    >
                        ← Back to Login
                    </p>
                </form>
            </div>
        </div>
    );
}

export default ForgotPassword;