
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Task, User
from app.services.analytics import calculate_analytics
from app.auth_dependencies import get_current_user

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


@router.get("/summary")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get only the logged-in student's tasks.
    tasks = db.query(Task).filter(
        Task.owner_id == current_user.id
    ).all()

    return calculate_analytics(tasks)
