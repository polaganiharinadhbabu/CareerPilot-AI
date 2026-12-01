import { useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams
} from "react-router-dom";

import {
  Orbit,
  Eye,
  EyeOff,
  ArrowRight,
  FlaskConical,
  Sparkles,
  Copy
} from "lucide-react";

import {
  djangoAPI,
  errorMessage
} from "../services/api";

import "../styles/auth.css";

const DEMO_USERNAME = "testuser";
const DEMO_PASSWORD = "Career@Pilot2026!";

function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const demoEnabled =
    import.meta.env.VITE_ENABLE_DEMO === "true";

  const isDemo =
    demoEnabled && params.get("demo") === "true";

  const [username, setUsername] = useState(
    isDemo ? DEMO_USERNAME : ""
  );

  const [password, setPassword] = useState(
    isDemo ? DEMO_PASSWORD : ""
  );

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function fillDemo() {
    setUsername(DEMO_USERNAME);
    setPassword(DEMO_PASSWORD);
    setError("");
  }

  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await djangoAPI.post("/login/", {
        username,
        password
      });

      sessionStorage.setItem(
        "access", response.data.access
      );

      sessionStorage.setItem(
        "refresh", response.data.refresh
      );

      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">

      <section className="auth-banner">

        <Link to="/" className="brand">
          <Orbit size={30} />
          CareerPilot.
        </Link>

        <div className="auth-banner-content">

          <Sparkles size={45} />

          <h1>
            Great careers begin
            with small steps.
          </h1>

          <p>
            Your resume, your learning journey
            and your future. All in one place.
          </p>

          <div className="auth-banner-tag">
            AI Resume Analyzer + AI Chatbot
          </div>

        </div>

        <small>CareerPilot AI Workspace</small>

      </section>

      <section className="auth-form-section">

        <form className="auth-card" onSubmit={handleLogin}>

          <Link to="/" className="auth-back">
            ← Back to home
          </Link>

          <h1>Welcome back.</h1>

          <p className="muted">
            Enter your credentials to continue.
          </p>

          <label htmlFor="username">Username</label>

          <input
            id="username"
            autoComplete="username"
            placeholder="Enter username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>

          <div className="password-field">

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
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

          {error && <div className="error">{error}</div>}

          <button
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
            <ArrowRight size={18} />
          </button>

          {demoEnabled && (
            <div className="demo-box">

              <h4>
                <FlaskConical size={18} />
                Demo credentials
              </h4>

              <p>Explore the application with a test account.</p>

              <div className="demo-row">
                <span>Username</span>

                <strong>{DEMO_USERNAME}</strong>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Copy demo username"
                  onClick={() =>
                    navigator.clipboard.writeText(DEMO_USERNAME)
                      .catch(() => setError("Unable to copy"))
                  }
                >
                  <Copy size={15} />
                </button>
              </div>

              <div className="demo-row">
                <span>Password</span>

                <strong>{DEMO_PASSWORD}</strong>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Copy demo password"
                  onClick={() =>
                    navigator.clipboard.writeText(DEMO_PASSWORD)
                      .catch(() => setError("Unable to copy"))
                  }
                >
                  <Copy size={15} />
                </button>
              </div>

              <button
                type="button"
                className="secondary-btn"
                onClick={fillDemo}
              >
                Use demo credentials
              </button>

              <small>
                Shared test account. Do not upload personal
                resumes or confidential information.
              </small>

            </div>
          )}

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>

        </form>

      </section>

    </div>
  );
}

export default Login;