import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Orbit,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles
} from "lucide-react";

import {
  djangoAPI,
  errorMessage
} from "../services/api";

import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await djangoAPI.post("/register/", {
        username: form.username,
        email: form.email,
        password: form.password
      });

      navigate("/login");

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">

      <section className="auth-banner register-banner">

        <Link to="/" className="brand">
          <Orbit size={30} />
          CareerPilot.
        </Link>

        <div className="auth-banner-content">

          <Sparkles size={45} />

          <h1>Start building your future today.</h1>

          <p>
            Create your account and unlock your
            personal AI-powered career workspace.
          </p>

        </div>

        <small>Learn. Prepare. Grow.</small>

      </section>

      <section className="auth-form-section">

        <form
          className="auth-card"
          onSubmit={handleRegister}
        >

          <Link to="/" className="auth-back">
            ← Back to home
          </Link>

          <h1>Create an account.</h1>

          <p className="muted">
            Start your CareerPilot journey.
          </p>

          <label htmlFor="reg-user">Username</label>

          <input
            id="reg-user"
            name="username"
            autoComplete="username"
            placeholder="Choose username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <label htmlFor="reg-email">Email address</label>

          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="reg-password">Password</label>

          <div className="password-field">

            <input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <button
              type="button"
              className="icon-btn"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>

          </div>

          <label htmlFor="confirm-password">
            Confirm password
          </label>

          <input
            id="confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          {error && <div className="error">{error}</div>}

          <button
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
            <ArrowRight size={18} />
          </button>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </form>

      </section>

    </div>
  );
}

export default Register;