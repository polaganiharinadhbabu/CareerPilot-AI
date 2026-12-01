import os
from pathlib import Path

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from google.genai import errors

from .database import Base, engine, get_db
from .models import ResumeReport

from .schemas import (
    ResumeResponse,
    ResumeUpdate,
    ReanalyzeRequest
)

from .auth import get_current_user
from .analyzer import extract_text, analyze_resume


# Create database tables
Base.metadata.create_all(bind=engine)


# FastAPI application
app = FastAPI(
    title="CareerPilot AI Resume Analyzer",
    description="AI Resume Analysis and History APIs",
    version="1.0.0"
)


# CORS configuration
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origins.append(frontend_url.rstrip("/"))


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Home endpoint
@app.get("/")
def home():

    return {
        "project": "CareerPilot AI",
        "service": "FastAPI Resume Analyzer",
        "status": "Running"
    }


# Find resume report
def find_report(report_id, user_id, db):

    report = db.query(ResumeReport).filter(
        ResumeReport.id == report_id,
        ResumeReport.user_id == user_id
    ).first()

    if not report:

        raise HTTPException(
            status_code=404,
            detail="Resume report not found"
        )

    return report


# Common AI analysis function
def run_analysis(resume_text, job_description):

    try:

        return analyze_resume(
            resume_text,
            job_description
        )

    except (errors.APIError, ValueError) as e:

        print("AI analysis failed", flush=True)

        print(
            "Error type:",
            type(e).__name__,
            flush=True
        )

        print(
            "Error code:",
            getattr(e, "code", None),
            flush=True
        )

        if e.__cause__:

            print(
                "Original error type:",
                type(e.__cause__).__name__,
                flush=True
            )

            print(
                "Original error code:",
                getattr(e.__cause__, "code", None),
                flush=True
            )

        raise HTTPException(
            status_code=503,
            detail="AI analysis temporarily unavailable"
        ) from e


# Upload and analyze resume
@app.post(
    "/api/resumes/analyze",
    response_model=ResumeResponse,
    status_code=201
)
def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(""),
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    filename = Path(
        file.filename or "resume"
    ).name

    extension = Path(filename).suffix.lower()

    # Validate file format
    if extension not in [".pdf", ".docx"]:

        raise HTTPException(
            status_code=400,
            detail="Upload a PDF or DOCX file"
        )

    # Read file
    content = file.file.read(
        5 * 1024 * 1024 + 1
    )

    # Validate file size
    if len(content) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 5 MB"
        )

    if not content:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    # Validate job description
    if len(job_description) > 20000:

        raise HTTPException(
            status_code=400,
            detail="Job description is too long"
        )

    # Extract resume text
    try:

        resume_text = extract_text(
            filename,
            content
        )

    except Exception as e:

        print(
            "Resume extraction error:",
            type(e).__name__,
            flush=True
        )

        raise HTTPException(
            status_code=400,
            detail="Unable to read resume content"
        ) from e

    if len(resume_text) > 50000:

        raise HTTPException(
            status_code=400,
            detail="Resume content is too long"
        )

    # Generate AI analysis
    analysis = run_analysis(
        resume_text,
        job_description
    )

    # Create resume report
    report = ResumeReport(
        user_id=user_id,
        title=Path(filename).stem[:200],
        filename=filename[:255],
        resume_text=resume_text,
        job_description=job_description,
        score=analysis["score"],
        analysis=analysis
    )

    # Save report in Supabase
    db.add(report)
    db.commit()
    db.refresh(report)

    print(
        f"Resume report saved: {report.id}",
        flush=True
    )

    return report


# Get complete resume history
@app.get(
    "/api/resumes",
    response_model=list[ResumeResponse]
)
def resume_history(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return db.query(ResumeReport).filter(
        ResumeReport.user_id == user_id
    ).order_by(
        ResumeReport.updated_at.desc()
    ).all()


# Open saved resume report
@app.get(
    "/api/resumes/{report_id}",
    response_model=ResumeResponse
)
def get_report(
    report_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return find_report(
        report_id,
        user_id,
        db
    )


# Rename resume report
@app.patch(
    "/api/resumes/{report_id}",
    response_model=ResumeResponse
)
def rename_report(
    report_id: int,
    data: ResumeUpdate,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    report = find_report(
        report_id,
        user_id,
        db
    )

    if not data.title.strip():

        raise HTTPException(
            status_code=400,
            detail="Title cannot be empty"
        )

    report.title = data.title.strip()

    db.commit()
    db.refresh(report)

    return report


# Reanalyze resume
@app.post(
    "/api/resumes/{report_id}/reanalyze",
    response_model=ResumeResponse,
    status_code=201
)
def reanalyze_report(
    report_id: int,
    data: ReanalyzeRequest,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    old_report = find_report(
        report_id,
        user_id,
        db
    )

    # Generate new AI analysis
    analysis = run_analysis(
        old_report.resume_text,
        data.job_description
    )

    # Save as new report
    new_report = ResumeReport(
        user_id=user_id,
        title=f"{old_report.title[:185]} - Updated",
        filename=old_report.filename,
        resume_text=old_report.resume_text,
        job_description=data.job_description,
        score=analysis["score"],
        analysis=analysis
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return new_report


# Delete resume report
@app.delete("/api/resumes/{report_id}")
def delete_report(
    report_id: int,
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    report = find_report(
        report_id,
        user_id,
        db
    )

    db.delete(report)
    db.commit()

    return {
        "message": "Resume report deleted successfully"
    }