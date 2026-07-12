from app.database import Base, engine
from app.models.student import Student
from app.models.user import User
from app.models.profile import Profile

print("Dropping all tables...")
Base.metadata.drop_all(bind=engine)
print("Recreating all tables with updated schemas...")
Base.metadata.create_all(bind=engine)
print("Database schema migration completed successfully.")
