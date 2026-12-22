
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Task, User
from app.schemas import TaskCreate, TaskResponse
from app.services.priority import calculate_priority
from app.auth_dependencies import get_current_user

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


# Find a task belonging to the logged-in student.
def get_owned_task(task_id: int, db: Session, user: User):
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.owner_id == user.id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


# Create a new task.
@router.post("/", response_model=TaskResponse)
def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_task = Task(
        **task.model_dump(),
        owner_id=current_user.id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


# Get only the logged-in student's tasks.
@router.get("/", response_model=list[TaskResponse])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Task).filter(
        Task.owner_id == current_user.id
    ).all()


# Get tasks sorted by priority.
@router.get("/priority")
def get_tasks_by_priority(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tasks = db.query(Task).filter(
        Task.owner_id == current_user.id,
        Task.is_completed == False
    ).all()

    prioritized_tasks = []

    for task in tasks:
        score = calculate_priority(task)

        prioritized_tasks.append({
            "id": task.id,
            "title": task.title,
            "subject": task.subject,
            "deadline": task.deadline,
            "difficulty": task.difficulty,
            "estimated_hours": task.estimated_hours,
            "priority_score": score
        })

    prioritized_tasks.sort(
        key=lambda x: x["priority_score"],
        reverse=True
    )

    return prioritized_tasks


# Get one task.
@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_owned_task(task_id, db, current_user)


# Update a task.
@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    updated_task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = get_owned_task(task_id, db, current_user)

    for key, value in updated_task.model_dump().items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)

    return task


# Mark a task completed or pending.
@router.patch("/{task_id}/complete", response_model=TaskResponse)
def set_task_completion(
    task_id: int,
    completed: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = get_owned_task(task_id, db, current_user)

    task.is_completed = completed

    db.commit()
    db.refresh(task)

    return task


# Delete a task.
@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = get_owned_task(task_id, db, current_user)

    db.delete(task)
    db.commit()

    return {"message": "Task deleted successfully"}
