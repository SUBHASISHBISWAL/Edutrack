import re
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator

class StudentBase(BaseModel):
    student_id: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=3, max_length=100)
    course: str = Field(..., min_length=1, max_length=100)
    department: str = Field(..., min_length=1, max_length=100)
    age: int = Field(..., ge=1, le=120)

    @field_validator("name", "course", "department", "student_id")
    @classmethod
    def validate_non_empty(cls, value: str) -> str:
        stripped: str = value.strip()
        if not stripped:
            raise ValueError("Value cannot be empty or only whitespace")
        return stripped

    @field_validator("email")
    @classmethod
    def validate_email_format(cls, value: str) -> str:
        stripped: str = value.strip().lower()
        pattern: str = r"^[\w\.-]+@[\w\.-]+\.\w+$"
        if not re.match(pattern, stripped):
            raise ValueError("Invalid email format")
        return stripped

class StudentCreate(StudentBase):
    password: str = Field(..., min_length=6, max_length=100)

class StudentUpdate(BaseModel):
    student_id: Optional[str] = Field(default=None, min_length=1, max_length=50)
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    email: Optional[str] = Field(default=None, min_length=3, max_length=100)
    course: Optional[str] = Field(default=None, min_length=1, max_length=100)
    department: Optional[str] = Field(default=None, min_length=1, max_length=100)
    age: Optional[int] = Field(default=None, ge=1, le=120)

    @field_validator("name", "course", "department", "student_id")
    @classmethod
    def validate_non_empty(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        stripped: str = value.strip()
        if not stripped:
            raise ValueError("Value cannot be empty or only whitespace")
        return stripped

    @field_validator("email")
    @classmethod
    def validate_email_format(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        stripped: str = value.strip().lower()
        pattern: str = r"^[\w\.-]+@[\w\.-]+\.\w+$"
        if not re.match(pattern, stripped):
            raise ValueError("Invalid email format")
        return stripped

class StudentResponse(StudentBase):
    id: int
    is_active: bool
    is_first_login: bool

    model_config: ConfigDict = ConfigDict(from_attributes=True)