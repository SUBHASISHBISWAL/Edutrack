from typing import List, Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
import structlog

from app.database import get_db
from app.models.user import User
from app.models.student import Student
from app.schemas.user import UserResponse
from app.utils.auth import get_admin_user, get_password_hash

router: APIRouter = APIRouter(prefix="/users", tags=["users"])
logger: structlog.BoundLogger = structlog.get_logger()


class ResetPasswordRequest(BaseModel):
    new_password: Optional[str] = Field(default=None, max_length=100)


class UserStatusRequest(BaseModel):
    is_active: bool


@router.get("", response_model=List[UserResponse])
def get_users(
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> List[User]:
    logger.info("fetching_users_list", admin_email=admin.email)
    users: List[User] = db.query(User).all()
    return users


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> None:
    logger.info("deleting_user_account", admin_email=admin.email, delete_user_id=user_id)
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own admin account"
        )

    user: Optional[User] = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.role == "student":
        student: Optional[Student] = db.query(Student).filter(Student.email == user.email).first()
        if student:
            db.delete(student)

    db.delete(user)
    db.commit()


@router.patch("/{user_id}/status")
def toggle_user_status(
    user_id: int,
    request: UserStatusRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> Dict[str, str]:
    logger.info(
        "admin_toggling_user_status",
        admin_email=admin.email,
        user_id=user_id,
        status=request.is_active
    )
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own admin account"
        )
    user: Optional[User] = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    user.is_active = request.is_active
    db.commit()
    return {"message": f"User account status updated to {request.is_active}"}


@router.post("/{user_id}/reset-password")
def reset_user_password(
    user_id: int,
    request: ResetPasswordRequest,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> Dict[str, str]:
    logger.info("admin_resetting_user_password", admin_email=admin.email, user_id=user_id)
    user: Optional[User] = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    temp_password = request.new_password
    if not temp_password or not temp_password.strip():
        import secrets
        import string
        alphabet = string.ascii_letters + string.digits
        temp_password = "".join(secrets.choice(alphabet) for _ in range(10))
    else:
        if len(temp_password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 8 characters long"
            )

    user.password = get_password_hash(temp_password)
    user.must_change_password = True
    user.is_first_login = True
    db.commit()
    return {
        "message": "Password reset successfully. Student will be forced to change password on next login.",
        "temporary_password": temp_password
    }
