from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__: str = "users"
    __allow_unmapped__: bool = True

    id: Column = Column(Integer, primary_key=True, index=True)
    name: Column = Column(String, nullable=False)
    email: Column = Column(String, unique=True, index=True, nullable=False)
    password: Column = Column(String, nullable=False)
    role: Column = Column(String, nullable=False, default="student")
    is_active: Column = Column(Boolean, nullable=False, default=True)
    must_change_password: Column = Column(Boolean, nullable=False, default=False)
    is_first_login: Column = Column(Boolean, nullable=False, default=False)

    profile: relationship = relationship(
        "Profile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan"
    )
