from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    JSON,
    DateTime
)

from sqlalchemy.sql import func
from .database import Base


class ResumeReport(Base):

    __tablename__ = "resume_reports"

    id = Column(Integer, primary_key=True)

    user_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)

    filename = Column(String(255))

    resume_text = Column(Text)

    job_description = Column(Text)

    score = Column(Integer)

    analysis = Column(JSON)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )