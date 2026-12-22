
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.database import create_database
from app.routers import tasks, schedule, analytics, auth

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

# Initialize database tables and safely update the existing tasks table.
create_database()

app = FastAPI(
    title="Smart Student Deadline Planner",
    description="A smart application to manage student tasks and deadlines.",
    version="1.0.0"
)

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)

app.include_router(tasks.router)
app.include_router(schedule.router)
app.include_router(analytics.router)
app.include_router(auth.router)


@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")

@app.get("/login")
def login_page():
    return FileResponse(FRONTEND_DIR / "login.html")


@app.get("/register")
def register_page():
    return FileResponse(FRONTEND_DIR / "register.html")

