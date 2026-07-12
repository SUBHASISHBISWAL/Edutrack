from typing import Optional
from pydantic import BaseModel, ConfigDict

class ProfileUpdate(BaseModel):
    phone: Optional[str] = None
    address: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    course: Optional[str] = None
    department: Optional[str] = None
    skills: Optional[str] = None
    about: Optional[str] = None


class ProfileResponse(BaseModel):
    id: int
    user_id: int
    photo: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    course: Optional[str] = None
    department: Optional[str] = None
    skills: Optional[str] = None
    about: Optional[str] = None

    model_config: ConfigDict = ConfigDict(from_attributes=True)
