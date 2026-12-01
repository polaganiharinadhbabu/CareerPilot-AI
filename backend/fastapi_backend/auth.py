import os
import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from sqlalchemy import text
from sqlalchemy.orm import Session

from .database import get_db


security = HTTPBearer()


def get_current_user(
    credentials=Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    try:

        payload = jwt.decode(
            token,
            os.environ["JWT_SECRET"],
            algorithms=["HS256"],
            options={
                "require": [
                    "exp",
                    "user_id",
                    "token_type"
                ]
            }
        )

        if payload["token_type"] != "access":

            raise HTTPException(
                status_code=401,
                detail="Invalid token type"
            )

        user_id = int(payload["user_id"])

    except (
        jwt.InvalidTokenError,
        ValueError,
        TypeError
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = db.execute(
        text("""
            SELECT id FROM auth_user
            WHERE id = :user_id
            AND is_active = true
        """),
        {"user_id": user_id}
    ).first()

    if not user:

        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    return user_id