import { Link } from "react-router-dom";
import { Orbit, ArrowUpRight } from "lucide-react";

function Navbar() {
  const loggedIn = Boolean(
    sessionStorage.getItem("access")
  );

  return (
    <nav className="navbar">

      <Link to="/" className="brand">
        <span className="brand-icon">
          <Orbit size={23} />
        </span>
        CareerPilot<span className="brand-dot">.</span>
      </Link>

      <div className="nav-links">
        <a href="/#home">Home</a>
        <a href="/#features">Features</a>
        <a href="/#how-it-works">How it works</a>
        <a href="/#about">About</a>
      </div>

      <div className="nav-actions">
        {loggedIn ? (
          <Link to="/dashboard" className="primary-btn">
            Dashboard <ArrowUpRight size={16} />
          </Link>
        ) : (
          <>
            <Link to="/login" className="login-link">
              Login
            </Link>

            <Link to="/register" className="primary-btn">
              Sign up <ArrowUpRight size={16} />
            </Link>
          </>
        )}
      </div>

    </nav>
  );
}

export default Navbar;