
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Task, User
from app.services.scheduler import generate_schedule
from app.auth_dependencies import get_current_user

router = APIRouter(
    prefix="/schedule",
    tags=["Study Schedule"]
)


@router.get("/daily")
def create_daily_schedule(
    available_hours: float = Query(gt=0, le=24),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get only the logged-in student's tasks.
    tasks = db.query(Task).filter(
        Task.owner_id == current_user.id
    ).all()

    result = generate_schedule(tasks, available_hours)

    return result
