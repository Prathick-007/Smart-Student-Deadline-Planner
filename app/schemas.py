
from pydantic import BaseModel
from datetime import date
from typing import Optional


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    subject: str
    deadline: date
    difficulty: str
    estimated_hours: float


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    subject: str
    deadline: date
    difficulty: str
    estimated_hours: float
    is_completed: bool

    class Config:
        from_attributes = True
