import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams
} from "react-router-dom";

import {
  Orbit,
  FileSearch,
  MessagesSquare,
  Sun,
  Moon,
  LogOut,
  CircleUser,
  Menu
} from "lucide-react";

import {
  djangoAPI,
  clearSession,
  errorMessage
} from "../services/api";

import Chatbot from "./Chatbot";
import ResumeAnalyzer from "./ResumeAnalyzer";

import "../styles/dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const mode =
    params.get("mode") === "chat" ? "chat" : "resume";

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [dark, setDark] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    djangoAPI.get("/profile/")
      .then(response => setProfile(response.data))
      .catch(err => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    const theme = dark ? "dark" : "light";

    document.documentElement.dataset.theme = theme;

    localStorage.setItem("theme", theme);
  }, [dark]);

  function changeMode(nextMode) {
    setParams({ mode: nextMode });
    setSidebarOpen(false);
  }

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="dashboard">

      <header className="dashboard-header">

        <div className="dashboard-brand">

          <button
            className="icon-btn mobile-menu"
            aria-label="Toggle history sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={22} />
          </button>

          <Link to="/" className="brand">
            <span className="brand-icon">
              <Orbit size={22} />
            </span>
            CareerPilot.
          </Link>

        </div>

        <div className="mode-switch">

          <button
            disabled={busy}
            className={mode === "resume" ? "active" : ""}
            onClick={() => changeMode("resume")}
          >
            <FileSearch size={18} />
            Resume Analyzer
          </button>

          <button
            disabled={busy}
            className={mode === "chat" ? "active" : ""}
            onClick={() => changeMode("chat")}
          >
            <MessagesSquare size={18} />
            AI Chatbot
          </button>

        </div>

        <div className="dashboard-actions">

          <button
            className="icon-btn"
            aria-label="Toggle dark mode"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>

          <div className="user-pill">
            <CircleUser size={22} />
            <span>{profile?.username || "Account"}</span>
          </div>

          <button
            className="icon-btn logout-btn"
            aria-label="Logout"
            onClick={logout}
            disabled={busy}
          >
            <LogOut size={20} />
          </button>

        </div>

      </header>

      {error && <div className="error">{error}</div>}

      <div className={sidebarOpen ? "sidebar-open" : ""}>

        {mode === "chat" ? (
          <Chatbot onBusyChange={setBusy} />
        ) : (
          <ResumeAnalyzer onBusyChange={setBusy} />
        )}

      </div>

    </div>
  );
}

export default Dashboard;