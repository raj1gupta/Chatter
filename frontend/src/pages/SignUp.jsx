import { useState } from "react";
import { Link } from "react-router-dom";
import useSignup from "../hooks/useSignup";

const SignUp = () => {
  const [inputs, setInputs] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { loading, signup } = useSignup();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await signup(inputs);
  };

  return (
    <div className="form-container flex-col items-center justify-center">
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem", fontWeight: "600" }}>
        Sign Up <span style={{ color: "var(--accent-color)" }}>ChatApp</span>
      </h1>

      <form className="w-full" onSubmit={handleSubmit}>
        <div>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Full Name
          </label>
          <input
            type="text"
            placeholder="John Doe"
            className="input-field"
            value={inputs.fullName}
            onChange={(e) => setInputs({ ...inputs, fullName: e.target.value })}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Email
          </label>
          <input
            type="email"
            placeholder="johndoe@example.com"
            className="input-field"
            value={inputs.email}
            onChange={(e) => setInputs({ ...inputs, email: e.target.value })}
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
            value={inputs.password}
            onChange={(e) => setInputs({ ...inputs, password: e.target.value })}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            Confirm Password
          </label>
          <input
            type="password"
            placeholder="Confirm Password"
            className="input-field"
            value={inputs.confirmPassword}
            onChange={(e) => setInputs({ ...inputs, confirmPassword: e.target.value })}
          />
        </div>

        <Link to="/login" className="link-text">
          Already have an account? Login
        </Link>

        <div>
          <button className="primary-btn" disabled={loading} style={{ marginTop: "20px" }}>
            {loading ? <span style={{ opacity: 0.7 }}>Loading...</span> : "Sign Up"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignUp;
