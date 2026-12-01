import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  FileSearch,
  MessagesSquare,
  ShieldCheck,
  History,
  Zap,
  CheckCircle,
  Play,
  Code2,
  GraduationCap
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/landing.css";

function Home() {
  return (
    <>
      <Navbar />

      <main>

        <section className="hero" id="home">

          <div className="hero-content">

            <span className="eyebrow">
              <Sparkles size={15} />
              YOUR AI-POWERED CAREER WORKSPACE
            </span>

            <h1>
              Your career starts
              <br />
              with a
              <span className="gradient-text">
                {" "}better you.
              </span>
            </h1>

            <p>
              Build a stronger resume, discover missing
              skills and prepare for your next opportunity
              with intelligent AI assistance.
            </p>

            <div className="hero-actions">

              <Link
                to="/register"
                className="primary-btn"
              >
                Get started <ArrowRight size={19} />
              </Link>

              {import.meta.env.VITE_ENABLE_DEMO === "true" && (
                <Link
                  to="/login?demo=true"
                  className="secondary-btn"
                >
                  <Play size={17} /> Try demo
                </Link>
              )}

            </div>

            <div className="hero-note">
              <CheckCircle size={16} />
              Built for students and professionals
            </div>

          </div>

          <div className="hero-preview">

            <div className="preview-top">
              <span className="window-dots">
                <i></i><i></i><i></i>
              </span>
              <span>CareerPilot workspace</span>
            </div>

            <div className="preview-score">

              <div className="preview-card-heading">
                <FileSearch size={21} />
                Resume assessment
              </div>

              <div className="preview-score-value">
                86<span>/100</span>
              </div>

              <div className="preview-progress">
                <div></div>
              </div>

              <p>Illustrative resume analysis</p>

              <div className="preview-tags">
                <span>Python</span>
                <span>FastAPI</span>
                <span>React</span>
              </div>

            </div>

            <div className="preview-chat">

              <Sparkles size={24} />

              <div>
                <h3>Meet your AI assistant</h3>
                <p>
                  Learn, prepare and grow with
                  personalized career guidance.
                </p>
              </div>

              <ArrowUpRight size={21} />

            </div>

          </div>

        </section>

        <section className="trust-strip">

          <div>
            <ShieldCheck className="blue-icon" />
            JWT Authentication
          </div>

          <div>
            <History className="purple-icon" />
            Saved History
          </div>

          <div>
            <Zap className="yellow-icon" />
            AI-Powered Insights
          </div>

        </section>

        <section id="features" className="features">

          <div className="section-heading">
            <span className="section-label">
              EXPLORE THE PLATFORM
            </span>

            <h2>Two powerful tools. One workspace.</h2>

            <p>
              Everything you need to prepare for
              your next career opportunity.
            </p>
          </div>

          <div className="feature-grid">

            <article className="feature-card resume-feature">

              <div className="feature-icon">
                <FileSearch size={30} />
              </div>

              <h2>AI Resume Analyzer</h2>

              <p>
                Understand your resume beyond
                traditional keyword matching.
              </p>

              <ul>
                <li>PDF and DOCX resume analysis</li>
                <li>Estimated resume compatibility score</li>
                <li>Matched and missing skills</li>
                <li>Personalized improvement suggestions</li>
                <li>Saved resume reports</li>
              </ul>

              <Link to="/dashboard">
                Explore Resume Analyzer
                <ArrowUpRight size={18} />
              </Link>

            </article>

            <article className="feature-card chat-feature">

              <div className="feature-icon">
                <MessagesSquare size={30} />
              </div>

              <h2>AI Career Chatbot</h2>

              <p>
                A personal assistant for learning,
                programming and career preparation.
              </p>

              <ul>
                <li>Intelligent AI conversations</li>
                <li>Technical and HR interview preparation</li>
                <li>Conversation context</li>
                <li>Edit and regenerate responses</li>
                <li>Permanent conversation history</li>
              </ul>

              <Link to="/dashboard?mode=chat">
                Explore AI Chatbot
                <ArrowUpRight size={18} />
              </Link>

            </article>

          </div>

        </section>

        <section id="how-it-works" className="how-section">

          <div className="section-heading">
            <span className="section-label">
              SIMPLE BY DESIGN
            </span>

            <h2>Your next move in three steps.</h2>
          </div>

          <div className="steps-grid">

            <article>
              <span className="step-number">01</span>
              <GraduationCap size={27} />
              <h3>Create your account</h3>
              <p>
                Register and enter your personal workspace.
              </p>
            </article>

            <article>
              <span className="step-number">02</span>
              <FileSearch size={27} />
              <h3>Choose your tool</h3>
              <p>
                Analyze a resume or start an AI conversation.
              </p>
            </article>

            <article>
              <span className="step-number">03</span>
              <Code2 size={27} />
              <h3>Learn and improve</h3>
              <p>
                Explore feedback and revisit your history.
              </p>
            </article>

          </div>

        </section>

        <section id="about" className="about-section">

          <Sparkles size={32} />

          <h2>Make your next move count.</h2>

          <p>
            CareerPilot brings intelligent resume analysis
            and AI assistance into a single workspace,
            helping you prepare for the opportunities ahead.
          </p>

          <Link to="/register" className="light-btn">
            Create your account
            <ArrowRight size={18} />
          </Link>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default Home;