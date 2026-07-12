from sqlalchemy import Column, Integer, String
from app.database import Base

class Student(Base):
    __tablename__: str = "students"

    id: Column = Column(Integer, primary_key=True, index=True)
    student_id: Column = Column(String, unique=True, nullable=False)
    name: Column = Column(String, nullable=False)
    email: Column = Column(String, unique=True, nullable=False)
    course: Column = Column(String, nullable=False)
    department: Column = Column(String, nullable=True)
    age: Column = Column(Integer, nullable=False)