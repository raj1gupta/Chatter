import { useState } from "react";
import { Link } from "react-router-dom";
import useLogin from "../hooks/useLogin";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading, login } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="form-container flex-col items-center justify-center">
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem", fontWeight: "600" }}>
        Login to <span style={{ color: "var(--accent-color)" }}>Chatter</span>
      </h1>

      <form className="w-full" onSubmit={handleSubmit}>
        <div>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Email
          </label>
          <input
            type="email"
            placeholder="Enter Email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter Password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Link to="/signup" className="link-text">
          {"Don't"} have an account? Sign up
        </Link>

        <div>
          <button className="primary-btn" disabled={loading}>
            {loading ? <span style={{ opacity: 0.7 }}>Loading...</span> : "Log in"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;
