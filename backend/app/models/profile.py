from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Profile(Base):
    __tablename__: str = "profiles"
    __allow_unmapped__: bool = True

    id: Column = Column(Integer, primary_key=True, index=True)
    user_id: Column = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )
    photo: Column = Column(String, nullable=True)
    phone: Column = Column(String, nullable=True)
    address: Column = Column(String, nullable=True)
    gender: Column = Column(String, nullable=True)
    dob: Column = Column(String, nullable=True)
    course: Column = Column(String, nullable=True)
    department: Column = Column(String, nullable=True)
    skills: Column = Column(String, nullable=True)
    about: Column = Column(String, nullable=True)

    user: relationship = relationship("User", back_populates="profile")
