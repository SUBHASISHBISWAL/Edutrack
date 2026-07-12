from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import structlog

from app.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.student import Student
from app.schemas.student import StudentCreate, StudentUpdate, StudentResponse
from app.utils.auth import get_current_user, get_admin_user, get_password_hash

router: APIRouter = APIRouter(prefix="/students", tags=["students"])
logger: structlog.BoundLogger = structlog.get_logger()


def sync_student_to_user(
    old_email: str,
    new_name: str,
    new_email: str,
    course: Optional[str],
    department: Optional[str],
    password: Optional[str],
    db: Session
) -> None:
    user: Optional[User] = db.query(User).filter(User.email == old_email).first()
    if user:
        user.name = new_name
        user.email = new_email
        if password:
            user.password = get_password_hash(password)
        if user.profile:
            if course is not None:
                user.profile.course = course
            if department is not None:
                user.profile.department = department
        db.commit()


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(
    student: StudentCreate,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> StudentResponse:
    logger.info("admin_creating_student", admin_email=admin.email, email=student.email)
    existing_user: Optional[User] = db.query(User).filter(User.email == student.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email address is already registered to a user account"
        )

    new_student: Student = Student(
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        course=student.course,
        department=student.department,
        age=student.age
    )
    db.add(new_student)

    # Create User with admin's temporary password
    hashed_pw: str = get_password_hash(student.password)
    new_user: User = User(
        name=student.name,
        email=student.email,
        password=hashed_pw,
        role="student",
        must_change_password=True,
        is_first_login=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create empty profile
    profile: Profile = Profile(user_id=new_user.id, course=student.course, department=student.department)
    db.add(profile)
    db.commit()

    db.refresh(new_student)
    return StudentResponse(
        id=new_student.id,
        student_id=new_student.student_id,
        name=new_student.name,
        email=new_student.email,
        course=new_student.course,
        department=new_student.department,
        age=new_student.age,
        is_active=new_user.is_active,
        is_first_login=new_user.is_first_login
    )


@router.get("", response_model=List[StudentResponse])
def read_students(
    search: Optional[str] = None,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> List[StudentResponse]:
    logger.info("admin_fetching_students", admin_email=admin.email, search=search)
    query = db.query(Student, User.is_active, User.is_first_login).join(User, User.email == Student.email)
    if search:
        search_filter: str = f"%{search}%"
        query = query.filter(
            Student.name.ilike(search_filter) |
            Student.email.ilike(search_filter) |
            Student.course.ilike(search_filter) |
            Student.student_id.ilike(search_filter) |
            Student.department.ilike(search_filter)
        )
    results = query.all()
    return [
        StudentResponse(
            id=student.id,
            student_id=student.student_id,
            name=student.name,
            email=student.email,
            course=student.course,
            department=student.department,
            age=student.age,
            is_active=is_active,
            is_first_login=is_first_login
        )
        for student, is_active, is_first_login in results
    ]


@router.get("/{student_id}", response_model=StudentResponse)
def read_student(
    student_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> StudentResponse:
    logger.info("fetching_student_by_id", user_email=current_user.email, student_id=student_id)
    res = db.query(Student, User.is_active, User.is_first_login).join(User, User.email == Student.email).filter(Student.id == student_id).first()
    if not res:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    student, is_active, is_first_login = res
    if current_user.role != "admin" and current_user.email != student.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to requested profile"
        )
    return StudentResponse(
        id=student.id,
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        course=student.course,
        department=student.department,
        age=student.age,
        is_active=is_active,
        is_first_login=is_first_login
    )


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    student_data: StudentCreate,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> StudentResponse:
    logger.info("admin_updating_student", admin_email=admin.email, student_id=student_id)
    student: Optional[Student] = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    conflict: Optional[User] = db.query(User).filter(
        User.email == student_data.email,
        User.email != student.email
    ).first()
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email address is already registered to another user"
        )

    old_email: str = student.email
    student.student_id = student_data.student_id
    student.name = student_data.name
    student.email = student_data.email
    student.course = student_data.course
    student.department = student_data.department
    student.age = student_data.age
    db.commit()

    sync_student_to_user(old_email, student.name, student.email, student.course, student.department, student_data.password, db)
    db.refresh(student)

    user: Optional[User] = db.query(User).filter(User.email == student.email).first()
    return StudentResponse(
        id=student.id,
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        course=student.course,
        department=student.department,
        age=student.age,
        is_active=user.is_active if user else True,
        is_first_login=user.is_first_login if user else True
    )


@router.patch("/{student_id}", response_model=StudentResponse)
def patch_student(
    student_id: int,
    student_data: StudentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> StudentResponse:
    logger.info("patching_student", user_email=current_user.email, student_id=student_id)
    student: Optional[Student] = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    if current_user.role != "admin" and current_user.email != student.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to requested profile"
        )

    old_email: str = student.email
    update_data: dict = student_data.model_dump(exclude_unset=True)

    if "email" in update_data:
        conflict: Optional[User] = db.query(User).filter(
            User.email == update_data["email"],
            User.email != student.email
        ).first()
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email address is already registered"
            )

    for key, value in update_data.items():
        setattr(student, key, value)

    db.commit()
    sync_student_to_user(old_email, student.name, student.email, student.course, student.department, None, db)
    db.refresh(student)

    user: Optional[User] = db.query(User).filter(User.email == student.email).first()
    return StudentResponse(
        id=student.id,
        student_id=student.student_id,
        name=student.name,
        email=student.email,
        course=student.course,
        department=student.department,
        age=student.age,
        is_active=user.is_active if user else True,
        is_first_login=user.is_first_login if user else True
    )


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(
    student_id: int,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> None:
    logger.info("admin_deleting_student", admin_email=admin.email, student_id=student_id)
    student: Optional[Student] = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    user: Optional[User] = db.query(User).filter(User.email == student.email).first()
    if user:
        db.delete(user)

    db.delete(student)
    db.commit()
