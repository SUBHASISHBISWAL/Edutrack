import os
import uuid
from typing import Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
import structlog

from app.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.student import Student
from app.schemas.profile import ProfileUpdate, ProfileResponse
from app.utils.auth import get_current_user, get_password_hash

router: APIRouter = APIRouter(prefix="/profile", tags=["profile"])
logger: structlog.BoundLogger = structlog.get_logger()

UPLOAD_DIR: str = "static/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str


@router.get("", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Profile:
    logger.info("fetching_profile", email=current_user.email)
    profile: Optional[Profile] = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    return profile


@router.put("", response_model=ProfileResponse)
def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Profile:
    logger.info("updating_profile", email=current_user.email)
    profile: Optional[Profile] = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    update_dict: dict = profile_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(profile, key, value)

    # Sync course name to Student record if student role
    if current_user.role == "student" and profile_data.course:
        student: Optional[Student] = db.query(Student).filter(Student.email == current_user.email).first()
        if student:
            student.course = profile_data.course

    db.commit()
    db.refresh(profile)
    return profile


@router.post("/upload-image", response_model=ProfileResponse)
async def upload_profile_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Profile:
    logger.info("uploading_profile_image", email=current_user.email, filename=file.filename)
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file selected")
    file_ext: str = os.path.splitext(file.filename)[1].lower()
    if file_ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image files are allowed (.jpg, .jpeg, .png, .webp, .gif)"
        )

    unique_filename: str = f"{uuid.uuid4()}{file_ext}"
    file_path: str = os.path.join(UPLOAD_DIR, unique_filename)

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    profile: Optional[Profile] = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    profile.photo = f"/static/uploads/{unique_filename}"
    db.commit()
    db.refresh(profile)
    return profile


@router.post("/change-password")
def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Dict[str, str]:
    logger.info("changing_user_password", email=current_user.email)
    
    from app.utils.auth import verify_password
    if not verify_password(request.current_password, current_user.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )

    if request.new_password != request.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password confirmation does not match"
        )

    # Strong password validation: must have at least one upper, one lower, and one digit
    pw = request.new_password
    if not any(c.isupper() for c in pw) or not any(c.islower() for c in pw) or not any(c.isdigit() for c in pw):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least one uppercase letter, one lowercase letter, and one number"
        )

    current_user.password = get_password_hash(request.new_password)
    current_user.must_change_password = False
    current_user.is_first_login = False
    db.commit()
    return {"message": "Password changed successfully"}
