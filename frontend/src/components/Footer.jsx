import { Link } from "react-router-dom";
import { Orbit } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-main">
        <div>
          <Link to="/" className="brand">
            <span className="brand-icon">
              <Orbit size={20} />
            </span>
            CareerPilot.
          </Link>

          <p>
            Intelligent tools for your next career move.
          </p>
        </div>

        <div className="footer-links">
          <a href="/#features">Features</a>
          <a href="/#about">About</a>
          <Link to="/login">Login</Link>
          <Link to="/register">Create account</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} CareerPilot AI
        </span>
        <span>Built for ambitious learners.</span>
      </div>

    </footer>
  );
}

export default Footer;