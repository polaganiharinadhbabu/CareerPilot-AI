import { useEffect, useState, useRef } from "react";

import {
  FileUp,
  FileText,
  Sparkles,
  X,
  ArrowLeft,
  ShieldAlert
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import ResumeResult from "../components/ResumeResult";

import {
  resumeAPI,
  errorMessage
} from "../services/api";

import "../styles/resume.css";

function ResumeAnalyzer({ onBusyChange }) {
  const [reports, setReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);

  const [file, setFile] = useState(null);
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [reanalyzing, setReanalyzing] = useState(false);

  const fileRef = useRef(null);

  async function loadReports() {
    const response = await resumeAPI.get("/resumes");
    setReports(response.data);
  }

  useEffect(() => {
    loadReports().catch(err =>
      setError(errorMessage(err))
    );
  }, []);

  function startBusy() {
    setBusy(true);
    onBusyChange(true);
    setError("");
  }

  function stopBusy() {
    setBusy(false);
    onBusyChange(false);
  }

  function newAnalysis() {
    setActiveReport(null);
    setFile(null);
    setJob("");
    setError("");
    setReanalyzing(false);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  function selectFile(selected) {
    if (!selected || busy) return;

    setError("");

    if (!/\.(pdf|docx)$/i.test(selected.name)) {
      setError("Please select a PDF or DOCX file.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("Maximum file size is 5 MB.");
      return;
    }

    if (selected.size === 0) {
      setError("Selected file is empty.");
      return;
    }

    setFile(selected);
  }

  async function analyze(e) {
    e.preventDefault();

    if (busy || (!file && !reanalyzing)) return;

    if (!window.confirm(
      "Your resume text and job description will be sent to Gemini and saved in your history. Continue?"
    )) return;

    startBusy();

    try {
      let response;

      if (reanalyzing) {
        response = await resumeAPI.post(
          `/resumes/${activeReport.id}/reanalyze`,
          { job_description: job }
        );

      } else {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("job_description", job);

        response = await resumeAPI.post(
          "/resumes/analyze",
          formData
        );
      }

      setActiveReport(response.data);
      setReanalyzing(false);
      setFile(null);

      await loadReports();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function openReport(id) {
    startBusy();

    try {
      const response = await resumeAPI.get(`/resumes/${id}`);

      setActiveReport(response.data);
      setReanalyzing(false);

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  async function renameReport(id, title) {
    startBusy();

    try {
      const response = await resumeAPI.patch(
        `/resumes/${id}`,
        { title }
      );

      if (activeReport?.id === id) {
        setActiveReport(response.data);
      }

      await loadReports();

      return true;

    } catch (err) {
      setError(errorMessage(err));
      return false;

    } finally {
      stopBusy();
    }
  }

  async function deleteReport(id) {
    startBusy();

    try {
      await resumeAPI.delete(`/resumes/${id}`);

      if (activeReport?.id === id) {
        newAnalysis();
      }

      await loadReports();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      stopBusy();
    }
  }

  function beginReanalysis() {
    setJob(activeReport.job_description || "");
    setReanalyzing(true);
    setError("");
  }

  return (
    <div className="workspace">

      <Sidebar
        title="Resume History"
        buttonText="New Analysis"
        items={reports}
        activeId={activeReport?.id}
        onNew={newAnalysis}
        onSelect={openReport}
        onRename={renameReport}
        onDelete={deleteReport}
        busy={busy}
      />

      <main className="resume-main">

        {error && <div className="error">{error}</div>}

        {activeReport && !reanalyzing ? (

          <ResumeResult
            report={activeReport}
            onReanalyze={beginReanalysis}
            busy={busy}
          />

        ) : (

          <form
            className="resume-form"
            onSubmit={analyze}
          >

            {reanalyzing && (
              <button
                type="button"
                className="secondary-btn back-report"
                disabled={busy}
                onClick={() => setReanalyzing(false)}
              >
                <ArrowLeft size={16} />
                Back to report
              </button>
            )}

            <div className="resume-page-heading">

              <div className="resume-heading-icon">
                <Sparkles size={25} />
              </div>

              <h1>
                {reanalyzing ? "Reanalyze resume" : "Resume Analyzer"}
              </h1>

              <p className="muted">
                Discover your strengths, identify missing
                skills and improve your next application.
              </p>

            </div>

            {!reanalyzing ? (

              <label
                className={
                  `upload-box ${dragging ? "dragging" : ""}`
                }
                onDragOver={e => {
                  e.preventDefault();

                  if (!busy) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => {
                  e.preventDefault();
                  setDragging(false);
                  selectFile(e.dataTransfer.files[0]);
                }}
              >

                <FileUp size={45} />

                <h3>Upload your resume</h3>

                <p>
                  Drag and drop or click to browse
                </p>

                <small>PDF or DOCX · Maximum 5 MB</small>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.docx"
                  disabled={busy}
                  onChange={e =>
                    selectFile(e.target.files[0])
                  }
                />

              </label>

            ) : (

              <div className="selected-file">
                <FileText size={24} />
                <span>{activeReport.filename}</span>
              </div>

            )}

            {file && !reanalyzing && (

              <div className="selected-file">

                <FileText size={23} />

                <div>
                  <strong>{file.name}</strong>

                  <small>
                    {(file.size / 1024).toFixed(1)} KB
                  </small>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove uploaded file"
                  disabled={busy}
                  onClick={() => {
                    setFile(null);
                    fileRef.current.value = "";
                  }}
                >
                  <X size={19} />
                </button>

              </div>

            )}

            <div className="job-field">

              <label htmlFor="job-description">
                Target Job Description
                <span> (Optional)</span>
              </label>

              <textarea
                id="job-description"
                placeholder="Paste the job requirements here..."
                value={job}
                onChange={e => setJob(e.target.value)}
                maxLength={20000}
                rows={7}
                disabled={busy}
              />

              <small className="muted">
                {job.length}/20000 characters
              </small>

            </div>

            <div className="privacy-note">
              <ShieldAlert size={19} />

              <p>
                Resume text and job details are sent to
                Gemini for analysis and stored in your
                account. Avoid unnecessary sensitive data.
              </p>
            </div>

            <button
              className="primary-btn analyze-btn"
              disabled={busy || (!file && !reanalyzing)}
            >
              <Sparkles size={20} />

              {busy
                ? "Analyzing resume..."
                : reanalyzing
                  ? "Generate new analysis"
                  : "Analyze Resume"}
            </button>

            {busy && (
              <div className="analysis-loading">

                <div className="spinner"></div>

                <p>
                  AI is reviewing your resume.
                  Please keep this page open.
                </p>

              </div>
            )}

          </form>
        )}

      </main>

    </div>
  );
}

export default ResumeAnalyzer;