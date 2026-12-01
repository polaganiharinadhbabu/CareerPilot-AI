from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class AnalysisResult(BaseModel):

    score: int = Field(ge=0, le=100)

    summary: str

    matched_skills: list[str]

    missing_skills: list[str]

    strengths: list[str]

    weaknesses: list[str]

    suggestions: list[str]

    interview_questions: list[str]


class ResumeUpdate(BaseModel):

    title: str = Field(
        min_length=1,
        max_length=200
    )


class ReanalyzeRequest(BaseModel):

    job_description: str = Field(
        default="",
        max_length=20000
    )


class ResumeResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    filename: str
    job_description: str
    score: int
    analysis: AnalysisResult
    created_at: datetime
    updated_at: datetime