import os
import time
from typing import Callable, Awaitable, Dict
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware
import structlog

from app.database import Base, engine
from app.models.student import Student
from app.models.user import User
from app.models.profile import Profile
from app.routes.student import router as student_router
from app.routes.auth import router as auth_router
from app.routes.profile import router as profile_router
from app.routes.user import router as user_router

# Configure structlog
structlog.configure(
    processors=[
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.dict_tracebacks,
        structlog.processors.JSONRenderer(),
    ]
)

logger: structlog.BoundLogger = structlog.get_logger()

# Create tables
Base.metadata.create_all(bind=engine)

app: FastAPI = FastAPI(
    title="EduTrack API",
    description="Student Management System REST API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request Logging Middleware
class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        start_time: float = time.time()
        response: Response = await call_next(request)
        duration: float = time.time() - start_time
        logger.info(
            "http_request",
            method=request.method,
            path=request.url.path,
            status_code=response.status_code,
            duration_ms=round(duration * 1000, 2)
        )
        return response


app.add_middleware(RequestLoggingMiddleware)

# Ensure static directories exist
os.makedirs("static/uploads", exist_ok=True)

# Mount static uploads
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(user_router)
app.include_router(student_router)


@app.get("/")
def read_root() -> Dict[str, str]:
    return {"message": "EduTrack API is running"}