import {
  FileCheck,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  GraduationCap,
  Download,
  RefreshCw
} from "lucide-react";

function ResumeResult({ report, onReanalyze, busy }) {
  const analysis = report.analysis;

  const score = Math.min(
    100, Math.max(0, report.score)
  );

  const sections = [
    {
      title: "Matched Skills",
      values: analysis.matched_skills,
      icon: CheckCircle,
      color: "blue",
      tags: true
    },
    {
      title: "Missing Skills",
      values: analysis.missing_skills,
      icon: AlertCircle,
      color: "orange",
      tags: true
    },
    {
      title: "Strengths",
      values: analysis.strengths,
      icon: CheckCircle,
      color: "purple"
    },
    {
      title: "Weaknesses",
      values: analysis.weaknesses,
      icon: AlertCircle,
      color: "red"
    },
    {
      title: "Improvement Suggestions",
      values: analysis.suggestions,
      icon: Lightbulb,
      color: "yellow"
    },
    {
      title: "Interview Questions",
      values: analysis.interview_questions,
      icon: GraduationCap,
      color: "purple"
    }
  ];

  function downloadReport() {
    const content = [
      "CareerPilot AI - Resume Analysis",
      "",
      `Title: ${report.title}`,
      `File: ${report.filename}`,
      `Estimated score: ${score}/100`,
      "",
      `Summary: ${analysis.summary}`,
      "",
      ...sections.flatMap(section => [
        section.title,
        ...section.values.map(value => `- ${value}`),
        ""
      ]),
      "Note: This is an AI-generated estimate, not an official ATS score."
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `CareerPilot_Report_${report.id}.txt`;

    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="resume-result">

      <div className="result-header">

        <div>
          <span className="result-label">
            <FileCheck size={18} />
            ANALYSIS COMPLETE
          </span>

          <h1>{report.title}</h1>

          <p className="muted">{report.filename}</p>
        </div>

        <button
          className="secondary-btn"
          onClick={downloadReport}
        >
          <Download size={17} />
          Download
        </button>

      </div>

      <div className="score-card">

        <div
          className="score-ring"
          style={{
            "--score-angle": `${score * 3.6}deg`
          }}
          aria-label={`Estimated score ${score} out of 100`}
        >

          <div className="score-inner">
            <strong>{score}</strong>
            <span>OUT OF 100</span>
          </div>

        </div>

        <div className="score-description">

          <span className="section-label">
            AI RESUME ASSESSMENT
          </span>

          <h2>
            {score >= 80
              ? "Strong resume assessment"
              : score >= 60
                ? "Room for improvement"
                : "Focus on resume improvements"}
          </h2>

          <p>{analysis.summary}</p>

          <small>
            Estimated score, not an official ATS result.
          </small>

        </div>

      </div>

      {report.job_description && (
        <details className="target-job">
          <summary>Target Job Description</summary>
          <p>{report.job_description}</p>
        </details>
      )}

      <div className="result-grid">

        {sections.map(section => {
          const Icon = section.icon;

          return (
            <article
              key={section.title}
              className={
                `analysis-card ${section.color}-card`
              }
            >

              <div className="analysis-heading">
                <Icon size={22} />
                <h3>{section.title}</h3>
              </div>

              {section.values.length === 0 ? (
                <p className="muted">
                  No items reported.
                </p>
              ) : section.tags ? (
                <div className="skill-tags">

                  {section.values.map((skill, index) => (
                    <span key={index}>{skill}</span>
                  ))}

                </div>
              ) : (
                <ul>
                  {section.values.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              )}

            </article>
          );
        })}

      </div>

      <button
        className="primary-btn"
        disabled={busy}
        onClick={onReanalyze}
      >
        <RefreshCw size={18} />
        Analyze for another job
      </button>

    </div>
  );
}

export default ResumeResult;