import re
from pydantic import BaseModel, Field, ConfigDict, field_validator

class UserSignup(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6, max_length=100)
    role: str = Field(..., min_length=1, max_length=20)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        stripped: str = value.strip().lower()
        pattern: str = r"^[\w\.-]+@[\w\.-]+\.\w+$"
        if not re.match(pattern, stripped):
            raise ValueError("Invalid email format")
        return stripped

    @field_validator("role")
    @classmethod
    def validate_role(cls, value: str) -> str:
        val: str = value.strip().lower()
        if val not in ["admin", "student"]:
            raise ValueError("Role must be 'admin' or 'student'")
        return val


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    must_change_password: bool


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    must_change_password: bool
    is_first_login: bool

    model_config: ConfigDict = ConfigDict(from_attributes=True)
