from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import structlog

from app.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.student import Student
from app.schemas.user import UserSignup, UserLogin, Token, UserResponse
from app.utils.auth import get_password_hash, verify_password, create_access_token, get_current_user

router: APIRouter = APIRouter(tags=["authentication"])
logger: structlog.BoundLogger = structlog.get_logger()


def create_student_profile(user_id: int, name: str, email: str, role: str, db: Session) -> None:
    profile: Profile = Profile(user_id=user_id)
    db.add(profile)
    if role == "student":
        student: Student = Student(name=name, email=email, course="General", age=18)
        db.add(student)
    db.commit()


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def signup_user(user: UserSignup, db: Session = Depends(get_db)) -> User:
    logger.info("user_signup_attempt", email=user.email)
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student self-registration is disabled"
        )

    existing_admin: Optional[User] = db.query(User).filter(User.role == "admin").first()
    if existing_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account already exists. Only one Admin can be registered."
        )

    existing_user: Optional[User] = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email address is already registered"
        )

    hashed_pw: str = get_password_hash(user.password)
    new_user: User = User(
        name=user.name,
        email=user.email,
        password=hashed_pw,
        role=user.role,
        must_change_password=False,
        is_first_login=False
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    create_student_profile(new_user.id, new_user.name, new_user.email, new_user.role, db)
    return new_user


@router.post("/login", response_model=Token)
def login_user(credentials: UserLogin, db: Session = Depends(get_db)) -> Token:
    logger.info("user_login_attempt", email=credentials.email)
    user: Optional[User] = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.password):
        logger.warning("login_failed", email=credentials.email)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    if not user.is_active:
        logger.warning("login_inactive_user", email=credentials.email)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated"
        )

    token: str = create_access_token(data={"sub": user.email, "role": user.role})
    return Token(
        access_token=token,
        token_type="bearer",
        must_change_password=user.must_change_password
    )


@router.get("/me", response_model=UserResponse)
def read_me(current_user: User = Depends(get_current_user)) -> User:
    return current_user
