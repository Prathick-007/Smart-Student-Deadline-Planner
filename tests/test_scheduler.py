
from datetime import date, timedelta
from types import SimpleNamespace

from app.services.scheduler import generate_schedule


def test_schedule_respects_available_hours():
    tasks = [
        SimpleNamespace(
            id=1,
            title="Python Assignment",
            subject="Python",
            deadline=date.today(),
            difficulty="Hard",
            estimated_hours=3,
            is_completed=False
        ),
        SimpleNamespace(
            id=2,
            title="SQL Assignment",
            subject="SQL",
            deadline=date.today() + timedelta(days=5),
            difficulty="Medium",
            estimated_hours=2,
            is_completed=False
        )
    ]

    result = generate_schedule(tasks, 4)

    assert result["scheduled_hours"] == 4
    assert result["remaining_hours"] == 0


def test_completed_tasks_are_not_scheduled():
    tasks = [
        SimpleNamespace(
            id=1,
            title="Completed Task",
            subject="Python",
            deadline=date.today(),
            difficulty="Hard",
            estimated_hours=2,
            is_completed=True
        )
    ]

    result = generate_schedule(tasks, 3)

    assert len(result["schedule"]) == 0
    assert result["scheduled_hours"] == 0

def test_overdue_task_is_marked_as_rescheduled():
    tasks = [
        SimpleNamespace(
            id=3,
            title="Overdue Assignment",
            subject="Python",
            deadline=date.today() - timedelta(days=2),
            difficulty="Hard",
            estimated_hours=2,
            is_completed=False
        )
    ]

    result = generate_schedule(tasks, 3)

    assert result["rescheduled_task_count"] == 1
    assert result["schedule"][0]["status"] == "Rescheduled"
    assert result["schedule"][0]["is_overdue"] is True

